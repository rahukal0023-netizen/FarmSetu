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

export const TRANSLATIONS: Record<
  SupportedLanguage,
  {
    tagline: string;
    heroHeadline: string;
    heroSubhead: string;
    primaryCta: string;
    secondaryCta: string;
    noLoginNotice: string;
    navDiagnose: string;
    navReports: string;
    navCrops: string;
    navIdeas: string;
    navResearch: string;
    diagnoseSectionTitle: string;
    diagnoseSectionSub: string;
    farmerNameLabel: string;
    farmerNamePlaceholder: string;
    villageLabel: string;
    districtLabel: string;
    stateLabel: string;
    pinCodeLabel: string;
    languageLabel: string;
    problemLabel: string;
    problemPlaceholder: string;
    uploadPhotosTitle: string;
    uploadPhotosSub: string;
    uploadSoilTitle: string;
    uploadWaterTitle: string;
    loadSamplePhoto: string;
    consentTitle: string;
    consentBody: string;
    analyzeButton: string;
    analyzingButton: string;
    demoModeButton: string;
    reportsSectionTitle: string;
    reportsSectionSub: string;
    soilTab: string;
    waterTab: string;
    discoverSectionTitle: string;
    discoverSectionSub: string;
    ideasSectionTitle: string;
    ideasSectionSub: string;
    insightsSectionTitle: string;
    insightsSectionSub: string;
    researchSectionTitle: string;
    researchSectionSub: string;
    aboutSectionTitle: string;
  }
