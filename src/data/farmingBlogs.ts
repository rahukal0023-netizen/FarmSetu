import type { BlogArticleDoc, BlogCategory, SupportedLanguage } from '../types/farmsetu';

export const BLOG_CATEGORIES: BlogCategory[] = [
  'Organic farming',
  'Crop disease management',
  'Cotton farming',
  'Soybean farming',
  'Vegetable farming',
  'Soil health',
  'Water management',
  'Modern agricultural technology',
  'Low-cost farming',
  'Government schemes',
  'Alternative crops',
  'Farm business and value addition',
];

export const BLOG_CATEGORY_LABELS: Record<BlogCategory, Record<SupportedLanguage, string>> = {
  'Organic farming': { en: 'Organic farming', hi: 'जैविक खेती', mr: 'सेंद्रिय शेती' },
  'Crop disease management': { en: 'Crop disease management', hi: 'फसल रोग प्रबंधन', mr: 'पीक रोग व्यवस्थापन' },
  'Cotton farming': { en: 'Cotton farming', hi: 'कपास की खेती', mr: 'कापूस शेती' },
  'Soybean farming': { en: 'Soybean farming', hi: 'सोयाबीन की खेती', mr: 'सोयाबीन शेती' },
  'Vegetable farming': { en: 'Vegetable farming', hi: 'सब्जी की खेती', mr: 'भाजीपाला शेती' },
  'Soil health': { en: 'Soil health', hi: 'मिट्टी का स्वास्थ्य', mr: 'जमीन आरोग्य' },
  'Water management': { en: 'Water management', hi: 'जल प्रबंधन', mr: 'पाणी व्यवस्थापन' },
  'Modern agricultural technology': { en: 'Modern agricultural technology', hi: 'आधुनिक कृषि तकनीक', mr: 'आधुनिक कृषी तंत्रज्ञान' },
  'Low-cost farming': { en: 'Low-cost farming', hi: 'कम लागत खेती', mr: 'कमी खर्चाची शेती' },
  'Government schemes': { en: 'Government schemes', hi: 'सरकारी योजनाएं', mr: 'शासकीय योजना' },
  'Alternative crops': { en: 'Alternative crops', hi: 'वैकल्पिक फसलें', mr: 'पर्यायी पिके' },
  'Farm business and value addition': { en: 'Farm business and value addition', hi: 'कृषि व्यवसाय व मूल्य संवर्धन', mr: 'कृषी व्यवसाय व मूल्यवर्धन' },
};

