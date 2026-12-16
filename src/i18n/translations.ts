import type { SupportedLanguage } from '../types/farmsetu';

export interface LanguageOption {
  code: SupportedLanguage;
  nativeLabel: string;
  englishName: string;
}

export const AVAILABLE_LANGUAGES: LanguageOption[] = [
  { code: 'en', nativeLabel: 'English', englishName: 'English' },
  { code: 'hi', nativeLabel: 'हिंदी', englishName: 'Hindi' },
  { code: 'mr', nativeLabel: 'मराठी', englishName: 'Marathi' },
];

export interface TranslationBundle {
  tagline: string;
  heroHeadline: string;
  heroSubhead: string;
  primaryCta: string;
  secondaryCta: string;
  noLoginNotice: string;
  allIndiaBadge: string;
  navDiagnose: string;
  navReports: string;
  navCrops: string;
  navIdeas: string;
  navResearch: string;
  diagnoseSectionTitle: string;
  diagnoseSectionSub: string;
  farmerNameLabel: string;
  farmerNamePlaceholder: string;
  stateLabel: string;
  districtLabel: string;
  districtPlaceholder: string;
  talukaLabel: string;
  talukaPlaceholder: string;
  villageLabel: string;
  villagePlaceholder: string;
  pinCodeLabel: string;
  languageLabel: string;
  problemLabel: string;
  problemPlaceholder: string;
  uploadPhotosTitle: string;
  uploadPhotosSub: string;
  uploadSoilTitle: string;
  uploadWaterTitle: string;
  loadSamplePhoto: string;
  selectCropPhotosBtn: string;
  uploadSoilBtn: string;
  uploadWaterBtn: string;
  consentTitle: string;
  consentBody: string;
  analyzeButton: string;
  analyzingButton: string;
  demoModeButton: string;
  manualLocationHint: string;
  errMissingLocation: string;
  errMissingInput: string;
  reportsSectionTitle: string;
  reportsSectionSub: string;
  soilTab: string;
  waterTab: string;
  analyseReportBtn: string;
  sampleReportBtn: string;
  discoverSectionTitle: string;
  discoverSectionSub: string;
  discoverBtn: string;
  sampleMatrixBtn: string;
  ideasSectionTitle: string;
  ideasSectionSub: string;
  insightsSectionTitle: string;
  insightsSectionSub: string;
  researchSectionTitle: string;
  researchSectionSub: string;
  aboutSectionTitle: string;
  aboutMissionText: string;
  footerSubtext: string;
  privacyLookupTitle: string;
  withdrawBtn: string;
  retryAnalysisBtn: string;
  cancelAnalysisBtn: string;
  preparingPhotosMsg: string;
  progressStep1: string;
  progressStep2: string;
  progressStep3: string;
  progressStep4: string;
  progressStep5: string;
  errMaxImagesReached: string;
  errUnsupportedImage: string;
  errImageTooLarge: string;
  errNetworkFailure: string;
  errTimeout: string;
  diagnosisSummaryTitle: string;
  referencesTitle: string;
}

