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
  // Top navigation (concise single-line, zero R&D link)
  navPlantDoctor: string;
  navAskAi: string;
  navOrganic: string;
  navCropGuide: string;
  navSoilWater: string;
  navBlogs: string;
  navCalculators: string;
  navOpportunities: string;
  navAbout: string;
  // Section 2: AI Plant Doctor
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
  // Section 3: Ask FarmSetu AI
  askAiTitle: string;
  askAiSub: string;
  askAiTopicLabel: string;
  askAiCropLabel: string;
  askAiCropPlaceholder: string;
  askAiQuestionLabel: string;
  askAiQuestionPlaceholder: string;
  askAiSubmitBtn: string;
  askAiLoadingBtn: string;
  askAiDemoBtn: string;
  askAiErrShort: string;
  // Section 4: Organic Farming Knowledge Centre
  organicTitle: string;
  organicSub: string;
  organicSearchPlaceholder: string;
  organicFilterAll: string;
  organicFilterScientific: string;
  organicFilterTraditional: string;
  // Section 5: Crop Guidance & Smart Farming
  cropGuideTitle: string;
  cropGuideSub: string;
  ideasSectionTitle: string;
  ideasSectionSub: string;
  // Section 6: Soil & Water
  reportsSectionTitle: string;
  reportsSectionSub: string;
  soilTab: string;
  waterTab: string;
  analyseReportBtn: string;
  sampleReportBtn: string;
  // Section 7: Blogs / Free Farming Knowledge Centre
  blogsTitle: string;
  blogsSub: string;
  blogsSearchPlaceholder: string;
  blogsAllCategories: string;
  blogsSortPopular: string;
  blogsSortLatest: string;
  blogsShareBtn: string;
  blogsCopiedMsg: string;
  blogsRelatedTitle: string;
  blogsTranslateNote: string;
  // Section 8: Farming Calculators
  calculatorsTitle: string;
  calculatorsSub: string;
  // Section 9: Crop & Market Opportunities + District Weather
  discoverSectionTitle: string;
  discoverSectionSub: string;
  discoverBtn: string;
  sampleMatrixBtn: string;
  insightsSectionTitle: string;
  insightsSectionSub: string;
  // Section 10: About & Contact
  aboutSectionTitle: string;
  aboutMissionText: string;
  contactTitle: string;
  footerSubtext: string;
  privacyLookupTitle: string;
  withdrawBtn: string;
  // Diagnosis progress & errors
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
    tagline: 'Free Agricultural Intelligence for Indian Farmers',
    heroHeadline: 'Scientific crop diagnosis, organic practices, and soil clarity for every Indian farm.',
    heroSubhead:
      'Use FarmSetu free across India without creating an account, sharing a mobile number, or turning on GPS. Get two practical INR-costed options in English, Hindi, or Marathi.',
    primaryCta: 'Open AI Plant Doctor',
    secondaryCta: 'Ask FarmSetu AI',
    noLoginNotice: '100% Free across 28 States & 8 UTs · No account, mobile number, or subscription required',
    allIndiaBadge: 'Pan-India Coverage · Manual Location Entry',
    navPlantDoctor: 'Plant Doctor',
    navAskAi: 'Ask AI',
    navOrganic: 'Organic',
    navCropGuide: 'Crop Guide',
    navSoilWater: 'Soil & Water',
    navBlogs: 'Knowledge Hub',
    navCalculators: 'Calculators',
    navOpportunities: 'Opportunities',
    navAbout: 'About',
    diagnoseSectionTitle: 'AI Plant Doctor',
    diagnoseSectionSub:
      'Enter your state and district manually and upload up to 3 clear crop photos or lab reports for two practical, honest solutions.',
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
    languageLabel: 'Language',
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
    consentTitle: 'Optional Privacy-First Consent: Allow Anonymised Crop-Trend Learning',
    consentBody:
      'Optional: If checked, only your state, district, crop type, general issue category, and outcome (with your name, village, taluka, and PIN stripped) help FarmSetu improve regional advice. Personal data is NEVER sold or shared with commercial buyers, and you can withdraw consent at any time. Your free guidance works identically even if unchecked.',
    analyzeButton: 'Get Two Practical Solutions',
    analyzingButton: 'Analysing Crop...',
    demoModeButton: 'Try Sample Demonstration Case',
    manualLocationHint: 'Enter location manually — no GPS permission needed.',
    errMissingLocation: 'Please select or enter your State and District for local advice.',
    errMissingInput: 'Please upload at least one crop photo, report, or describe your problem.',
    askAiTitle: 'Ask FarmSetu AI',
    askAiSub:
      'Have a farming question without a photo? Ask in English, Hindi, or Marathi about crop diseases, pests, nutrients, organic methods, or soil & water care.',
    askAiTopicLabel: 'Question Topic',
    askAiCropLabel: 'Crop Name (Optional)',
    askAiCropPlaceholder: 'e.g. Cotton, Soybean, Onion, Wheat',
    askAiQuestionLabel: 'Your Farming Question *',
    askAiQuestionPlaceholder:
      'Example: Why are flowers dropping in my pigeonpea (tur) crop after recent rain, and what safe steps can I take?',
    askAiSubmitBtn: 'Ask FarmSetu AI',
    askAiLoadingBtn: 'Preparing Agronomic Guidance...',
    askAiDemoBtn: 'View Sample AI Answer',
    askAiErrShort: 'Please write a clear question (at least 8 characters) or click View Sample AI Answer.',
    organicTitle: 'Organic Farming Knowledge Centre',
    organicSub:
      '14 practical, beginner-friendly manuals distinguishing scientifically validated methods from traditional practices—with materials, INR costs, steps, precautions, and how to evaluate results.',
    organicSearchPlaceholder: 'Search organic topics (e.g. compost, neem, vermicompost, mulch)...',
    organicFilterAll: 'All 14 Guides',
    organicFilterScientific: 'Scientifically Validated',
    organicFilterTraditional: 'Traditional Practice',
    cropGuideTitle: 'Seasonal Crop Guidance & Smart Farming Tools',
    cropGuideSub:
      'Kharif, Rabi, and Zaid field priorities across India alongside practical, low-cost agricultural innovations under INR 5,000.',
    ideasSectionTitle: 'Affordable Smart Farming Practices',
    ideasSectionSub:
      'Solar micro-drip, vermicompost beds, cycle wheel hoes, and low-cost moisture sensors built for smallholders.',
    reportsSectionTitle: 'Soil and Water Guidance',
    reportsSectionSub:
      'Upload lab reports (PDF/JPG/PNG up to 10 MB) or enter tested numbers. Compared strictly against ICAR thresholds—missing readings are never fabricated.',
    soilTab: 'Soil Report Analyser',
    waterTab: 'Water Report Analyser',
    analyseReportBtn: 'Analyse Report',
    sampleReportBtn: 'Load Sample Analysis',
    blogsTitle: 'Free Farming Knowledge Centre & Articles',
    blogsSub:
      'Verified guides grounded in ICAR, KVK, State Agricultural Universities, and Government schemes—searchable across 12 practical categories.',
    blogsSearchPlaceholder: 'Search articles by crop, disease, scheme, or soil topic...',
    blogsAllCategories: 'All 12 Categories',
    blogsSortPopular: 'Popular',
    blogsSortLatest: 'Latest',
    blogsShareBtn: 'Share Article',
    blogsCopiedMsg: 'Article summary copied to clipboard.',
    blogsRelatedTitle: 'Related Farming Articles',
    blogsTranslateNote: 'Translate article into selected language',
    calculatorsTitle: 'Practical Farming Calculators',
    calculatorsSub:
      'Transparent, formula-based tools for seed population, Indian land units (Acre / Hectare / Guntha / Bigha), drip irrigation volume, and organic compost planning.',
    discoverSectionTitle: 'Crop and Market Opportunities',
    discoverSectionSub:
      'Discover alternative crops, medicinal plants, intercrops, and post-harvest enterprises matched to your water, soil, and district—with honest market risks.',
    discoverBtn: 'Discover Suitable Opportunities',
    sampleMatrixBtn: 'View Sample Regional Matrix',
    insightsSectionTitle: 'Regional Climate & Agro-Zone Context',
    insightsSectionSub:
      'Live district weather telemetry and agro-climatic context across Indian states to help schedule sowing, irrigation, and safe sprays.',
    aboutSectionTitle: 'About FarmSetu & Contact Information',
    aboutMissionText:
      'FarmSetu is a free, non-profit digital farming assistant built for Indian farmers across every state and Union Territory. We do not sell farmer records, do not charge subscriptions, and never lock advice behind registration.',
    contactTitle: 'Farmer Helpdesk & Official Channels',
    footerSubtext: 'Free, non-profit farming guidance for Indian agriculture · No account required.',
    privacyLookupTitle: 'Farmer Privacy Control: Review Consultation & Withdraw Consent',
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
    tagline: 'भारतीय किसानों के लिए निशुल्क वैज्ञानिक कृषि मार्गदर्शन',
    heroHeadline: 'हर भारतीय खेत के लिए निशुल्क फसल जांच, जैविक खेती और मिट्टी-पानी की स्पष्ट समझ।',
    heroSubhead:
      'बिना खाता बनाए, मोबाइल नंबर दिए या GPS चालू किए पूरे भारत में उपयोग करें। हिंदी, मराठी या अंग्रेजी में ₹ खर्च सहित दो व्यावहारिक समाधान पाएं।',
    primaryCta: 'AI प्लांट डॉक्टर खोलें',
    secondaryCta: 'FarmSetu AI से पूछें',
    noLoginNotice: 'सभी 28 राज्यों व 8 केंद्र शासित प्रदेशों में 100% मुफ्त · कोई पंजीकरण या शुल्क नहीं',
    allIndiaBadge: 'अखिल भारतीय सेवा · हाथ से जिला चुनें',
    navPlantDoctor: 'फसल डॉक्टर',
    navAskAi: 'AI से पूछें',
    navOrganic: 'जैविक खेती',
    navCropGuide: 'फसल गाइड',
    navSoilWater: 'मिट्टी व पानी',
    navBlogs: 'ज्ञान केंद्र',
    navCalculators: 'कैलकुलेटर',
    navOpportunities: 'अवसर',
    navAbout: 'परिचय',
    diagnoseSectionTitle: 'AI प्लांट डॉक्टर (फोटो फसल जांच)',
    diagnoseSectionSub:
      'अपना राज्य और जिला चुनें तथा दो व्यावहारिक समाधान पाने के लिए 3 तक साफ फसल फोटो या लैब रिपोर्ट अपलोड करें।',
    farmerNameLabel: 'किसान का नाम (वैकल्पिक)',
    farmerNamePlaceholder: 'बिना नाम बताए भी सलाह ले सकते हैं',
    stateLabel: 'राज्य / केंद्र शासित प्रदेश *',
    districtLabel: 'जिला *',
    districtPlaceholder: 'जिला चुनें या लिखें',
    talukaLabel: 'तहसील / ब्लॉक (वैकल्पिक)',
    talukaPlaceholder: 'उदा. कटोल',
    villageLabel: 'गांव (वैकल्पिक)',
    villagePlaceholder: 'उदा. कोंढाली',
    pinCodeLabel: 'पिन कोड (वैकल्पिक)',
    languageLabel: 'भाषा',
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
    consentTitle: 'वैकल्पिक गोपनीयता-प्रथम सहमति: गुमनाम फसल रुझान सुधार में मदद',
    consentBody:
      'वैकल्पिक: सहमति देने पर आपका नाम, गांव, तहसील और पिन कोड हटाकर केवल राज्य, जिला, फसल और समस्या श्रेणी का उपयोग क्षेत्रीय सलाह बेहतर बनाने में होता है। किसानों का व्यक्तिगत डेटा कभी बेचा नहीं जाता और आप कभी भी सहमति वापस ले सकते हैं। बिना सहमति के भी पूरी सेवा मुफ्त है।',
    analyzeButton: 'दो व्यावहारिक समाधान पाएं',
    analyzingButton: 'फसल की जांच हो रही है...',
    demoModeButton: 'उदाहरण डेमो केस देखें',
    manualLocationHint: 'स्थान हाथ से भरा जा सकता है — GPS चालू करने की आवश्यकता नहीं।',
    errMissingLocation: 'सही क्षेत्रीय सलाह के लिए कृपया अपना राज्य और जिला चुनें या लिखें।',
    errMissingInput: 'कृपया कम से कम एक फसल फोटो, रिपोर्ट अपलोड करें या समस्या लिखें।',
    askAiTitle: 'FarmSetu AI से सवाल पूछें',
    askAiSub:
      'फोटो नहीं है? फसल रोग, कीट, पोषक तत्व, जैविक उपाय या मिट्टी-पानी से जुड़ा कोई भी प्रश्न हिंदी, मराठी या अंग्रेजी में पूछें।',
    askAiTopicLabel: 'सवाल का विषय',
    askAiCropLabel: 'फसल का नाम (वैकल्पिक)',
    askAiCropPlaceholder: 'उदा. कपास, सोयाबीन, प्याज, गेहूं',
    askAiQuestionLabel: 'अपना खेती का सवाल लिखें *',
    askAiQuestionPlaceholder:
      'उदाहरण: बारिश के बाद मेरी अरहर की फसल में फूल क्यों झड़ रहे हैं और सुरक्षित उपाय क्या हैं?',
    askAiSubmitBtn: 'FarmSetu AI से पूछें',
    askAiLoadingBtn: 'सलाह तैयार हो रही है...',
    askAiDemoBtn: 'उदाहरण उत्तर देखें',
    askAiErrShort: 'कृपया कम से कम 8 अक्षरों का स्पष्ट सवाल लिखें या उदाहरण उत्तर देखें।',
    organicTitle: 'जैविक खेती ज्ञान केंद्र',
    organicSub:
      '14 सरल और व्यावहारिक मार्गदर्शिकाएं—वैज्ञानिक प्रमाणित व पारंपरिक विधियों के स्पष्ट अंतर, सामग्री, ₹ लागत, चरण और सावधानियों सहित।',
    organicSearchPlaceholder: 'जैविक विषय खोजें (कम्पोस्ट, नीम, वर्मीकम्पोस्ट, मल्चिंग)...',
    organicFilterAll: 'सभी 14 विषय',
    organicFilterScientific: 'वैज्ञानिक प्रमाणित',
    organicFilterTraditional: 'पारंपरिक अभ्यास',
    cropGuideTitle: 'मौसमी फसल मार्गदर्शन और स्मार्ट खेती तकनीक',
    cropGuideSub:
      'खरीफ, रबी और जायद के क्षेत्रीय फसल सुझाव तथा INR 5,000 से कम लागत वाले उपयोगी कृषि नवाचार।',
    ideasSectionTitle: 'किफायती स्मार्ट खेती उपाय',
    ideasSectionSub:
      'सोलर माइक्रो-ड्रिप, केंचुआ खाद बेड, साइकिल वीडर और सस्ते मिट्टी नमी उपकरण।',
    reportsSectionTitle: 'मिट्टी और पानी मार्गदर्शन',
    reportsSectionSub:
      'लैब रिपोर्ट (PDF/JPG/PNG, 10 MB तक) अपलोड करें या मान लिखें। ICAR मानकों से जांच होती है—बिना जांचे मान कभी अनुमान से नहीं लिखे जाते।',
    soilTab: 'मिट्टी रिपोर्ट जांच',
    waterTab: 'पानी रिपोर्ट जांच',
    analyseReportBtn: 'रिपोर्ट का विश्लेषण करें',
    sampleReportBtn: 'उदाहरण रिपोर्ट देखें',
    blogsTitle: 'निशुल्क कृषि ज्ञान केंद्र एवं लेख',
    blogsSub:
      'ICAR, KVK, कृषि विश्वविद्यालयों और सरकारी योजनाओं पर आधारित विश्वसनीय लेख—12 श्रेणियों में खोजें और साझा करें।',
    blogsSearchPlaceholder: 'फसल, रोग, योजना या मिट्टी विषय से लेख खोजें...',
    blogsAllCategories: 'सभी 12 श्रेणियां',
    blogsSortPopular: 'लोकप्रिय',
    blogsSortLatest: 'नवीनतम',
    blogsShareBtn: 'लेख साझा करें',
    blogsCopiedMsg: 'लेख का सारांश कॉपी किया गया।',
    blogsRelatedTitle: 'संबंधित कृषि लेख',
    blogsTranslateNote: 'चयनित भाषा में अनुवाद करें',
    calculatorsTitle: 'उपयोगी कृषि कैलकुलेटर',
    calculatorsSub:
      'बीज दर व पौध संख्या, भारतीय भूमि इकाइयां (एकड़ / हेक्टेयर / गुंठा / बीघा), ड्रिप सिंचाई समय और गोबर खाद गणना के सरल उपकरण।',
    discoverSectionTitle: 'फसल और बाजार के नए अवसर',
    discoverSectionSub:
      'अपनी मिट्टी, पानी और जिले के अनुसार वैकल्पिक फसलें, औषधीय पौधे, अंतर-फसलें और प्रसंस्करण व्यवसाय जानें (बाजार जोखिम की स्पष्ट जानकारी सहित)।',
    discoverBtn: 'उपयुक्त अवसर खोजें',
    sampleMatrixBtn: 'उदाहरण क्षेत्रीय सूची देखें',
    insightsSectionTitle: 'क्षेत्रीय मौसम एवं कृषि-जलवायु संदर्भ',
    insightsSectionSub:
      'बुवाई, सिंचाई और सुरक्षित छिड़काव की योजना के लिए भारतीय जिलों का ताजा मौसम और कृषि क्षेत्र विवरण।',
    aboutSectionTitle: 'फार्मसेतु परिचय एवं संपर्क जानकारी',
    aboutMissionText:
      'फार्मसेतु भारत के सभी राज्यों और केंद्र शासित प्रदेशों के किसानों के लिए एक निशुल्क, गैर-लाभकारी डिजिटल कृषि मंच है। हम किसानों का व्यक्तिगत डेटा कभी नहीं बेचते और न ही किसी पंजीकरण की शर्त रखते हैं।',
    contactTitle: 'किसान सहायता एवं आधिकारिक संपर्क',
    footerSubtext: 'भारतीय कृषि के लिए निशुल्क, गैर-लाभकारी मार्गदर्शन मंच · बिना खाता उपयोग करें।',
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
    tagline: 'भारतीय शेतकऱ्यांसाठी मोफत वैज्ञानिक कृषी मार्गदर्शन',
    heroHeadline: 'प्रत्येक भारतीय शेतासाठी मोफत पीक तपासणी, सेंद्रिय शेती आणि माती-पाण्याची अचूक माहिती.',
    heroSubhead:
      'खाते न उघडता, मोबाईल नंबर न देता किंवा GPS सुरू न करता संपूर्ण भारतात मोफत वापरा. मराठी, हिंदी किंवा इंग्रजीत ₹ खर्चासह दोन स्पष्ट पर्याय मिळवा.',
    primaryCta: 'AI पीक डॉक्टर वापरा',
    secondaryCta: 'FarmSetu AI ला विचारा',
    noLoginNotice: 'सर्व २८ राज्ये व ८ केंद्रशासित प्रदेशांत १००% मोफत · नोंदणी किंवा शुल्क नाही',
    allIndiaBadge: 'अखिल भारतीय सेवा · हाताने पत्ता निवडा',
    navPlantDoctor: 'पीक डॉक्टर',
    navAskAi: 'AI ला विचारा',
    navOrganic: 'सेंद्रिय शेती',
    navCropGuide: 'पीक मार्गदर्शन',
    navSoilWater: 'माती व पाणी',
    navBlogs: 'ज्ञान केंद्र',
    navCalculators: 'कॅल्क्युलेटर',
    navOpportunities: 'संधी',
    navAbout: 'माहिती',
    diagnoseSectionTitle: 'AI पीक डॉक्टर (फोटो तपासणी)',
    diagnoseSectionSub:
      'तुमचे राज्य व जिल्हा निवडा आणि खर्चासह दोन व्यावहारिक उपाय मिळवण्यासाठी ३ पर्यंत स्पष्ट पिकाचे फोटो किंवा अहवाल अपलोड करा.',
    farmerNameLabel: 'शेतकऱ्याचे नाव (ऐच्छिक)',
    farmerNamePlaceholder: 'नाव न देता ही सल्ला घेता येतो',
    stateLabel: 'राज्य / केंद्रशासित प्रदेश *',
    districtLabel: 'जिल्हा *',
    districtPlaceholder: 'जिल्हा निवडा किंवा लिहा',
    talukaLabel: 'तालुका / ब्लॉक (ऐच्छिक)',
    talukaPlaceholder: 'उदा. काटोल',
    villageLabel: 'गाव (ऐच्छिक)',
    villagePlaceholder: 'उदा. कोंढाळी',
    pinCodeLabel: 'पिन कोड (ऐच्छिक)',
    languageLabel: 'भाषा',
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
    consentTitle: 'ऐच्छिक गोपनीयता-प्रथम संमती: निनावी पीक-कल सुधारणेसाठी सहकार्य',
    consentBody:
      'ऐच्छिक: संमती दिल्यास तुमचे नाव, गाव, तालुका व पिन कोड काढून फक्त राज्य, जिल्हा, पीक व समस्या प्रकार प्रादेशिक सल्ला सुधारण्यासाठी वापरला जाईल. शेतकऱ्यांची वैयक्तिक माहिती कधीही विकली जात नाही व तुम्ही कधीही संमती मागे घेऊ शकता. संमती नसली तरी मोफत सेवा तितकीच पूर्ण मिळेल.',
    analyzeButton: 'दोन व्यावहारिक उपाय मिळवा',
    analyzingButton: 'पीक तपासत आहे...',
    demoModeButton: 'नमुना प्रात्यक्षिक (Demo) पहा',
    manualLocationHint: 'ठिकाण हाताने निवडता येते — GPS सुरू करण्याची गरज नाही.',
    errMissingLocation: 'योग्य स्थानिक सल्ल्यासाठी कृपया तुमचे राज्य आणि जिल्हा निवडा किंवा लिहा.',
    errMissingInput: 'कृपया किमान एक पिकाचा फोटो, अहवाल जोडा किंवा समस्या लिहा.',
    askAiTitle: 'FarmSetu AI ला प्रश्न विचारा',
    askAiSub:
      'फोटो नाही? पीक रोग, कीड, अन्नद्रव्य कमतरता, सेंद्रिय पद्धती किंवा माती-पाण्याबाबत मराठी, हिंदी किंवा इंग्रजीत थेट प्रश्न विचारा.',
    askAiTopicLabel: 'प्रश्नाचा विषय',
    askAiCropLabel: 'पिकाचे नाव (ऐच्छिक)',
    askAiCropPlaceholder: 'उदा. कापूस, सोयाबीन, कांदा, गहू',
    askAiQuestionLabel: 'तुमचा शेतीविषयक प्रश्न लिहा *',
    askAiQuestionPlaceholder:
      'उदाहरण: पावसाळ्यानंतर माझ्या तूर पिकातील फुले का गळत आहेत आणि त्यावर सुरक्षित उपाय काय?',
    askAiSubmitBtn: 'FarmSetu AI ला विचारा',
    askAiLoadingBtn: 'मार्गदर्शन तयार होत आहे...',
    askAiDemoBtn: 'नमुना AI उत्तर पहा',
    askAiErrShort: 'कृपया किमान ८ अक्षरांचा स्पष्ट प्रश्न लिहा किंवा नमुना AI उत्तर पहा.',
    organicTitle: 'सेंद्रिय शेती ज्ञान केंद्र',
    organicSub:
      '१४ सोप्या, नवशिक्यांसाठी उपयुक्त मार्गदर्शिका — वैज्ञानिक प्रमाणित व पारंपरिक पद्धतींच्या फरकासह, साहित्य, ₹ खर्च, टप्पे व पडताळणीसह.',
    organicSearchPlaceholder: 'सेंद्रिय विषय शोधा (कंपोस्ट, निंबोळी, गांडूळखत, आच्छादन)...',
    organicFilterAll: 'सर्व १४ विषय',
    organicFilterScientific: 'वैज्ञानिक प्रमाणित',
    organicFilterTraditional: 'पारंपरिक पद्धत',
    cropGuideTitle: 'हंगामी पीक मार्गदर्शन आणि स्मार्ट शेती साधने',
    cropGuideSub:
      'खरीप, रब्बी व उन्हाळी पिकांचे नियोजन आणि INR ५,००० पेक्षा कमी खर्चातील परवडणारे शेती तंत्रज्ञान.',
    ideasSectionTitle: 'परवडणारे स्मार्ट शेती पर्याय',
    ideasSectionSub:
      'सौर ठिबक, गांडूळखत बेड, सायकल कोळपे आणि कमी खर्चाची ओलावा तपासणी साधने.',
    reportsSectionTitle: 'माती आणि पाणी मार्गदर्शन',
    reportsSectionSub:
      'लॅब अहवाल (PDF/JPG/PNG, १० MB पर्यंत) अपलोड करा किंवा तपासलेले आकडे भरा. ICAR मानकांशी तुलना होते—न तपासलेले घटक कधीही अंदाजाने गृहीत धरले जात नाहीत.',
    soilTab: 'माती अहवाल तपासणी',
    waterTab: 'पाणी अहवाल तपासणी',
    analyseReportBtn: 'अहवाल तपासा',
    sampleReportBtn: 'नमुना अहवाल पहा',
    blogsTitle: 'मोफत कृषी ज्ञान केंद्र आणि लेख',
    blogsSub:
      'ICAR, KVK, कृषी विद्यापीठे आणि शासकीय योजनांवर आधारित लेख — १२ विभागांत शोधा, वाचा आणि शेअर करा.',
    blogsSearchPlaceholder: 'पीक, रोग, योजना किंवा माती विषयानुसार लेख शोधा...',
    blogsAllCategories: 'सर्व १२ विभाग',
    blogsSortPopular: 'लोकप्रिय',
    blogsSortLatest: 'नवीनतम',
    blogsShareBtn: 'लेख शेअर करा',
    blogsCopiedMsg: 'लेखाचा सारांश कॉपी केला आहे.',
    blogsRelatedTitle: 'संबंधित शेती लेख',
    blogsTranslateNote: 'निवडलेल्या भाषेत भाषांतर करा',
    calculatorsTitle: 'व्यावहारिक शेती कॅल्क्युलेटर',
    calculatorsSub:
      'बियाणे दर व झाडांची संख्या, भारतीय जमीन मोजमाप (एकर / हेक्टर / गुंठा / बिघा), ठिबक पाणी व शेणखत गणितासाठी सोपी साधने.',
    discoverSectionTitle: 'पीक आणि बाजारपेठेतील संधी',
    discoverSectionSub:
      'तुमची माती, पाणी व जिल्ह्यानुसार पर्यायी पिके, औषधी वनस्पती, आंतरपिके आणि मूल्यवर्धन व्यवसाय पहा (स्पष्ट बाजार जोखमींसह).',
    discoverBtn: 'योग्य संधी शोधा',
    sampleMatrixBtn: 'नमुना प्रादेशिक यादी पहा',
    insightsSectionTitle: 'प्रादेशिक हवामान व कृषी-विभाग संदर्भ',
    insightsSectionSub:
      'पेरणी, सिंचन आणि सुरक्षित फवारणीचे नियोजन करण्यासाठी भारतीय जिल्ह्यांचे ताजे हवामान आणि कृषी विभाग माहिती.',
    aboutSectionTitle: 'फार्मसेतु विषयी व संपर्क माहिती',
    aboutMissionText:
      'फार्मसेतु हे भारतातील सर्व राज्ये व केंद्रशासित प्रदेशांतील शेतकऱ्यांसाठी मोफत, नफा-निरपेक्ष डिजिटल कृषी व्यासपीठ आहे. आम्ही शेतकऱ्यांची माहिती कधीही विकत नाही आणि नोंदणीची सक्ती करत नाही.',
    contactTitle: 'शेतकरी मदत व अधिकृत संपर्क',
    footerSubtext: 'भारतीय शेतीसाठी मोफत, नफा-निरपेक्ष मार्गदर्शन व्यासपीठ · नोंदणी आवश्यक नाही.',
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
