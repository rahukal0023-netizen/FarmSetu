import type { UploadedFilePayload } from '../types/farmsetu';

export const MAX_ORIGINAL_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_REPORT_BYTES = 10 * 1024 * 1024;
export const MAX_CROP_IMAGES = 3;
const TARGET_MAX_DIMENSION = 1280;
const SKIP_COMPRESS_THRESHOLD_BYTES = 280 * 1024;

const ALLOWED_IMAGE_MIME_SET = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_IMAGE_EXT_RE = /\.(jpe?g|png|webp)$/i;

function inferImageMime(file: File): string | null {
  const raw = (file.type || '').toLowerCase();
  if (raw === 'image/jpg') return 'image/jpeg';
  if (ALLOWED_IMAGE_MIME_SET.has(raw)) return raw;
  const name = file.name.toLowerCase();
  if (/\.jpe?g$/.test(name)) return 'image/jpeg';
  if (/\.png$/.test(name)) return 'image/png';
  if (/\.webp$/.test(name)) return 'image/webp';
  return null;
}

async function detectImageSignature(file: File): Promise<'image/jpeg' | 'image/png' | 'image/webp' | null> {
  try {
    const headerBuf = await file.slice(0, 16).arrayBuffer();
    const bytes = new Uint8Array(headerBuf);
    if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
      return 'image/jpeg';
    }
    if (bytes.length >= 4 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
      return 'image/png';
    }
    if (
      bytes.length >= 12 &&
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46 &&
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50
    ) {
      return 'image/webp';
    }
    return null;
  } catch {
    return null;
  }
}

function readBlobAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Could not read processed image data.'));
    reader.readAsDataURL(blob);
  });
}

function loadImageElement(objectUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('This photograph appears corrupted or unreadable.'));
    img.src = objectUrl;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, mimeType: string, quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) reject(new Error('Failed to encode compressed photograph.'));
        else resolve(blob);
      },
      mimeType,
      quality
    );
  });
}

export async function processCropImageFile(
  file: File,
  messages?: { unsupported?: string; tooLarge?: string }
): Promise<UploadedFilePayload> {
  const declaredMime = inferImageMime(file);
  if (!declaredMime || (!ALLOWED_IMAGE_EXT_RE.test(file.name) && !ALLOWED_IMAGE_MIME_SET.has(declaredMime))) {
    throw new Error(
      messages?.unsupported ||
        `Unsupported format for "${file.name}". Please select a JPEG, JPG, PNG, or WebP photograph.`
    );
  }

  if (file.size <= 0) {
    throw new Error(`"${file.name}" is empty (0 bytes).`);
  }

  if (file.size > MAX_ORIGINAL_IMAGE_BYTES) {
    throw new Error(
      messages?.tooLarge ||
        `"${file.name}" is ${(file.size / (1024 * 1024)).toFixed(1)} MB, which exceeds the 10 MB limit.`
    );
  }

  const detectedMime = await detectImageSignature(file);
  if (!detectedMime) {
    throw new Error(
      messages?.unsupported ||
        `"${file.name}" is not a valid JPEG, PNG, or WebP image file.`
    );
  }

  // Always trust actual binary signature as canonical MIME type
  let finalMime: string = detectedMime;
  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await loadImageElement(objectUrl);
    const origW = img.naturalWidth || img.width;
    const origH = img.naturalHeight || img.height;

    if (origW < 16 || origH < 16) {
      throw new Error(`"${file.name}" is too small (${origW}x${origH}px) to inspect plant symptoms.`);
    }

    const longestSide = Math.max(origW, origH);
    const needsResize = longestSide > TARGET_MAX_DIMENSION;
    const needsCompress = needsResize || file.size > SKIP_COMPRESS_THRESHOLD_BYTES;

    if (!needsCompress) {
      const dataUrl = await readBlobAsDataUrl(file);
      const base64Data = dataUrl.split(',')[1] || '';
      return {
        name: file.name,
        mimeType: finalMime,
        base64Data,
        sizeBytes: file.size,
        originalSizeBytes: file.size,
        width: origW,
        height: origH,
        previewUrl: dataUrl,
      };
    }

    const scale = needsResize ? TARGET_MAX_DIMENSION / longestSide : 1;
    const targetW = Math.max(1, Math.round(origW * scale));
    const targetH = Math.max(1, Math.round(origH * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Browser canvas is unavailable for image optimisation.');
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    // Fill white only if later exporting JPEG
    ctx.drawImage(img, 0, 0, targetW, targetH);

    let outBlob: Blob;
    if (finalMime === 'image/png') {
      outBlob = await canvasToBlob(canvas, 'image/png');
      // If a large PNG photograph remains > 900 KB after resize, encode high-quality JPEG to keep upload fast on rural networks
      if (outBlob.size > 900 * 1024) {
        const jpegCanvas = document.createElement('canvas');
        jpegCanvas.width = targetW;
        jpegCanvas.height = targetH;
        const jctx = jpegCanvas.getContext('2d');
        if (jctx) {
          jctx.fillStyle = '#FFFFFF';
          jctx.fillRect(0, 0, targetW, targetH);
          jctx.drawImage(canvas, 0, 0);
          outBlob = await canvasToBlob(jpegCanvas, 'image/jpeg', 0.85);
          finalMime = 'image/jpeg';
        }
      }
    } else {
      outBlob = await canvasToBlob(canvas, finalMime, 0.83);
    }

    // If compression didn't shrink a non-resized image, keep original
    if (!needsResize && outBlob.size >= file.size && finalMime === detectedMime) {
      const dataUrl = await readBlobAsDataUrl(file);
      const base64Data = dataUrl.split(',')[1] || '';
      return {
        name: file.name,
        mimeType: finalMime,
        base64Data,
        sizeBytes: file.size,
        originalSizeBytes: file.size,
        width: origW,
        height: origH,
        previewUrl: dataUrl,
      };
    }

    const dataUrl = await readBlobAsDataUrl(outBlob);
    const base64Data = dataUrl.split(',')[1] || '';
    return {
      name: file.name,
      mimeType: finalMime,
      base64Data,
      sizeBytes: outBlob.size,
      originalSizeBytes: file.size,
      width: targetW,
      height: targetH,
      previewUrl: dataUrl,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function readReportDocumentFile(file: File): Promise<UploadedFilePayload> {
  const allowed = new Set(['application/pdf', 'image/jpeg', 'image/png']);
  const inferred =
    allowed.has(file.type)
      ? file.type
      : /\.pdf$/i.test(file.name)
      ? 'application/pdf'
      : /\.jpe?g$/i.test(file.name)
      ? 'image/jpeg'
      : /\.png$/i.test(file.name)
      ? 'image/png'
      : '';

  if (!inferred) {
    throw new Error(`Unsupported report file "${file.name}". Allowed: PDF, JPG, PNG.`);
  }
  if (file.size <= 0 || file.size > MAX_REPORT_BYTES) {
    throw new Error(`"${file.name}" exceeds the 10 MB report limit.`);
  }

  if (inferred === 'image/jpeg' || inferred === 'image/png') {
    return processCropImageFile(file);
  }

  const dataUrl = await readBlobAsDataUrl(file);
  return {
    name: file.name,
    mimeType: 'application/pdf',
    base64Data: dataUrl.split(',')[1] || '',
    sizeBytes: file.size,
    originalSizeBytes: file.size,
  };
}
