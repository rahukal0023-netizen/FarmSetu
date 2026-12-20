import { TRANSLATIONS } from '../src/i18n/translations.ts';
import { UI_STRINGS } from '../src/i18n/uiStrings.ts';

function flattenKeys(obj, prefix = '', out = {}) {
  for (const [k, v] of Object.entries(obj || {})) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      flattenKeys(v, key, out);
    } else {
      out[key] = v;
    }
  }
  return out;
}

const bundles = [
  { name: 'TRANSLATIONS', data: TRANSLATIONS },
  { name: 'UI_STRINGS', data: UI_STRINGS },
];

const ALLOW_IDENTICAL = new Set(['common.brand']);

let errors = 0;

for (const bundle of bundles) {
  const enFlat = flattenKeys(bundle.data.en);
  const enKeys = Object.keys(enFlat);
  for (const lang of ['hi', 'mr']) {
    const flat = flattenKeys(bundle.data[lang]);
    const langKeys = Object.keys(flat);
    const missing = enKeys.filter((k) => !(k in flat));
    const extra = langKeys.filter((k) => !(k in enFlat));
    const empty = langKeys.filter((k) => typeof flat[k] === 'string' && flat[k].trim().length === 0);
    const identical = enKeys.filter(
      (k) =>
        !ALLOW_IDENTICAL.has(k) &&
        typeof enFlat[k] === 'string' &&
        typeof flat[k] === 'string' &&
        enFlat[k] === flat[k] &&
        /[A-Za-z]{4,}/.test(enFlat[k])
    );

    if (missing.length || extra.length || empty.length) {
      errors += missing.length + extra.length + empty.length;
      console.error(`[FAIL] ${bundle.name}.${lang}:`, { missing, extra, empty });
    } else {
      console.log(`[OK] ${bundle.name}.${lang}: ${langKeys.length}/${enKeys.length} keys present, 0 empty`);
    }
    if (identical.length) {
      console.warn(`[WARN] ${bundle.name}.${lang} identical to EN:`, identical);
    }
  }
}

if (errors > 0) {
  process.exit(1);
}
console.log('i18n completeness check passed with 0 missing/empty keys.');