> = {
  en: {
    tagline: 'Smart Farming. Stronger Farmers.',
    heroHeadline: 'Free scientific crop diagnosis, soil clarity, and practical farm solutions.',
    heroSubhead:
      'Upload crop photos or lab reports without creating an account. Get two clear, affordable options grounded in Indian agricultural science, in your own language.',
    primaryCta: 'Diagnose My Crop',
    secondaryCta: 'Analyse Soil & Water',
    noLoginNotice: '100% Free · No registration, password, or mobile number required',
    navDiagnose: 'Diagnose',
    navReports: 'Soil & Water',
    navCrops: 'Next Crop',
    navIdeas: 'Smart Ideas',
    navResearch: 'R&D & Admin',
    diagnoseSectionTitle: 'Diagnose My Crop',
    diagnoseSectionSub:
      'Share photos of affected leaves, stems, or fields along with any soil or water report. FarmSetu provides two practical, costed solutions and transparent uncertainty.',
    farmerNameLabel: 'Farmer Name (Optional)',
    farmerNamePlaceholder: 'Leave blank for anonymous advice',
    villageLabel: 'Village / Taluka (Optional)',
    districtLabel: 'District *',
    stateLabel: 'State *',
    pinCodeLabel: 'PIN Code (Optional)',
    languageLabel: 'Advice Language',
    problemLabel: 'Describe What You See in the Field',
    problemPlaceholder: 'Example: My cotton plants have yellow leaves and growth is slow.',
    uploadPhotosTitle: '1. Plant or Crop Photographs',
    uploadPhotosSub: 'JPG, PNG or WebP (up to 4 photos, max 5 MB each)',
    uploadSoilTitle: '2. Soil Testing Report (Optional)',
    uploadWaterTitle: '3. Water Testing Report (Optional)',
    loadSamplePhoto: 'Load Sample Cotton Photo',
    consentTitle: 'Optional: Share anonymised findings for Indian Agricultural R&D',
    consentBody:
      'If checked, your crop issue, district, and outcome (with your name, village, and PIN removed) help ICAR, universities, and KVKs improve regional farming advice. Your advice works identically even if unchecked.',
    analyzeButton: 'Get Two Practical Solutions',
    analyzingButton: 'Analysing Crop & Local Weather...',
    demoModeButton: 'Try Sample Demonstration Case',
    reportsSectionTitle: 'Analyse Soil & Water Reports',
    reportsSectionSub:
      'Upload your lab report PDF/photo or enter tested numbers. We compare strictly against ICAR standards and never guess missing parameters.',
    soilTab: 'Soil Report Analyser',
    waterTab: 'Water Report Analyser',
    discoverSectionTitle: 'Discover Your Next Crop',
    discoverSectionSub:
      'Explore alternative crops, medicinal plants, processing crops, agroforestry, and agri-waste businesses matched to your soil, water, and region.',
    ideasSectionTitle: 'Smart Farming Ideas',
    ideasSectionSub:
      'Low-cost, proven agricultural innovations and affordable tools prioritised for small and marginal Indian farmers.',
    insightsSectionTitle: 'Local Agricultural Insights',
    insightsSectionSub:
      'District-level weather conditions and anonymised crop, soil, and water trends across India.',
    researchSectionTitle: 'Agricultural Research & Collaboration',
    researchSectionSub:
      'Open anonymised agricultural intelligence for ICAR institutions, KVKs, State Agricultural Universities, and research partners.',
    aboutSectionTitle: 'About FarmSetu & Data Privacy Charter',
  },
  hi: {
    tagline: 'स्मार्ट खेती। सशक्त किसान।',
    heroHeadline: 'मुफ्त वैज्ञानिक फसल जांच, मिट्टी रिपोर्ट की समझ और व्यावहारिक खेती समाधान।',
    heroSubhead:
      'बिना खाता या पासवर्ड बनाए फसल की फोटो या मिट्टी-पानी की रिपोर्ट अपलोड करें। अपनी भाषा में कम खर्च और वैज्ञानिक आधार वाले दो स्पष्ट उपाय पाएं।',
    primaryCta: 'मेरी फसल की जांच करें',
    secondaryCta: 'मिट्टी और पानी रिपोर्ट देखें',
    noLoginNotice: '100% मुफ्त · कोई पंजीकरण, पासवर्ड या मोबाइल नंबर जरूरी नहीं',
    navDiagnose: 'फसल जांच',
    navReports: 'मिट्टी व पानी',
    navCrops: 'नई फसल',
    navIdeas: 'स्मार्ट उपाय',
    navResearch: 'शोध व एडमिन',
    diagnoseSectionTitle: 'मेरी फसल की जांच करें',
    diagnoseSectionSub:
      'प्रभावित पत्तियों, तने या खेत की फोटो और उपलब्ध मिट्टी या पानी की रिपोर्ट साझा करें। फार्मसेतु आपको खर्च सहित दो व्यावहारिक समाधान देगा।',
    farmerNameLabel: 'किसान का नाम (वैकल्पिक)',
    farmerNamePlaceholder: 'गोपनीय सलाह के लिए खाली छोड़ सकते हैं',
    villageLabel: 'गांव / तहसील (वैकल्पिक)',
    districtLabel: 'जिला *',
    stateLabel: 'राज्य *',
    pinCodeLabel: 'पिन कोड (वैकल्पिक)',
    languageLabel: 'सलाह की भाषा',
    problemLabel: 'खेत में दिख रही समस्या लिखें',
    problemPlaceholder: 'उदाहरण: मेरी कपास की पत्तियां पीली पड़ रही हैं और पौधों की बढ़वार धीमी है।',
    uploadPhotosTitle: '1. फसल या पौधे की फोटो अपलोड करें',
    uploadPhotosSub: 'JPG, PNG या WebP (अधिकतम 4 फोटो, 5 MB तक)',
    uploadSoilTitle: '2. मिट्टी जांच रिपोर्ट (वैकल्पिक)',
    uploadWaterTitle: '3. पानी जांच रिपोर्ट (वैकल्पिक)',
    loadSamplePhoto: 'उदाहरण कपास फोटो लोड करें',
    consentTitle: 'वैकल्पिक: भारतीय कृषि अनुसंधान के लिए गुमनाम जानकारी साझा करें',
    consentBody:
      'यदि आप सहमति देते हैं, तो आपका नाम, गांव और पिन कोड हटाकर केवल जिले और फसल समस्या की जानकारी ICAR, KVK और कृषि विश्वविद्यालयों के शोध में मदद करेगी। बिना सहमति के भी आपको पूरी सलाह मिलेगी।',
    analyzeButton: 'दो व्यावहारिक समाधान पाएं',
    analyzingButton: 'फसल और मौसम का विश्लेषण हो रहा है...',
    demoModeButton: 'उदाहरण डेमो केस देखें',
    reportsSectionTitle: 'मिट्टी और पानी रिपोर्ट विश्लेषण',
    reportsSectionSub:
      'अपनी लैब रिपोर्ट PDF/फोटो अपलोड करें या मापे गए मान लिखें। हम ICAR मानकों से तुलना करते हैं और बिना जांच वाले मान कभी अनुमान से नहीं भरते।',
    soilTab: 'मिट्टी रिपोर्ट जांच',
    waterTab: 'पानी रिपोर्ट जांच',
    discoverSectionTitle: 'अपनी अगली फसल खोजें',
    discoverSectionSub:
      'अपनी मिट्टी, पानी और क्षेत्र के अनुसार वैकल्पिक फसलें, औषधीय पौधे, प्रसंस्करण फसलें और कृषि-अपशिष्ट व्यवसाय जानें।',
    ideasSectionTitle: 'स्मार्ट खेती के विचार',
    ideasSectionSub:
      'छोटे और सीमांत किसानों के लिए कम लागत वाली सौर सिंचाई, ड्रिप तकनीक, जैविक खाद और सस्ते कृषि यंत्र।',
    insightsSectionTitle: 'स्थानीय कृषि जानकारी',
    insightsSectionSub:
      'भारत के विभिन्न जिलों का लाइव मौसम और गुमनाम फसल, मिट्टी व पानी के क्षेत्रीय रुझान।',
    researchSectionTitle: 'कृषि अनुसंधान एवं R&D सहयोग',
    researchSectionSub:
      'ICAR संस्थानों, कृषि विश्वविद्यालयों और KVK के लिए गुमनाम जिला-स्तरीय कृषि डेटा डैशबोर्ड।',
    aboutSectionTitle: 'फार्मसेतु परिचय एवं डेटा गोपनीयता नियम',
  },
  mr: {
    tagline: 'स्मार्ट शेती. सक्षम शेतकरी.',
    heroHeadline: 'मोफत वैज्ञानिक पीक तपासणी, माती-पाणी अहवाल विश्लेषण आणि सोपे शेती उपाय.',
    heroSubhead:
      'कोणतेही खाते, पासवर्ड किंवा मोबाईल नंबर न देता पिकाचे फोटो किंवा माती-पाणी अहवाल अपलोड करा. आपल्या मराठी भाषेत कमी खर्चाचे दोन खात्रीशीर उपाय मिळवा.',
    primaryCta: 'माझ्या पिकाची तपासणी करा',
    secondaryCta: 'माती व पाणी अहवाल तपासा',
    noLoginNotice: '१००% मोफत · नोंदणी, पासवर्ड किंवा मोबाईल नंबर आवश्यक नाही',
    navDiagnose: 'पीक तपासणी',
    navReports: 'माती व पाणी',
    navCrops: 'नवीन पीक',
    navIdeas: 'स्मार्ट कल्पना',
    navResearch: 'संशोधन व प्रशासन',
    diagnoseSectionTitle: 'माझ्या पिकाची तपासणी करा',
    diagnoseSectionSub:
      'पिवळी पाने, रोगट भाग किंवा शेताचे फोटो आणि उपलब्ध माती किंवा पाणी अहवाल जोडा. फार्मसेतु तुम्हाला खर्चासह दोन व्यावहारिक पर्याय देईल.',
    farmerNameLabel: 'शेतकऱ्याचे नाव (ऐच्छिक)',
    farmerNamePlaceholder: 'गोपनीय सल्ल्यासाठी रिकामे ठेवू शकता',
    villageLabel: 'गाव / तालुका (ऐच्छिक)',
    districtLabel: 'जिल्हा *',
    stateLabel: 'राज्य *',
    pinCodeLabel: 'पिन कोड (ऐच्छिक)',
    languageLabel: 'सल्ल्याची भाषा',
    problemLabel: 'शेतात दिसणारी समस्या थोडक्यात लिहा',
    problemPlaceholder: 'उदाहरण: माझ्या कापसाची पाने पिवळी पडली आहेत आणि झाडांची वाढ खुंटली आहे.',
    uploadPhotosTitle: '१. पीक किंवा झाडाचे फोटो अपलोड करा',
    uploadPhotosSub: 'JPG, PNG किंवा WebP (कमाल ४ फोटो, प्रत्येकी ५ MB पर्यंत)',
    uploadSoilTitle: '२. माती परीक्षण अहवाल (ऐच्छिक)',
    uploadWaterTitle: '३. पाणी परीक्षण अहवाल (ऐच्छिक)',
    loadSamplePhoto: 'नमुना कापूस फोटो वापरा',
    consentTitle: 'ऐच्छिक: भारतीय कृषी संशोधनासाठी निनावी माहिती देण्यास संमती',
    consentBody:
      'संमती दिल्यास तुमचे नाव, गाव व पिन कोड काढून फक्त जिल्हा व पिकाची समस्या ICAR, KVK व कृषी विद्यापीठांच्या संशोधनासाठी वापरली जाईल. संमती नसली तरी मोफत सल्ला मिळेलच.',
    analyzeButton: 'दोन व्यावहारिक उपाय मिळवा',
    analyzingButton: 'पीक व स्थानिक हवामान तपासत आहे...',
    demoModeButton: 'नमुना प्रात्यक्षिक (Demo) पहा',
    reportsSectionTitle: 'माती व पाणी अहवाल विश्लेषण',
    reportsSectionSub:
      'लॅब अहवाल PDF/फोटो अपलोड करा किंवा तपासलेले आकडे भरा. आम्ही ICAR मानकांशी तुलना करतो आणि न तपासलेले घटक कधीही अंदाजाने गृहीत धरत नाही.',
    soilTab: 'माती अहवाल तपासणी',
    waterTab: 'पाणी अहवाल तपासणी',
    discoverSectionTitle: 'पुढील फायदेशीर पीक शोधा',
    discoverSectionSub:
      'तुमची माती, पाणी व जिल्ह्यानुसार पर्यायी पिके, औषधी वनस्पती, प्रक्रिया पिके, कृषी-वनशेती आणि शेतीपूरक व्यवसाय पहा.',
    ideasSectionTitle: 'स्मार्ट शेती कल्पना',
    ideasSectionSub:
      'अल्प व अत्यल्प भूधारक शेतकऱ्यांसाठी कमी खर्चातील सौर सिंचन, ठिबक, गांडूळखत आणि परवडणारी अवजारे.',
    insightsSectionTitle: 'स्थानिक कृषी माहिती',
    insightsSectionSub:
      'जिल्हानिहाय ताजे हवामान आणि भारतातील निनावी पीक, माती व पाणी गुणवत्तेचे नकाशे व कल.',
    researchSectionTitle: 'कृषी संशोधन आणि R&D सहकार्य',
    researchSectionSub:
      'ICAR संस्था, कृषी विद्यापीठे आणि KVK साठी निनावी जिल्हास्तरीय कृषी संशोधन डॅशबोर्ड.',
    aboutSectionTitle: 'फार्मसेतु विषयी व डेटा गोपनीयता धोरण',
  },
};