export const TRANSLATIONS: Record<SupportedLanguage, TranslationBundle> = {
  en: {
    tagline: 'Smart Farming. Stronger Farmers.',
    heroHeadline: 'Free scientific crop diagnosis, soil clarity, and practical farm solutions across India.',
    heroSubhead:
      'Upload crop photos or lab reports without creating an account, phone number, or GPS access. Get two clear, INR-costed options in English, Hindi, or Marathi.',
    primaryCta: 'Diagnose My Crop',
    secondaryCta: 'Analyse Soil & Water',
    noLoginNotice: '100% Free across all 28 States & 8 UTs · No account, password, or mobile number required',
    allIndiaBadge: 'All-India Coverage · Manual Location (No GPS needed)',
    navDiagnose: 'Diagnose',
    navReports: 'Soil & Water',
    navCrops: 'Next Crop',
    navIdeas: 'Smart Ideas',
    navResearch: 'R&D Portal',
    diagnoseSectionTitle: 'Diagnose My Crop',
    diagnoseSectionSub:
      'Enter your state, district, taluka/block, and village manually. Upload plant photos or lab reports for two practical solutions with transparent uncertainty.',
    farmerNameLabel: 'Farmer Name (Optional)',
    farmerNamePlaceholder: 'Leave blank for anonymous advice',
    stateLabel: 'State / Union Territory *',
    districtLabel: 'District *',
    districtPlaceholder: 'Select or type district',
    talukaLabel: 'Taluka / Block (Optional)',
    talukaPlaceholder: 'e.g. Katol',
    villageLabel: 'Village (Optional)',
    villagePlaceholder: 'e.g. Kondhali',
    pinCodeLabel: 'PIN Code (Optional)',
    languageLabel: 'Select Language',
    problemLabel: 'Describe What You See in the Field',
    problemPlaceholder: 'Example: My cotton plants have yellow leaves and growth is slow.',
    uploadPhotosTitle: '1. Plant or Crop Photographs',
    uploadPhotosSub: 'JPEG, JPG, PNG or WebP (up to 3 photos, max 10 MB each)',
    uploadSoilTitle: '2. Soil Testing Report (Optional)',
    uploadWaterTitle: '3. Water Testing Report (Optional)',
    loadSamplePhoto: 'Load Sample Cotton Photo',
    selectCropPhotosBtn: 'Select Crop Photos',
    uploadSoilBtn: 'Upload Soil Report',
    uploadWaterBtn: 'Upload Water Report',
    consentTitle: 'Optional: Share anonymised findings for Indian Agricultural R&D',
    consentBody:
      'If checked, your crop issue, district, and outcome (with your name, village, taluka, and PIN removed) help ICAR, universities, and KVKs improve regional farming advice. Your advice works identically even if unchecked.',
    analyzeButton: 'Get Two Practical Solutions',
    analyzingButton: 'Analysing Crop...',
    demoModeButton: 'Try Sample Demonstration Case',
    manualLocationHint: 'Location is entered manually so you never need to turn on GPS.',
    errMissingLocation: 'Please select or enter your State and District for local advice.',
    errMissingInput: 'Please upload at least one crop photo, report, or describe your problem.',
    reportsSectionTitle: 'Analyse Soil & Water Reports',
    reportsSectionSub:
      'Upload your lab report PDF/photo or enter tested numbers. We compare strictly against ICAR standards and never guess missing parameters.',
    soilTab: 'Soil Report Analyser',
    waterTab: 'Water Report Analyser',
    analyseReportBtn: 'Analyse Report',
    sampleReportBtn: 'Load Sample Analysis',
    discoverSectionTitle: 'Discover Your Next Crop',
    discoverSectionSub:
      'Explore alternative crops, medicinal plants, processing crops, agroforestry, and agri-waste businesses matched to your soil, water, and Indian state.',
    discoverBtn: 'Discover Suitable Opportunities',
    sampleMatrixBtn: 'View Sample Regional Matrix',
    ideasSectionTitle: 'Smart Farming Ideas',
    ideasSectionSub:
      'Low-cost agricultural innovations and affordable tools prioritised for small and marginal Indian farmers.',
    insightsSectionTitle: 'Local Agricultural Insights',
    insightsSectionSub:
      'District-level weather conditions and anonymised crop, soil, and water trends across all Indian states.',
    researchSectionTitle: 'Agricultural Research & Collaboration',
    researchSectionSub:
      'Open anonymised agricultural intelligence for ICAR institutions, KVKs, State Agricultural Universities, and research partners.',
    aboutSectionTitle: 'About FarmSetu & Data Privacy Charter',
    aboutMissionText:
      'FarmSetu is a free, non-profit digital platform helping Indian farmers across all states and Union Territories make confident agronomic decisions without mandatory registration or paid subscriptions.',
    footerSubtext: 'Free non-profit agricultural intelligence & public R&D platform across India.',
    privacyLookupTitle: 'Farmer Privacy Control: Manage Consultation & Withdraw Consent',
    withdrawBtn: 'Withdraw Consent & Erase Optional Personal Info',
    retryAnalysisBtn: 'Retry Analysis',
    cancelAnalysisBtn: 'Cancel',
    preparingPhotosMsg: 'Optimising photograph size while preserving leaf detail...',
    progressStep1: 'Preparing photograph.',
    progressStep2: 'Sending photograph for analysis.',
    progressStep3: 'Examining crop symptoms.',
    progressStep4: 'Preparing farming solutions.',
    progressStep5: 'Analysis completed.',
    errMaxImagesReached: 'Maximum 3 crop photographs can be attached per analysis.',
    errUnsupportedImage: 'Unsupported image format. Please upload JPEG, JPG, PNG, or WebP photographs.',
    errImageTooLarge: 'Photograph exceeds the 10 MB maximum file size.',
    errNetworkFailure: 'Network connection interrupted. Your photos are preserved—please tap Retry Analysis.',
    errTimeout: 'Analysis took longer than expected. Your photos are preserved—please tap Retry Analysis.',
    diagnosisSummaryTitle: 'Agronomic Assessment Summary',
    referencesTitle: 'Indian Agricultural Research References',
  },
  hi: {
    tagline: 'स्मार्ट खेती। सशक्त किसान।',
    heroHeadline: 'पूरे भारत के लिए मुफ्त वैज्ञानिक फसल जांच, मिट्टी रिपोर्ट की समझ और व्यावहारिक उपाय।',
    heroSubhead:
      'बिना खाता, मोबाइल नंबर या GPS चालू किए फसल की फोटो या मिट्टी-पानी की रिपोर्ट अपलोड करें। हिंदी, मराठी या अंग्रेजी में ₹ खर्च सहित दो स्पष्ट समाधान पाएं।',
    primaryCta: 'मेरी फसल की जांच करें',
    secondaryCta: 'मिट्टी और पानी रिपोर्ट देखें',
    noLoginNotice: 'सभी 28 राज्यों व 8 केंद्र शासित प्रदेशों में 100% मुफ्त · कोई पंजीकरण, पासवर्ड या मोबाइल नंबर नहीं',
    allIndiaBadge: 'अखिल भारतीय सेवा · मैनुअल स्थान चयन (GPS जरूरी नहीं)',
    navDiagnose: 'फसल जांच',
    navReports: 'मिट्टी व पानी',
    navCrops: 'नई फसल',
    navIdeas: 'स्मार्ट उपाय',
    navResearch: 'R&D पोर्टल',
    diagnoseSectionTitle: 'मेरी फसल की जांच करें',
    diagnoseSectionSub:
      'अपना राज्य, जिला, तहसील/ब्लॉक और गांव चुनें या लिखें। फसल की फोटो या लैब रिपोर्ट डालें और खर्च सहित दो व्यावहारिक समाधान पाएं।',
    farmerNameLabel: 'किसान का नाम (वैकल्पिक)',
    farmerNamePlaceholder: 'गोपनीय सलाह के लिए खाली छोड़ सकते हैं',
    stateLabel: 'राज्य / केंद्र शासित प्रदेश *',
    districtLabel: 'जिला *',
    districtPlaceholder: 'जिला चुनें या लिखें',
    talukaLabel: 'तहसील / ब्लॉक (वैकल्पिक)',
    talukaPlaceholder: 'उदा. कटोल',
    villageLabel: 'गांव (वैकल्पिक)',
    villagePlaceholder: 'उदा. कोंढाली',
    pinCodeLabel: 'पिन कोड (वैकल्पिक)',
    languageLabel: 'भाषा चुनें',
    problemLabel: 'खेत में दिख रही समस्या लिखें',
    problemPlaceholder: 'उदाहरण: मेरी कपास की पत्तियां पीली पड़ रही हैं और पौधों की बढ़वार धीमी है।',
    uploadPhotosTitle: '1. फसल या पौधे की फोटो अपलोड करें',
    uploadPhotosSub: 'JPEG, JPG, PNG या WebP (अधिकतम 3 फोटो, 10 MB तक)',
    uploadSoilTitle: '2. मिट्टी जांच रिपोर्ट (वैकल्पिक)',
    uploadWaterTitle: '3. पानी जांच रिपोर्ट (वैकल्पिक)',
    loadSamplePhoto: 'उदाहरण कपास फोटो लोड करें',
    selectCropPhotosBtn: 'फसल की फोटो चुनें',
    uploadSoilBtn: 'मिट्टी रिपोर्ट अपलोड करें',
    uploadWaterBtn: 'पानी रिपोर्ट अपलोड करें',
    consentTitle: 'वैकल्पिक: भारतीय कृषि अनुसंधान के लिए गुमनाम जानकारी साझा करें',
    consentBody:
      'सहमति देने पर आपका नाम, गांव, तहसील और पिन कोड हटाकर केवल जिले और फसल समस्या की जानकारी ICAR, KVK और कृषि विश्वविद्यालयों के शोध में मदद करेगी। बिना सहमति के भी पूरी सलाह मुफ्त मिलेगी।',
    analyzeButton: 'दो व्यावहारिक समाधान पाएं',
    analyzingButton: 'फसल की जांच हो रही है...',
    demoModeButton: 'उदाहरण डेमो केस देखें',
    manualLocationHint: 'स्थान हाथ से भरा जा सकता है — GPS चालू करने की कोई आवश्यकता नहीं है।',
    errMissingLocation: 'सही क्षेत्रीय सलाह के लिए कृपया अपना राज्य और जिला चुनें या लिखें।',
    errMissingInput: 'कृपया कम से कम एक फसल फोटो, रिपोर्ट अपलोड करें या समस्या लिखें।',
    reportsSectionTitle: 'मिट्टी और पानी रिपोर्ट विश्लेषण',
    reportsSectionSub:
      'अपनी लैब रिपोर्ट PDF/फोटो अपलोड करें या मापे गए मान लिखें। हम ICAR मानकों से तुलना करते हैं और बिना जांच वाले मान कभी अनुमान से नहीं भरते।',
    soilTab: 'मिट्टी रिपोर्ट जांच',
    waterTab: 'पानी रिपोर्ट जांच',
    analyseReportBtn: 'रिपोर्ट का विश्लेषण करें',
    sampleReportBtn: 'उदाहरण रिपोर्ट देखें',
    discoverSectionTitle: 'अपनी अगली फसल खोजें',
    discoverSectionSub:
      'अपनी मिट्टी, पानी और राज्य के अनुसार वैकल्पिक फसलें, औषधीय पौधे, प्रसंस्करण फसलें और कृषि-अपशिष्ट व्यवसाय जानें।',
    discoverBtn: 'उपयुक्त फसल अवसर खोजें',
    sampleMatrixBtn: 'उदाहरण क्षेत्रीय सूची देखें',
    ideasSectionTitle: 'स्मार्ट खेती के विचार',
    ideasSectionSub:
      'छोटे और सीमांत भारतीय किसानों के लिए कम लागत वाली सौर सिंचाई, ड्रिप तकनीक, जैविक खाद और सस्ते कृषि यंत्र।',
    insightsSectionTitle: 'स्थानीय कृषि जानकारी',
    insightsSectionSub:
      'भारत के सभी राज्यों के जिलों का लाइव मौसम और गुमनाम फसल, मिट्टी व पानी के क्षेत्रीय रुझान।',
    researchSectionTitle: 'कृषि अनुसंधान एवं R&D सहयोग',
    researchSectionSub:
      'ICAR संस्थानों, कृषि विश्वविद्यालयों और KVK के लिए गुमनाम जिला-स्तरीय कृषि डेटा डैशबोर्ड।',
    aboutSectionTitle: 'फार्मसेतु परिचय एवं डेटा गोपनीयता नियम',
    aboutMissionText:
      'फार्मसेतु एक निशुल्क, गैर-लाभकारी डिजिटल मंच है जो पूरे भारत के किसानों को बिना किसी पंजीकरण या शुल्क के वैज्ञानिक खेती और मिट्टी-पाणी की सही समझ देता है।',
    footerSubtext: 'पूरे भारत के किसानों के लिए निशुल्क कृषि सलाह एवं सार्वजनिक अनुसंधान मंच।',
    privacyLookupTitle: 'किसान गोपनीयता नियंत्रण: परामर्श देखें और सहमति वापस लें',
    withdrawBtn: 'सहमति वापस लें और व्यक्तिगत विवरण मिटाएं',
    retryAnalysisBtn: 'पुनः प्रयास करें',
    cancelAnalysisBtn: 'रोकें',
    preparingPhotosMsg: 'पत्ती के विवरण सुरक्षित रखते हुए फोटो का आकार कम किया जा रहा है...',
    progressStep1: 'फोटो तैयार की जा रही है।',
    progressStep2: 'फोटो जांच के लिए भेजी जा रही है।',
    progressStep3: 'फसल के लक्षणों की जांच हो रही है।',
    progressStep4: 'खेती के दो समाधान तैयार हो रहे हैं।',
    progressStep5: 'विश्लेषण पूरा हुआ।',
    errMaxImagesReached: 'एक जांच में अधिकतम 3 फसल फोटो ही जोड़ी जा सकती हैं।',
    errUnsupportedImage: 'यह फाइल फॉर्मेट समर्थित नहीं है। कृपया JPEG, JPG, PNG या WebP फोटो चुनें।',
    errImageTooLarge: 'फोटो का आकार 10 MB सीमा से अधिक है।',
    errNetworkFailure: 'इंटरनेट कनेक्शन टूट गया। आपकी फोटो सुरक्षित हैं—कृपया "पुनः प्रयास करें" दबाएं।',
    errTimeout: 'जांच में अपेक्षा से अधिक समय लगा। आपकी फोटो सुरक्षित हैं—कृपया "पुनः प्रयास करें" दबाएं।',
    diagnosisSummaryTitle: 'कृषि वैज्ञानिक सारांश',
    referencesTitle: 'भारतीय कृषि अनुसंधान संदर्भ',
  },
  mr: {
    tagline: 'स्मार्ट शेती. सक्षम शेतकरी.',
    heroHeadline: 'संपूर्ण भारतासाठी मोफत वैज्ञानिक पीक तपासणी, माती-पाणी अहवाल आणि सोपे शेती उपाय.',
    heroSubhead:
      'कोणतेही खाते, मोबाईल नंबर किंवा GPS सुरू न करता पिकाचे फोटो किंवा माती-पाणी अहवाल अपलोड करा. मराठी, हिंदी किंवा इंग्रजीत खर्चासह (₹) दोन स्पष्ट पर्याय मिळवा.',
    primaryCta: 'माझ्या पिकाची तपासणी करा',
    secondaryCta: 'माती व पाणी अहवाल तपासा',
    noLoginNotice: 'सर्व २८ राज्ये व ८ केंद्रशासित प्रदेशांत १००% मोफत · नोंदणी, पासवर्ड किंवा मोबाईल नंबर नाही',
    allIndiaBadge: 'अखिल भारतीय सेवा · हाताने पत्ता निवडा (GPS आवश्यक नाही)',
    navDiagnose: 'पीक तपासणी',
    navReports: 'माती व पाणी',
    navCrops: 'नवीन पीक',
    navIdeas: 'स्मार्ट कल्पना',
    navResearch: 'R&D पोर्टल',
    diagnoseSectionTitle: 'माझ्या पिकाची तपासणी करा',
    diagnoseSectionSub:
      'तुमचे राज्य, जिल्हा, तालुका/ब्लॉक आणि गाव निवडा किंवा लिहा. पिकाचे फोटो किंवा अहवाल जोडून खर्चासह दोन व्यावहारिक उपाय मिळवा.',
    farmerNameLabel: 'शेतकऱ्याचे नाव (ऐच्छिक)',
    farmerNamePlaceholder: 'गोपनीय सल्ल्यासाठी रिकामे ठेवू शकता',
    stateLabel: 'राज्य / केंद्रशासित प्रदेश *',
    districtLabel: 'जिल्हा *',
    districtPlaceholder: 'जिल्हा निवडा किंवा लिहा',
    talukaLabel: 'तालुका / ब्लॉक (ऐच्छिक)',
    talukaPlaceholder: 'उदा. काटोल',
    villageLabel: 'गाव (ऐच्छिक)',
    villagePlaceholder: 'उदा. कोंढाळी',
    pinCodeLabel: 'पिन कोड (ऐच्छिक)',
    languageLabel: 'भाषा निवडा',
    problemLabel: 'शेतात दिसणारी समस्या थोडक्यात लिहा',
    problemPlaceholder: 'उदाहरण: माझ्या कापसाची पाने पिवळी पडली आहेत आणि झाडांची वाढ खुंटली आहे.',
    uploadPhotosTitle: '१. पीक किंवा झाडाचे फोटो अपलोड करा',
    uploadPhotosSub: 'JPEG, JPG, PNG किंवा WebP (कमाल ३ फोटो, प्रत्येकी १० MB पर्यंत)',
    uploadSoilTitle: '२. माती परीक्षण अहवाल (ऐच्छिक)',
    uploadWaterTitle: '३. पाणी परीक्षण अहवाल (ऐच्छिक)',
    loadSamplePhoto: 'नमुना कापूस फोटो वापरा',
    selectCropPhotosBtn: 'पिकाचे फोटो निवडा',
    uploadSoilBtn: 'माती अहवाल अपलोड करा',
    uploadWaterBtn: 'पाणी अहवाल अपलोड करा',
    consentTitle: 'ऐच्छिक: भारतीय कृषी संशोधनासाठी निनावी माहिती देण्यास संमती',
    consentBody:
      'संमती दिल्यास तुमचे नाव, गाव, तालुका व पिन कोड काढून फक्त जिल्हा व पिकाची समस्या ICAR, KVK व कृषी विद्यापीठांच्या संशोधनासाठी वापरली जाईल. संमती नसली तरी मोफत सल्ला मिळेलच.',
    analyzeButton: 'दोन व्यावहारिक उपाय मिळवा',
    analyzingButton: 'पीक तपासत आहे...',
    demoModeButton: 'नमुना प्रात्यक्षिक (Demo) पहा',
    manualLocationHint: 'ठिकाण हाताने निवडता येते — GPS सुरू करण्याची गरज नाही.',
    errMissingLocation: 'योग्य स्थानिक सल्ल्यासाठी कृपया तुमचे राज्य आणि जिल्हा निवडा किंवा लिहा.',
    errMissingInput: 'कृपया किमान एक पिकाचा फोटो, अहवाल जोडा किंवा समस्या लिहा.',
    reportsSectionTitle: 'माती व पाणी अहवाल विश्लेषण',
    reportsSectionSub:
      'लॅब अहवाल PDF/फोटो अपलोड करा किंवा तपासलेले आकडे भरा. आम्ही ICAR मानकांशी तुलना करतो आणि न तपासलेले घटक कधीही अंदाजाने गृहीत धरत नाही.',
    soilTab: 'माती अहवाल तपासणी',
    waterTab: 'पाणी अहवाल तपासणी',
    analyseReportBtn: 'अहवाल तपासा',
    sampleReportBtn: 'नमुना अहवाल पहा',
    discoverSectionTitle: 'पुढील फायदेशीर पीक शोधा',
    discoverSectionSub:
      'तुमची माती, पाणी व राज्यानुसार पर्यायी पिके, औषधी वनस्पती, प्रक्रिया पिके, कृषी-वनशेती आणि शेतीपूरक व्यवसाय पहा.',
    discoverBtn: 'योग्य पीक पर्याय शोधा',
    sampleMatrixBtn: 'नमुना प्रादेशिक यादी पहा',
    ideasSectionTitle: 'स्मार्ट शेती कल्पना',
    ideasSectionSub:
      'अल्प व अत्यल्प भूधारक शेतकऱ्यांसाठी कमी खर्चातील सौर सिंचन, ठिबक, गांडूळखत आणि परवडणारी अवजारे.',
    insightsSectionTitle: 'स्थानिक कृषी माहिती',
    insightsSectionSub:
      'भारतातील सर्व राज्यांतील जिल्ह्यांचे ताजे हवामान आणि निनावी पीक, माती व पाणी गुणवत्तेचे कल.',
    researchSectionTitle: 'कृषी संशोधन आणि R&D सहकार्य',
    researchSectionSub:
      'ICAR संस्था, कृषी विद्यापीठे आणि KVK साठी निनावी जिल्हास्तरीय कृषी संशोधन डॅशबोर्ड.',
    aboutSectionTitle: 'फार्मसेतु विषयी व डेटा गोपनीयता धोरण',
    aboutMissionText:
      'फार्मसेतु हे संपूर्ण भारतातील शेतकऱ्यांसाठी कोणतीही नोंदणी किंवा शुल्काशिवाय वैज्ञानिक पीक सल्ला व माती-पाणी मार्गदर्शन देणारे मोफत, नफा-निरपेक्ष व्यासपीठ आहे.',
    footerSubtext: 'संपूर्ण भारतातील शेतकऱ्यांसाठी मोफत कृषी सल्ला व सार्वजनिक संशोधन व्यासपीठ.',
    privacyLookupTitle: 'शेतकरी गोपनीयता नियंत्रण: नोंद तपासा व संमती परत घ्या',
    withdrawBtn: 'संमती परत घ्या व वैयक्तिक माहिती पुसा',
    retryAnalysisBtn: 'पुन्हा प्रयत्न करा',
    cancelAnalysisBtn: 'थांबवा',
    preparingPhotosMsg: 'पानांवरील लक्षणे जपून फोटोचा आकार कमी करत आहे...',
    progressStep1: 'फोटो तयार केला जात आहे.',
    progressStep2: 'फोटो तपासणीसाठी पाठवला जात आहे.',
    progressStep3: 'पिकावरील लक्षणांची तपासणी सुरू आहे.',
    progressStep4: 'शेतीसाठी दोन उपाय तयार होत आहेत.',
    progressStep5: 'तपासणी पूर्ण झाली.',
    errMaxImagesReached: 'एका तपासणीत जास्तीत जास्त ३ पिकांचे फोटो अपलोड करता येतात.',
    errUnsupportedImage: 'हा फाइल प्रकार चालत नाही. कृपया JPEG, JPG, PNG किंवा WebP फोटो निवडा.',
    errImageTooLarge: 'फोटो १० MB मर्यादेपेक्षा मोठा आहे.',
    errNetworkFailure: 'इंटरनेट संपर्क तुटला. तुमचे फोटो सुरक्षित आहेत—कृपया "पुन्हा प्रयत्न करा" दाबा.',
    errTimeout: 'तपासणीला नेहमीपेक्षा जास्त वेळ लागला. तुमचे फोटो सुरक्षित आहेत—कृपया "पुन्हा प्रयत्न करा" दाबा.',
    diagnosisSummaryTitle: 'कृषी वैज्ञानिक सारांश',
    referencesTitle: 'भारतीय कृषी संशोधन संदर्भ',
  },
};