export const CURATED_BLOG_ARTICLES: BlogArticleDoc[] = [
  {
    articleId: 'blog_organic_carbon_rebuild',
    category: 'Organic farming',
    sourceAttribution: 'ICAR-Indian Institute of Soil Science (IISS), Bhopal',
    sourceUrl: 'https://iiss.icar.gov.in',
    readTimeMinutes: 5,
    isPopular: true,
    status: 'published',
    authorEmail: 'editorial@farmsetu.org',
    publishedDate: '2026-02-18',
    title: 'How Farmyard Compost and Crop Residues Rebuild Depleted Topsoil',
    titleHi: 'कम्पोस्ट और फसल अवशेष कमजोर मिट्टी की ताकत कैसे लौटाते हैं',
    titleMr: 'कंपोस्ट व पिकांच्या अवशेषातून जमिनीची सुपीकता कशी वाढवावी',
    summary:
      'A step-by-step look at raising Soil Organic Carbon above 0.50% using decomposed farmyard waste, microbial inoculants, and summer residue retention.',
    summaryHi:
      'सड़ी गोबर खाद, वेस्ट डीकम्पोजर और पराली संरक्षण से मिट्टी का जैविक कार्बन 0.50% से ऊपर लाने की व्यावहारिक जानकारी।',
    summaryMr:
      'कुजलेले शेणखत, जिवाणू विघटक आणि पिकांच्या अवशेषांतून मातीचा सेंद्रिय कर्ब ०.५०% पेक्षा जास्त कसा वाढवावा याची सविस्तर माहिती.',
    content: `Healthy Indian farmland typically holds 0.50% to 0.75% Soil Organic Carbon (OC). Across intensive cotton, soybean, and rice-wheat belts, repeated tillage and stubble burning often drop OC below 0.35%, leaving soils hard and drought-sensitive.

Key practical steps recommended by ICAR-IISS and District KVKs:
1. Stop burning post-harvest stalks: shred paddy or cotton waste and treat with microbial decomposer or stack into a shaded NADEP/pit compost tank.
2. Pair organic carbon with biological inputs: compost only works efficiently when well decomposed (dark, cool, crumbly) before sowing so nitrogen is not locked up.
3. Combine with legume roots: inserting a 45-day green manure (Dhaincha or Sunhemp) or pulse intercrop restores root-zone porosity and nitrogen-fixing bacteria.
4. Track progress scientifically: use your district Soil Health Card every 2 years to measure Organic Carbon (%) rather than guessing.`,
    contentHi: `स्वस्थ भारतीय कृषि भूमि में सामान्यतः 0.50% से 0.75% जैविक कार्बन (OC) होना चाहिए। लगातार गहरी जुताई और पराली जलाने से कई क्षेत्रों में यह स्तर 0.35% से नीचे चला जाता है, जिससे मिट्टी सख्त हो जाती है।

ICAR-IISS और KVK द्वारा सुझाए गए मुख्य व्यावहारिक कदम:
1. फसल अवशेष बिल्कुल न जलाएं: धान या कपास की लकड़ी को काटकर डीकम्पोजर घोल से सड़ाएं या नाडेप गड्ढे में कम्पोस्ट बनाएं।
2. केवल पूरी तरह सड़ी खाद डालें: अधकची खाद मिट्टी में नाइट्रोजन रोक लेती है और दीमक बढ़ाती है।
3. दलहनी या हरी खाद जोड़ें: मानसून से पहले ढैंचा/सनई पलटने या अरहर/मूंग की अंतर-खेती से जड़ क्षेत्र में हवा और सूक्ष्मजीव बढ़ते हैं।
4. हर 2 साल में मिट्टी जांच कराएं: मिट्टी स्वास्थ्य कार्ड में जैविक कार्बन (%) का वास्तविक सुधार मापें।`,
    contentMr: `सुपीक भारतीय शेती जमिनीत सामान्यपणे ०.५०% ते ०.७५% सेंद्रिय कर्ब (OC) असावा लागतो. सततची मशागत आणि पालापाचोळा जाळल्यामुळे अनेक भागांत हे प्रमाण ०.३५% खाली गेले आहे.

ICAR-IISS आणि KVK यांनी सुचवलेले महत्त्वाचे उपाय:
१. पिकांचे अवशेष जाळू नका: कापसाच्या पऱ्हाट्या किंवा सोयाबीनचा भुसा कुट्टी करून जिवाणू विघटकाने कुजवा किंवा नाडेप खड्ड्यात कंपोस्ट करा.
२. पूर्ण कुजलेले खतच वापरा: अर्धवट कुजलेल्या खतामुळे शेतात हुमणी किंवा वाळवी वाढू शकते.
३. कडधान्ये व हिरवळीचे खत जोडा: पेरणीपूर्वी ताग/धैंचा गाडणे किंवा तूर-मूग आंतरपिकामुळे जमिनीतील सेंद्रिय कर्ब झपाट्याने सुधारतो.
४. दर २ वर्षांनी माती तपासा: माती आरोग्य पत्रिकेत सेंद्रिय कर्बाची नेमकी प्रगती तपासा.`,
  },
  {
    articleId: 'blog_disease_scouting_etl',
    category: 'Crop disease management',
    sourceAttribution: 'ICAR-NCIPM Integrated Pest & Disease Management',
    sourceUrl: 'https://ncipm.icar.gov.in',
    readTimeMinutes: 4,
    isPopular: true,
    status: 'published',
    authorEmail: 'editorial@farmsetu.org',
    publishedDate: '2026-02-22',
    title: 'Early Scouting vs Calendar Spraying: Reading Leaf Spots Before They Spread',
    titleHi: 'तय समय पर अंधाधुंध छिड़काव बनाम शुरुआती निगरानी: पत्ती के धब्बों की पहचान',
    titleMr: 'वेळापत्रकाऐवजी लवकर निरीक्षण: पानांवरील ठिपके ओळखून खर्च वाचवा',
    summary:
      'Why weekly morning scouting of 20 plants, clean drainage, and Economic Threshold Level (ETL) checks save spray costs and protect crops safely.',
    summaryHi:
      'सुबह के समय 20 पौधों की साप्ताहिक जांच, जल निकासी और ETL सीमा देखकर छिड़काव करने से खर्च और फसल दोनों कैसे बचते हैं।',
    summaryMr:
      'दर आठवड्याला सकाळी २० झाडांची पाहणी, पाण्याचा निचरा आणि आर्थिक नुकसान पातळी (ETL) तपासून फवारणी केल्यास होणारे फायदे.',
    content: `Many crop losses begin with either waiting too long or spraying blindly on fixed calendar dates without checking what is actually happening on leaves.

Practical disease prevention habits from ICAR-NCIPM:
- Walk diagonally across your field twice a week before 9 AM and check both upper and lower leaf surfaces of 20 random plants.
- Separate nutrient yellowing from fungal spotting: nutrient chlorosis usually starts evenly on lower or newest leaves, whereas fungal Alternaria/Cercospora spots show concentric rings or water-soaked margins.
- Fix drainage and airflow first: standing rainwater around stems triggers collar rot and root wilt faster than any fungicide can cure.
- Never mix unverified chemical cocktails; confirm ETL and CIBRC-approved product labels with your local KVK.`,
    contentHi: `अधिकतर फसल नुकसान या तो बहुत देर से ध्यान देने या बिना लक्षण देखे बार-बार रासायनिक छिड़काव करने से होता है।

ICAR-NCIPM के अनुसार रोग रोकथाम की सरल आदतें:
- सप्ताह में दो बार सुबह 9 बजे से पहले खेत में तिरछे चलते हुए 20 पौधों की ऊपरी व निचली पत्तियां देखें।
- पोषक तत्व की कमी और फफूंद रोग में अंतर समझें: पोषक पीलापन आमतौर पर समान दिखता है, जबकि फफूंद के धब्बों में गोल घेरे या गहरे किनारे होते हैं।
- सबसे पहले जल निकासी ठीक करें: खेत में पानी रुकने से जड़ सड़न तेजी से फैलती है।
- अपने मन से कई दवाइयां न मिलाएं; छिड़काव से पहले KVK से ETL स्तर और CIBRC लेबल की पुष्टि करें।`,
    contentMr: `अनेकदा रोग उशिरा लक्षात येणे किंवा लक्षण न पाहता ठरलेल्या दिवशी फवारणी करणे यामुळे शेतीचा खर्च वाढतो.

ICAR-NCIPM नुसार रोग प्रतिबंधाच्या सोप्या सवयी:
- आठवड्यातून दोनदा सकाळी ९ पूर्वी शेतातून फिरून २० झाडांच्या पानांची खालची व वरची बाजू तपासा.
- अन्नद्रव्य कमतरता व बुरशीजन्य ठिपके वेगळे ओळखा: अन्नद्रव्य कमतरतेमुळे पान एकसारखे फिकट पडते, तर बुरशीच्या ठिपक्यांवर कडेला गडद रिंग दिसतात.
- सर्वप्रथम शेतातील पाण्याचा निचरा सुधारा; खोडाशी पाणी साचल्याने मूळकूज वेगाने पसरते.
- स्वतःच्या मनाने दोन-तीन औषधे एकत्र मिसळू नका; KVK तज्ज्ञांकडून ETL पातळी तपासून घ्या.`,
  },
  {
    articleId: 'blog_cotton_pink_bollworm_ipm',
    category: 'Cotton farming',
    sourceAttribution: 'ICAR-Central Institute for Cotton Research (CICR), Nagpur',
    sourceUrl: 'https://cicr.org.in',
    readTimeMinutes: 5,
    isPopular: true,
    status: 'published',
    authorEmail: 'editorial@farmsetu.org',
    publishedDate: '2026-02-26',
    title: 'Managing Pink Bollworm and Sucking Pests in Cotton Without Overspending',
    titleHi: 'कपास में गुलाबी सुंडी (पिंक बॉलवर्म) और रस चूसक कीटों का सुरक्षित प्रबंधन',
    titleMr: 'कापसातील गुलाबी बोंडअळी आणि रसशोषक किडींचे कमी खर्चात व्यवस्थापन',
    summary:
      'Field-tested ICAR-CICR tactics including timely crop termination, pheromone trap monitoring at flowering, and protecting early natural predators.',
    summaryHi:
      'समय पर फसल समाप्ति, फूल अवस्था पर फेरोमोन ट्रैप निगरानी और शुरुआती मित्र कीटों के संरक्षण पर ICAR-CICR की सलाह।',
    summaryMr:
      'वेळेवर फरदड टाळणे, पाते-फुलोरा अवस्थेत कामगंध सापळे आणि मित्र किडींचे संरक्षण याबाबत ICAR-CICR चे मार्गदर्शन.',
    content: `Pink bollworm (PBW) and sucking pests (jassids, whitefly, thrips) remain the biggest threats to Indian cotton growers. Research from ICAR-CICR Nagpur consistently highlights that early preventive discipline outperforms late emergency sprays.

Core practices for cotton growers:
1. Avoid ratoon cotton (phadad) or extending crop beyond January—terminating on time starves overwintering pink bollworm larvae.
2. Install 2 pheromone traps/acre at 45 days after sowing for monitoring (increase only on KVK guidance for mass trapping) and check rosette flowers weekly.
3. Skip harsh chemical sprays in the first 40–50 days so ladybird beetles, lacewings, and spiders multiply naturally against aphids and whiteflies.
4. Clear drainage furrows during heavy August/September spells to prevent root stress and para-wilt.`,
    contentHi: `कपास किसानों के लिए गुलाबी सुंडी और रस चूसक कीट (तेला, सफेद मक्खी, थ्रिप्स) सबसे बड़ी चुनौती हैं। ICAR-CICR नागपुर के अनुसार शुरुआती रोकथाम देर के महंगे छिड़काव से अधिक प्रभावी है।

कपास किसानों के लिए मुख्य कदम:
1. फसल को जनवरी के बाद न खींचें (फरदड़/रैटून न लें)—समय पर कटाई से गुलाबी सुंडी का जीवन चक्र टूटता है।
2. बुवाई के 45 दिन बाद निगरानी हेतु 2 फेरोमोन ट्रैप/एकड़ लगाएं और हर सप्ताह 'रोसेट फूल' (मुड़े हुए बंद फूल) जांचें।
3. पहले 45 दिनों में तेज कीटनाशक छिड़काव न करें ताकि खेत में मित्र कीट (लेडीबर्ड बीटल, मकड़ी) बढ़ सकें।
4. भारी बारिश में जल निकासी नालियां साफ रखें ताकि आकस्मिक मुरझाना (पैरा-विल्ट) न हो।`,
    contentMr: `कापूस उत्पादकांसाठी गुलाबी बोंडअळी आणि रसशोषक किडी (तुडतुडे, पांढरी माशी, फुलकिडे) हे मोठे आव्हान असते. ICAR-CICR नागपूरनुसार सुरुवातीचे प्रतिबंधात्मक उपाय उशिरा केलेल्या महाग फवारण्यांपेक्षा जास्त प्रभावी ठरतात.

कापूस पिकासाठी महत्त्वाच्या बाबी:
१. फरदड कापूस घेणे टाळा व हंगाम वेळेवर संपवा; त्यामुळे सुप्तावस्थेतील बोंडअळी नष्ट होते.
२. पेरणीनंतर ४५ दिवसांनी निगराणीसाठी एकरी २ कामगंध सापळे लावा आणि आठवड्यातून एकदा डोमकळ्या तपासा.
३. पहिल्या ४५ दिवसांत तीव्र रासायनिक फवारण्या टाळून लेडीबर्ड बीटल व कोळी या मित्र किडींना वाढू द्या.
४. अतिपावसात सऱ्यांमधून पाणी काढून द्या जेणेकरून आकस्मिक मर (पॅरा-विल्ट) टाळता येईल.`,
  },
  {
    articleId: 'blog_soybean_bbf_yellow_mosaic',
    category: 'Soybean farming',
    sourceAttribution: 'ICAR-Indian Institute of Soybean Research (IISR), Indore',
    sourceUrl: 'https://iisrindore.icar.gov.in',
    readTimeMinutes: 4,
    isPopular: false,
    status: 'published',
    authorEmail: 'editorial@farmsetu.org',
    publishedDate: '2026-03-01',
    title: 'Soybean Resilience: Broad Bed Furrow Sowing and Whitefly Vector Check',
    titleHi: 'सोयाबीन की सुरक्षा: BBF मेड़-नाली बुवाई और पीला मोजैक रोकथाम',
    titleMr: 'सोयाबीनची सुरक्षित लागवड: BBF वरंबा-सरी आणि पिवळा मोझॅक नियंत्रण',
    summary:
      'Protecting soybean from both mid-season drought and waterlogging while spotting whitefly-transmitted Yellow Mosaic Virus early.',
    summaryHi:
      'मानसून की अनियमितता से सोयाबीन को बचाने के लिए BBF बुवाई और सफेद मक्खी से फैलने वाले पीला मोजैक की शुरुआती पहचान।',
    summaryMr:
      'पावसातील खंडापासून व अतिपावसापासून सोयाबीनचे रक्षण आणि पांढऱ्या माशीमुळे येणाऱ्या पिवळ्या मोझॅक रोगाची लवकर ओळख.',
    content: `Soybean across Madhya Pradesh, Maharashtra, and Rajasthan faces twin weather shocks: excess standing water in July–August and sudden dry spells in September pod-filling.

ICAR-IISR Indore best practices:
- Sow on Broad Bed & Furrow (BBF) or ridge-and-furrow rows whenever possible so excess rainwater drains into furrows and slowly recharges root moisture.
- Treat seed gently with Rhizobium + PSB biofertilizer in shade before sowing to boost root nodulation.
- Watch field borders for yellow-mottled leaves caused by Soybean Yellow Mosaic Virus (spread by whiteflies). Uproot isolated early infected plants gently in a bag and install yellow sticky traps (6–8/acre) to monitor whitefly flights.`,
    contentHi: `मध्य प्रदेश, महाराष्ट्र और राजस्थान में सोयाबीन को जुलाई-अगस्त में जलभराव और सितंबर में सूखे जैसी दोहरी मार झेलनी पड़ती है।

ICAR-IISR इंदौर की प्रमुख सलाह:
- संभव हो तो BBF या मेड़-नाली पद्धति से बुवाई करें—इससे भारी बारिश का अतिरिक्त पानी नाली से निकल जाता है और सूखे में नमी बनी रहती है।
- बुवाई से पहले छाया में राइजोबियम और PSB जैव-उर्वरक से बीजोपचार करें।
- खेत के किनारों पर पीले चकत्ते वाली पत्तियां (पीला मोजैक वायरस) दिखने पर शुरुआती रोगग्रस्त पौधे उखाड़कर नष्ट करें और सफेद मक्खी की निगरानी के लिए 6-8 पीले चिपचिपे ट्रैप प्रति एकड़ लगाएं।`,
    contentMr: `मध्य प्रदेश, महाराष्ट्र आणि राजस्थानमध्ये सोयाबीन पिकाला अतिपावसाचा मारा आणि नंतरच्या पावसाच्या खंडाचा सामना करावा लागतो.

ICAR-IISR इंदूर यांचे प्रमुख मार्गदर्शन:
- शक्य असल्यास BBF (रुंद वरंबा सरी) पद्धतीने पेरणी करावी; यामुळे जादा पाणी सरीवाटे बाहेर जाते आणि खंड काळात ओलावा टिकतो.
- पेरणीपूर्वी सावलीत रायझोबियम व PSB जिवाणू संवर्धकाची बीजप्रक्रिया करावी.
- पिवळ्या मोझॅक विषाणूची लक्षणे दिसणारी सुरुवातीची झाडे उपटून नष्ट करावीत आणि पांढऱ्या माशीच्या नियंत्रणासाठी एकरी ६-८ पिवळे चिकट सापळे लावावेत.`,
  },
  {
    articleId: 'blog_vegetable_nursery_mulch',
    category: 'Vegetable farming',
    sourceAttribution: 'ICAR-Indian Institute of Horticultural Research (IIHR), Bengaluru',
    sourceUrl: 'https://iihr.res.in',
    readTimeMinutes: 4,
    isPopular: true,
    status: 'published',
    authorEmail: 'editorial@farmsetu.org',
    publishedDate: '2026-03-03',
    title: 'Healthy Vegetable Nurseries: Raising Strong Tomato & Chilli Seedlings',
    titleHi: 'स्वस्थ सब्जी नर्सरी: टमाटर और मिर्च की रोग-मुक्त पौध कैसे तैयार करें',
    titleMr: 'निरोगी भाजीपाला रोपवाटिका: टोमॅटो व मिरचीची मजबूत रोपे तयार करणे',
    summary:
      'Preventing damping-off and virus vectors right in the nursery stage using raised beds, Trichoderma-enriched cocopeat/compost, and insect-proof nylon netting.',
    summaryHi:
      'उठी हुई क्यारी, ट्राइकोडर्मा युक्त कम्पोस्ट व कीट-रोधी जाली (40-मेश नेट) से नर्सरी अवस्था में ही गलन और वायरस से बचाव।',
    summaryMr:
      'गादीवाफा, ट्रायकोडर्मायुक्त कंपोस्ट आणि ४०-मेश कीडरोधक जाळी वापरून रोपवाटिकेतच मर व विषाणू रोगांपासून संरक्षण.',
    content: `Up to half of field virus and wilt problems in Tomato, Chilli, and Brinjal start inside an unprotected nursery before transplanting.

Practical nursery standards from ICAR-IIHR:
1. Build 15 cm raised nursery beds or use clean portray trays filled with Trichoderma-enriched sieved vermicompost and cocopeat.
2. Cover nursery beds with a simple bamboo-hoop 40-mesh nylon insect net so whiteflies and thrips cannot transmit leaf-curl virus to tender seedlings.
3. Water gently in the morning—evening overwatering leaves stems wet overnight and triggers damping-off fungal collapse.
4. Harden seedlings with mild sunlight 3–4 days prior to evening transplanting.`,
    contentHi: `टमाटर, मिर्च और बैंगन में होने वाले आधे से अधिक वायरस व मुरझाने के रोग रोपाई से पहले नर्सरी में ही शुरू होते हैं।

ICAR-IIHR द्वारा अनुशंसित नर्सरी नियम:
1. जमीन से 15 सेमी उठी हुई क्यारी बनाएं या प्रोट्रे में ट्राइकोडर्मा मिश्रित छनी हुई केंचुआ खाद व कोकोपीट भरें।
2. नर्सरी के ऊपर बांस की कमान बनाकर 40-मेश कीट-रोधी जाली (नेट) लगाएं ताकि सफेद मक्खी और थ्रिप्स से पत्ता मरोड़ वायरस न फैले।
3. सिंचाई हमेशा सुबह हल्के हाथों से करें; शाम को अधिक पानी देने से रातभर नमी रहकर 'डैम्पिंग ऑफ' (पौध गलन) रोग आता है।
4. रोपाई से 3-4 दिन पहले पौध को हल्की धूप में सख्त (हार्डेनिंग) कर शाम के समय रोपाई करें।`,
    contentMr: `टोमॅटो, मिरची व वांगी पिकांतील बरेचसे विषाणूजन्य (चुरडा-मुरडा) आणि मर रोग मुख्य शेतात लावण्यापूर्वीच रोपवाटिकेतून येतात.

ICAR-IIHR नुसार रोपवाटिकेचे नियम:
१. १५ सेमी उंच गादीवाफा किंवा प्रोट्रेमध्ये ट्रायकोडर्मा मिसळलेले चाळलेले गांडूळखत व कोकोपीट वापरावे.
२. रोपवाटिकेवर ४०-मेश कीडरोधक जाळी टाकावी ज्यामुळे पांढरी माशी व फुलकिड्यांपासून विषाणूचा प्रसार होत नाही.
३. पाणी नेहमी सकाळी द्यावे; संध्याकाळी जास्त पाणी दिल्यास रात्रीच्या ओलाव्याने रोप कोलमडणे (डॅम्पिंग ऑफ) रोग वाढतो.
४. पुनर्लागवडीच्या ३-४ दिवस आधी रोपांना थोडे ऊन दाखवून मजबूत करावे.`,
  },
  {
    articleId: 'blog_soil_health_card_guide',
    category: 'Soil health',
    sourceAttribution: 'Department of Agriculture & Farmers Welfare — Soil Health Card Scheme',
    sourceUrl: 'https://soilhealth.dac.gov.in',
    readTimeMinutes: 5,
    isPopular: false,
    status: 'published',
    authorEmail: 'editorial@farmsetu.org',
    publishedDate: '2026-03-04',
    title: 'Reading Your Soil Health Card: Stop Paying for Nutrients Your Soil Already Has',
    titleHi: 'मिट्टी स्वास्थ्य कार्ड कैसे पढ़ें: जरूरत से ज्यादा खाद का खर्च रोकें',
    titleMr: 'माती आरोग्य पत्रिका कशी वाचावी: अनावश्यक खतांचा खर्च वाचवा',
    summary:
      'Understanding pH, EC, Organic Carbon, NPK, and Zinc/Boron bars on your Soil Health Card so fertilizer money goes strictly to real soil gaps.',
    summaryHi:
      'अपनी मिट्टी जांच रिपोर्ट में pH, EC, कार्बन और जिंक-बोरॉन के स्तर समझकर सही खाद का चुनाव करने की सरल गाइड।',
    summaryMr:
      'माती तपासणी अहवालातील pH, EC, सेंद्रिय कर्ब आणि झिंक-बोरॉनची पातळी समजून घेऊन अचूक खत नियोजन कसे करावे.',
    content: `Thousands of Indian farmers buy full basal bags of DAP and MOP every season even when their Soil Health Card clearly marks Phosphorus or Potassium as Medium or High.

Four numbers to read first on every report:
1. Soil pH (Ideal 6.5–7.5): Below 6.0 locks up Phosphorus; above 8.0 locks up Zinc and Iron even if present in soil.
2. Electrical Conductivity EC (Ideal < 1.0 dS/m): Measures soluble salts; above 2.0 signals salinity stress.
3. Organic Carbon OC (Ideal 0.50–0.75%): Shows microbial food and moisture resilience.
4. Micronutrients (Zinc, Boron, Iron, Sulphur): Often a tiny deficiency here blocks the entire crop from using expensive NPK fertilizers effectively. Ask your KVK before adding trace doses.`,
    contentHi: `कई किसान हर मौसम में बिना रिपोर्ट देखे DAP और पोटाश डालते हैं, जबकि उनकी मिट्टी में फास्फोरस या पोटाश पहले से पर्याप्त स्तर पर होता है।

अपनी रिपोर्ट में सबसे पहले ये 4 मान देखें:
1. मिट्टी का pH (आदर्श 6.5–7.5): 6.0 से कम होने पर फास्फोरस और 8.0 से अधिक होने पर जिंक व आयरन पौधों को नहीं मिल पाता।
2. विद्युत चालकता EC (आदर्श < 1.0 dS/m): यह मिट्टी में नमक की मात्रा बताती है; 2.0 से अधिक लवण तनाव दर्शाता है।
3. जैविक कार्बन OC (आदर्श 0.50–0.75%): यह मिट्टी की जीवंत शक्ति व नमी रोकने की क्षमता का पैमाना है।
4. सूक्ष्म पोषक तत्व (जिंक, बोरॉन, सल्फर): इनकी छोटी सी कमी भी बड़े खाद के असर को रोक देती है—सही मात्रा अपने KVK से जानें।`,
    contentMr: `अनेक शेतकरी अहवाल न पाहताच दर हंगामात डीएपी व पालाश वापरतात, जरी जमिनीत स्फुरद किंवा पालाश आधीच पुरेसा असला तरी.

अहवालातील हे ४ घटक सर्वात आधी पहा:
१. जमिनीचा सामू pH (योग्य ६.५-७.५): ६.० पेक्षा कमी असल्यास स्फुरद, तर ८.० पेक्षा जास्त असल्यास झिंक व लोह पिकाला मिळत नाही.
२. विद्युत वाहकता EC (योग्य < १.० dS/m): जमिनीतील क्षारांचे प्रमाण दर्शवते.
३. सेंद्रिय कर्ब OC (योग्य ०.५०-०.७५%): जमिनीतील जिवाणू व पाणी धरण्याच्या क्षमतेचे मुख्य निदर्शक.
४. सूक्ष्म अन्नद्रव्ये (झिंक, बोरॉन, गंधक): यांची कमतरता असल्यास मुख्य खतांचा उपयोग पूर्ण क्षमतेने होत नाही—KVK तज्ज्ञांच्या सल्ल्यानेच प्रमाण ठरवा.`,
  },
  {
    articleId: 'blog_water_salinity_cssri',
    category: 'Water management',
    sourceAttribution: 'ICAR-Central Soil Salinity Research Institute (CSSRI), Karnal',
    sourceUrl: 'https://cssri.res.in',
    readTimeMinutes: 4,
    isPopular: false,
    status: 'published',
    authorEmail: 'editorial@farmsetu.org',
    publishedDate: '2026-03-06',
    title: 'Managing Borewell Water Salinity (High EC & RSC) Without Spoiling Soil',
    titleHi: 'खारे बोरवेल पानी (अधिक EC व RSC) से सिंचाई करते समय मिट्टी को कैसे बचाएं',
    titleMr: 'बोरवेलच्या खारट पाण्याचा (जास्त EC व RSC) वापर करताना जमिनीची काळजी',
    summary:
      'Practical ICAR-CSSRI safeguards—organic mulching, alternate freshwater blending, drip flushing, and lab-verified gypsum use—for brackish wells.',
    summaryHi:
      'खारे पानी वाले क्षेत्रों में मल्चिंग, मीठे पानी के साथ मिलाकर सिंचाई, ड्रिप फ्लशिंग और जांच आधारित जिप्सम उपयोग के तरीके।',
    summaryMr:
      'क्षारयुक्त विहीर/बोरवेल पाण्यासाठी आच्छादन, गोड्या पाण्यात मिसळणे, ठिबक स्वच्छता आणि तज्ज्ञ आधारित जिप्सम वापर.',
    content: `Across semi-arid tracts of Gujarat, Rajasthan, Haryana, and Vidarbha, deep summer borewells often climb above EC 1.5 dS/m or RSC 1.5 meq/L. Using brackish water carelessly slowly hardens clay soil.

Safe steps guided by ICAR-CSSRI:
- Test well water annually after peak summer and post-monsoon recharge.
- Irrigate during cool early morning or evening hours and cover beds with straw mulch to reduce surface evaporation salt crusting.
- Whenever a farm pond has rainwater, blend freshwater or alternate irrigations rather than applying saline water continuously.
- If RSC exceeds 2.5 meq/L, consult your soil lab for exact gypsum bed / channel treatment before monsoon sowing.`,
    contentHi: `गुजरात, राजस्थान, हरियाणा और विदर्भ के कई सूखे क्षेत्रों में गर्मियों में बोरवेल पानी की लवणता (EC > 1.5 dS/m या RSC > 1.5 meq/L) बढ़ जाती है।

ICAR-CSSRI द्वारा सुझाए गए सुरक्षित उपाय:
- साल में एक बार गर्मियों के अंत में सिंचाई जल की जांच जरूर कराएं।
- सुबह या शाम के ठंडे समय सिंचाई करें और क्यारियों पर पलवार रखें ताकि वाष्पीकरण से सतह पर नमक न जमे।
- खेत तालाब का मीठा बारिश पानी उपलब्ध हो तो खारे पानी के साथ बारी-बारी या मिलाकर सिंचाई करें।
- यदि RSC 2.5 meq/L से ऊपर हो तो KVK लैब की गणना से जिप्सम उपचार पर सलाह लें।`,
    contentMr: `अनेक कोरडवाहू भागांत उन्हाळ्यात बोरवेलच्या पाण्याची क्षारता (EC > १.५ dS/m किंवा RSC > १.५ meq/L) वाढते. असे पाणी सतत वापरल्यास जमीन कठीण होते.

ICAR-CSSRI नुसार सुरक्षित पद्धती:
- उन्हाळ्याच्या शेवटी वर्षातून एकदा पाण्याची तपासणी करावी.
- सकाळी किंवा संध्याकाळी सिंचन करावे आणि जमिनीवर पालापाचोळ्याचे आच्छादन ठेवावे जेणेकरून पृष्ठभागावर क्षार जमा होणार नाहीत.
- शेततळ्यातील गोडे पाणी उपलब्ध असल्यास आलटून-पालटून किंवा मिसळून द्यावे.
- RSC २.५ meq/L पेक्षा जास्त असल्यास केव्हीके सल्ल्यानेच जिप्सम उपचार करावा.`,
  },
  {
    articleId: 'blog_modern_tech_solar_drip_sensors',
    category: 'Modern agricultural technology',
    sourceAttribution: 'ICAR-Central Institute of Agricultural Engineering (CIAE), Bhopal',
    sourceUrl: 'https://ciae.nic.in',
    readTimeMinutes: 4,
    isPopular: true,
    status: 'published',
    authorEmail: 'editorial@farmsetu.org',
    publishedDate: '2026-03-08',
    title: 'Affordable Precision Farming for 1-Acre Farms: Solar Drip & Moisture Checks',
    titleHi: 'छोटे खेतों के लिए किफायती आधुनिक तकनीक: सोलर माइक्रो-ड्रिप व नमी जांच',
    titleMr: '१ एकर शेतीसाठी परवडणारे आधुनिक तंत्रज्ञान: सौर ठिबक व ओलावा तपासणी',
    summary:
      'High-tech farming does not require expensive drones—small 12V solar pumps, elevated gravity tanks, and simple tensiometers cut water and power stress.',
    summaryHi:
      'आधुनिक खेती के लिए महंगे ड्रोन जरूरी नहीं—12V सोलर पंप, ऊंची पानी की टंकी और सरल टेन्सियोमीटर से छोटे किसान बड़ी बचत कर सकते हैं।',
    summaryMr:
      'आधुनिक शेतीसाठी महागड्या यंत्रांऐवजी लहान सौर पंप, उंच टाकीवरील ठिबक आणि साधे टेन्शियोमीटर अत्यंत उपयुक्त ठरतात.',
    content: `Practical agricultural technology succeeds in Indian villages when it works off-grid, repairs locally, and pays back quickly.

Three smallholder-ready technologies highlighted by ICAR-CIAE:
1. Portable 100W–300W Solar DC Micro-Drip: Fills a 1,000L elevated drum during peak afternoon sun without grid outages, watering vegetables uniformly via gravity.
2. Ceramic-Tip Soil Tensiometer: Buried at 20 cm root depth, it tells the farmer when roots actually need irrigation—avoiding both over-watering and fertiliser leaching.
3. Custom Hiring Centres (CHC) for Drone/Shredder/BBF machinery: Renting modern implements per hour through local FPOs avoids heavy loan debt.`,
    contentHi: `गांवों में वही आधुनिक तकनीक सफल होती है जो बिना बिजली के चले, स्थानीय स्तर पर सुधर सके और जल्दी लागत निकाले।

ICAR-CIAE द्वारा चिन्हित तीन उपयोगी तकनीकें:
1. पोर्टेबल 100W–300W सोलर डीसी माइक्रो-ड्रिप: दिन की धूप से ऊंची टंकी भरकर बिना बिजली कटौती की चिंता के सब्जियों में ड्रिप सिंचाई।
2. सिरेमिक टेन्सियोमीटर (नमी मीटर): 20 सेमी गहराई पर गाड़कर सिर्फ जरूरत होने पर ही पंप चलाना—इससे बिजली व खाद दोनों की बर्बादी रुकती है।
3. कस्टम हायरिंग केंद्र (CHC) से किराए पर यंत्र: खरीदने के बजाय FPO से प्रति घंटे पर बीबीएफ प्लांटर या श्रेडर किराए पर लेना।`,
    contentMr: `जे तंत्रज्ञान विजेवर अवलंबून नसते, गावात दुरुस्त होते आणि कमी खर्चात येते तेच भारतीय शेतकऱ्यांसाठी खरे फायदेशीर ठरते.

ICAR-CIAE नुसार तीन उपयुक्त तंत्रज्ञान पर्याय:
१. पोर्टेबल सोलर मायक्रो-ठिबक: लहान सौर पॅनेल व डीसी पंपाने उंच टाकी भरून भाजीपाला पिकाला अचूक पाणी देता येते.
२. साधे टेन्शियोमीटर (ओलावा मापक): २० सेमी खोलीवर जमिनीत गाडून पिकाची खरी गरज पाहूनच पाणी देणे.
३. अवजार बँक / CHC भाडेतत्त्व: बीबीएफ यंत्र, श्रेडर किंवा फवारणी यंत्रे विकत न घेता FPO कडून तासावर भाड्याने वापरणे.`,
  },
  {
    articleId: 'blog_low_cost_traps_wheel_hoe',
    category: 'Low-cost farming',
    sourceAttribution: 'ICAR-CIAE & KVK Smallholder Engineering Notes',
    readTimeMinutes: 3,
    isPopular: false,
    status: 'published',
    authorEmail: 'editorial@farmsetu.org',
    publishedDate: '2026-03-10',
    title: 'Five Proven Tools Under INR 3,000 That Reduce Hired Labour Pressure',
    titleHi: 'INR 3,000 से कम के पांच आसान कृषि औजार जो मजदूरी खर्च घटाते हैं',
    titleMr: 'INR ३,००० पेक्षा कमी खर्चातील पाच अवजारे जी मजुरी वाचवतात',
    summary:
      'From twin-wheel cycle hoes to sticky traps and seed-treatment drums, low-investment tools give marginal farmers immediate relief.',
    summaryHi:
      'ट्विन-व्हील साइकिल हो, कोनो-वीडर, चिपचिपे ट्रैप और बीज उपचार ड्रम जैसे सस्ते उपकरण छोटे किसानों की मेहनत और खर्च कम करते हैं।',
    summaryMr:
      'सायकल कोळपे, चिकट सापळे, बीजप्रक्रिया ड्रम आणि सुधारित खुरपे यांसारख्या स्वस्त साधनांचा शेतातील व्यावहारिक वापर.',
    content: `Rising manual weeding and spraying wages squeeze smallholders hardest. Several validated low-cost tools under INR 3,000 offer immediate ergonomics and labour savings:

1. Twin-Wheel Cycle Hoe (INR 1,800–3,200): Weeds 0.5–0.8 acre/day standing upright while loosening topsoil dust mulch.
2. Seed-Treatment Rotating Drum (INR 1,200–2,000 or shared via SHG): Coats biofertilizers/fungicides evenly without bare-hand contact.
3. Bamboo T-Perches (INR 0–100): Natural farm bamboo stakes invite insect-eating birds into cotton and chickpea plots.
4. Yellow/Blue Sticky Cards & Bottle Fly Traps (INR 350–600/acre): Catch sucking pests and fruit flies before populations explode.`,
    contentHi: `निराई-गुड़ाई और मजदूरी की बढ़ती लागत छोटे किसानों के लिए बड़ी समस्या है। INR 3,000 से कम कीमत के ये सरल साधन तुरंत राहत देते हैं:

1. ट्विन-व्हील साइकिल हो (INR 1,800–3,200): खड़े-खड़े प्रतिदिन 0.5–0.8 एकड़ की निराई और मिट्टी की गुड़ाई आसानी से होती है।
2. बीज उपचार ड्रम (INR 1,200–2,000): बिना हाथ लगाए बीजों पर बराबर दवा या राइजोबियम की परत चढ़ती है।
3. बांस की टी-खूंटियां (लगभग शून्य खर्च): चना व कपास में इल्लियां खाने वाले पक्षियों को आकर्षित करती हैं।
4. पीले/नीले चिपचिपे कार्ड और फल मक्खी ट्रैप (INR 350–600/एकड़): कीटों को शुरुआती चरण में ही रोकते हैं।`,
    contentMr: `शेतातील निंदणी व कोळपणीची वाढती मजुरी लहान शेतकऱ्यांसाठी मोठा भार ठरते. INR ३,००० च्या आतील काही साधी अवजारे मोठा दिलासा देतात:

१. दोन चाकी सायकल कोळपे (INR १,८००–३,२००): उभे राहून दररोज अर्धा ते पाऊण एकर कोळपणी व तण नियंत्रण करता येते.
२. बीजप्रक्रिया ड्रम (INR १,२००–२,०००): हाताला रसायन न लागता एकसारखी बीजप्रक्रिया होते.
३. बांबूचे पक्षी थांबे (अत्यल्प खर्च): हरभरा व कापसात अळ्या टिपणारे पक्षी आकर्षित होतात.
४. पिवळे/निळे चिकट सापळे व फळमाशी रक्षक सापळे: किडींची वाढ वेळेवर रोखतात.`,
  },
  {
    articleId: 'blog_govt_schemes_pmfby_shc_kusum',
    category: 'Government schemes',
    sourceAttribution: 'Ministry of Agriculture & Farmers Welfare (DA&FW), Govt. of India',
    sourceUrl: 'https://agricoop.nic.in',
    readTimeMinutes: 5,
    isPopular: true,
    status: 'published',
    authorEmail: 'editorial@farmsetu.org',
    publishedDate: '2026-03-11',
    title: 'Key Central Farming Support Schemes: Soil Health Card, PDMC Drip & PM-KUSUM',
    titleHi: 'प्रमुख किसान सरकारी योजनाएं: मृदा स्वास्थ्य कार्ड, ड्रिप सब्सिडी और PM-KUSUM',
    titleMr: 'प्रमुख शासकीय कृषी योजना: माती आरोग्य पत्रिका, ठिबक अनुदान आणि PM-KUSUM',
    summary:
      'Overview of official portals, Kisan Call Centre (1800-180-1551), drip irrigation subsidies, and soil testing services—always verify state cutoff dates via local Taluka Agri office.',
    summaryHi:
      'आधिकारिक पोर्टल, किसान कॉल सेंटर (1800-180-1551), सूक्ष्म सिंचाई सब्सिडी और मुफ्त मिट्टी जांच सेवाओं की संक्षिप्त मार्गदर्शिका।',
    summaryMr:
      'शेतकऱ्यांसाठी अधिकृत पोर्टल्स, किसान कॉल सेंटर (१८००-१८०-१५५१), ठिबक अनुदान व मोफत माती परीक्षण सेवांची माहिती.',
    content: `Farmers across India can cut capital and testing expenses significantly through verified government schemes—always apply directly through official state/central portals or CSC centres rather than middlemen:

- Soil Health Card & District Soil Labs: Periodic free/subsidised soil testing across KVKs and state labs.
- Per Drop More Crop (PDMC): State Agriculture Department subsidies for drip and sprinkler irrigation systems (higher subsidy slabs for small & marginal farmers).
- PM-KUSUM: Subsidised standalone solar agricultural pumps and solarisation of existing grid pumps via State Nodal Agencies.
- Kisan Call Centre (Toll-Free 1800-180-1551): Daily 6 AM to 10 PM free agronomy & scheme guidance in 22 Indian languages.`,
    contentHi: `भारत के किसान बिना किसी बिचौलिए के सीधे आधिकारिक सरकारी पोर्टल, ग्राम कृषि सेवक या नजदीकी CSC केंद्र से इन योजनाओं का लाभ ले सकते हैं:

- मृदा स्वास्थ्य कार्ड (Soil Health Card): KVK और सरकारी लैब में मिट्टी परीक्षण एवं पोषक सलाह।
- पर ड्रॉप मोर क्रॉप (PDMC): ड्रिप एवं स्प्रिंकलर सिंचाई प्रणाली पर राज्य कृषि विभाग द्वारा अनुदान (छोटे व सीमांत किसानों को अधिक सहायता)।
- PM-KUSUM योजना: राज्य नोडल एजेंसी के माध्यम से सब्सिडी पर सोलर कृषि पंप।
- किसान कॉल सेंटर (टोल-फ्री 1800-180-1551): सुबह 6 से रात 10 बजे तक 22 भारतीय भाषाओं में निशुल्क सलाह।`,
    contentMr: `कोणत्याही मध्यस्थाशिवाय थेट अधिकृत शासकीय पोर्टल, कृषी सहाय्यक किंवा CSC केंद्राद्वारे शेतकरी खालील योजनांचा लाभ घेऊ शकतात:

- माती आरोग्य पत्रिका (Soil Health Card): KVK व शासकीय प्रयोगशाळेत माती तपासणी व पीकनिहाय खत सल्ला.
- प्रति थेंब अधिक पीक (PDMC): ठिबक व तुषार सिंचनासाठी राज्य कृषी विभागामार्फत अनुदान.
- PM-KUSUM सौर कृषी पंप योजना: राज्य ऊर्जा संस्थेमार्फत अनुदानित सौर कृषी पंप.
- किसान कॉल सेंटर (टोल-फ्री १८००-१८०-१५५१): सकाळी ६ ते रात्री १० पर्यंत भारतीय भाषांमध्ये मोफत मार्गदर्शन.`,
  },
  {
    articleId: 'blog_alternative_crops_medicinal_millets',
    category: 'Alternative crops',
    sourceAttribution: 'CSIR-CIMAP Aroma Mission & ICAR-IIMR Millets Institute',
    sourceUrl: 'https://www.cimap.res.in',
    readTimeMinutes: 4,
    isPopular: false,
    status: 'published',
    authorEmail: 'editorial@farmsetu.org',
    publishedDate: '2026-03-12',
    title: 'Evaluating Alternative Crops Safely: Lemongrass, Ashwagandha & Climate-Hardy Millets',
    titleHi: 'वैकल्पिक फसलों का सुरक्षित मूल्यांकन: लेमनग्रास, अश्वगंधा और श्रीअन्न (मोटे अनाज)',
    titleMr: 'पर्यायी पिकांची सुरक्षित निवड: गवती चहा, अश्वगंधा आणि भरडधान्ये (मिलेट्स)',
    summary:
      'Before shifting away from staple crops, verify buyer pickup, distillation/processing distance, and test on 0.25–0.5 acre first.',
    summaryHi:
      'मुख्य फसल बदलने से पहले खरीदार की उपलब्धता, प्रोसेसिंग दूरी की जांच और पहले 0.25–0.5 एकड़ में परीक्षण क्यों जरूरी है।',
    summaryMr:
      'पारंपारिक पीक बदलण्यापूर्वी खरेदीदाराची खात्री, प्रक्रिया केंद्राचे अंतर आणि पहिल्यांदा अर्धा एकरावर चाचणी का आवश्यक आहे.',
    content: `Alternative crops such as Ashwagandha, Lemongrass, Chia, or Pearl/Finger Millets offer resilience on marginal or water-scarce plots where cotton or paddy struggle. However, high-value niche crops fail if farmers plant large acreage without a verified buyer.

Three golden rules before diversifying:
1. Check local market infrastructure first: Lemongrass only pays when a steam distillation unit exists within 15–20 km; medicinal roots need APMC/NMPB traders (e.g., Neemuch, Unjha, FPO clusters).
2. Start small (0.25 to 0.5 acre trial) to test soil drainage, wild-boar/cattle tolerance, and harvest labour in your village.
3. Combine with drought-hardy millets (Bajra, Jowar, Ragi) that always have local household and mandi demand.`,
    contentHi: `कम पानी या हल्की जमीन में अश्वगंधा, लेमनग्रास, चिया या श्रीअन्न (ज्वार, बाजरा, रागी) अच्छे विकल्प बन सकते हैं। लेकिन बिना खरीदार पक्का किए बड़े क्षेत्र में बोने पर बिक्री की दिक्कत आ सकती है।

नई फसल चुनने के 3 सुरक्षित नियम:
1. पहले स्थानीय बिक्री व प्रसंस्करण जांचें: लेमनग्रास के लिए 15–20 किमी के भीतर आसवन इकाई (डिस्टिलेशन यूनिट) होनी चाहिए।
2. शुरुआत केवल 0.25 से 0.5 एकड़ परीक्षण से करें ताकि स्थानीय जल निकासी और मजदूरी का अनुभव हो।
3. साथ में ज्वार, बाजरा या रागी जैसी फसलें रखें जिनकी स्थानीय मंडी व घर में हमेशा मांग रहती है।`,
    contentMr: `कमी पावसाच्या किंवा हलक्या जमिनीत अश्वगंधा, गवती चहा (लेमनग्रास) किंवा भरडधान्ये (ज्वारी, बाजरी, नाचणी) चांगला पर्याय ठरू शकतात. मात्र खरेदीदाराची खात्री न करता मोठ्या क्षेत्रावर लागवड करणे धोकादायक ठरू शकते.

नवीन पीक निवडण्याचे ३ महत्त्वाचे नियम:
१. विक्री व प्रक्रिया केंद्राची खात्री करा: गवती चहासाठी १५-२० किमी आत तेल काढणी (Distillation) युनिट असणे गरजेचे आहे.
२. आधी ०.२५ ते ०.५ एकरावर प्रयोग करा व आपल्या शेतातील पाण्याचा निचरा तपासा.
३. ज्वारी, बाजरी, नाचणीसारखी पिके निवडा ज्यांना गावात व बाजारात कायम मागणी असते.`,
  },
  {
    articleId: 'blog_farm_business_grading_fpo',
    category: 'Farm business and value addition',
    sourceAttribution: 'ICAR-CIPHET Ludhiana & SFAC FPO Value-Addition Guidelines',
    sourceUrl: 'https://ciphet.icar.gov.in',
    readTimeMinutes: 4,
    isPopular: false,
    status: 'published',
    authorEmail: 'editorial@farmsetu.org',
    publishedDate: '2026-03-14',
    title: 'Simple On-Farm Value Addition: Cleaning, Solar Drying, Grading & FPO Collective Sale',
    titleHi: 'खेत पर ही मूल्य संवर्धन: सफाई, सोलर सुखाना, ग्रेडिंग और FPO के साथ बिक्री',
    titleMr: 'शेतावरच मूल्यवर्धन: प्रतवारी, सौर वाळवणूक आणि FPO द्वारे विक्री',
    summary:
      'How low-investment cleaning sieves, polythene solar dryers, moisture checks before storage, and FPO aggregation raise farm-gate bargaining power without middlemen.',
    summaryHi:
      'कम खर्च में अनाज सफाई, सोलर ड्रायर से सुखाना, नमी जांच और FPO समूह बिक्री से किसानों की मंडी कीमत कैसे सुधरती है।',
    summaryMr:
      'साधी चाळणी, सौर वाळवणूक यंत्र, साठवणुकीपूर्वी ओलावा तपासणी आणि FPO गटाद्वारे विक्री केल्यास शेतमालाचा दर्जा व दर कसा सुधारतो.',
    content: `Selling dusty, ungraded, high-moisture produce directly from the threshing floor forces farmers to accept automatic mandi deductions. Even modest post-harvest steps stay on the farm and build steady value:

1. Clean & Grade Before Bagging: Separating broken grains, stones, and chaff using simple rotary/hand sieves eliminates flat weight penalties.
2. Hygienic Solar Drying: A low-cost UV polythene solar tent dryer dries chillies, turmeric slices, leafy greens, and pulses faster while keeping dust, rain, and birds away.
3. Moisture-Safe Storage: Storing dry pulses or grains in triple-layer hermetic (PICS) bags prevents storage weevil damage without toxic fumigation tablets.
4. Aggregate Through FPOs: Pooling transport and grading with 20–50 neighbouring farmers cuts per-quintal freight cost cleanly.`,
    contentHi: `बिना सफाई और अधिक नमी वाला अनाज बेचने पर मंडी में तौल व भाव दोनों में कटौती होती है। छोटे स्तर के ये कदम आमदनी की सुरक्षा करते हैं:

1. बोरी भरने से पहले सफाई व ग्रेडिंग: साधारण छलनी से मिट्टी, कंकड़ और टूटे दाने अलग करने से बेहतर श्रेणी का भाव मिलता है।
2. स्वच्छ सोलर ड्रायर: सस्ते पॉलीथीन सोलर टेंट में मिर्च, हल्दी और पत्तेदार सब्जियां धूल व अचानक बारिश से बचकर जल्दी सूखती हैं।
3. बिना जहरीली गोली के सुरक्षित भंडारण: तीन-परत वाले एयरटाइट (PICS) बैग में सूखी दालें घुन से सुरक्षित रहती हैं।
4. FPO के जरिए सामूहिक बिक्री: 20-50 किसानों के साथ मिलकर माल भेजने से किराया घटता है और मोलभाव की ताकत बढ़ती है।`,
    contentMr: `कचरा व ओलावा असलेला शेतमाल थेट विकल्याने बाजारात काट होते व कमी दर मिळतो. शेतावरच काही सोप्या सुधारणा करता येतात:

१. पोती भरण्यापूर्वी चाळणी व प्रतवारी: काडीकचरा व खडे वेगळे केल्यास शेतमालाची प्रत सुधारते.
२. स्वच्छ सौर वाळवणूक: स्वस्त पॉलिटेंट सोलर ड्रायरमध्ये मिरची, हळद व भाजीपाला धूळ व पावसापासून सुरक्षित वाळतो.
३. विषमुक्त साठवणूक: तीन थरांच्या हवाबंद (PICS) पिशव्यांत वाळवलेले कडधान्य भुंग्यांपासून सुरक्षित राहते.
४. FPO गटाद्वारे विक्री: अनेक शेतकऱ्यांचा माल एकत्र पाठवल्याने वाहतूक खर्च वाचतो.`,
  },
];

export function getLocalizedBlogContent(
  article: BlogArticleDoc,
  lang: SupportedLanguage
): { title: string; summary: string; content: string; isOriginalLangFallback: boolean } {
  if (lang === 'hi') {
    const hasNative = Boolean(article.titleHi && article.summaryHi && article.contentHi);
    return {
      title: article.titleHi || article.title,
      summary: article.summaryHi || article.summary,
      content: article.contentHi || article.content,
      isOriginalLangFallback: !hasNative,
    };
  }
  if (lang === 'mr') {
    const hasNative = Boolean(article.titleMr && article.summaryMr && article.contentMr);
    return {
      title: article.titleMr || article.title,
      summary: article.summaryMr || article.summary,
      content: article.contentMr || article.content,
      isOriginalLangFallback: !hasNative,
    };
  }
  return {
    title: article.title,
    summary: article.summary,
    content: article.content,
    isOriginalLangFallback: false,
  };
}
