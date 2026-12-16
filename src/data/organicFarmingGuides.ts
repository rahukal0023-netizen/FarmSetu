import type { SupportedLanguage } from '../types/farmsetu';

export interface LocalizedOrganicContent {
  title: string;
  whatItIs: string;
  materialsRequired: string[];
  approxCostInr: string;
  steps: string[];
  usefulCrops: string;
  expectedBenefits: string;
  limitationsAndPrecautions: string;
  howToEvaluate: string;
  cropRegionCaution: string;
}

export interface OrganicFarmingGuide {
  id: string;
  validationBasis: 'scientifically_validated' | 'traditional_practice';
  sourceCitation: string;
  en: LocalizedOrganicContent;
  hi: LocalizedOrganicContent;
  mr: LocalizedOrganicContent;
}

export const ORGANIC_FARMING_GUIDES: OrganicFarmingGuide[] = [
  {
    id: 'compost-preparation',
    validationBasis: 'scientifically_validated',
    sourceCitation: 'ICAR-Indian Institute of Soil Science (IISS), Bhopal — NADEP & Pit Composting Manual',
    en: {
      title: 'Compost Preparation (NADEP / Aerobic Pit Method)',
      whatItIs:
        'Controlled biological breakdown of farm weeds, crop straw, cattle dung, and topsoil into dark, crumbly humus rich in stable organic carbon and beneficial microbes.',
      materialsRequired: [
        'Dry shredded crop residue / dry leaves (approx. 1,200–1,400 kg per NADEP tank)',
        'Fresh cow dung (90–100 kg mixed into slurry)',
        'Fine dry sieved soil (1,500–1,700 kg)',
        'Clean water for 50–60% moisture maintenance',
      ],
      approxCostInr: 'INR 1,500 - 3,000 per tonne (labour + brick/mud pit setup; lower after pit reuse)',
      steps: [
        'Choose a shaded, slightly raised spot free from waterlogging (or use a ventilated 10x6x3 ft NADEP brick tank).',
        'Wet the inside walls and spread the first 15 cm layer of chopped dry crop straw and weeds.',
        'Sprinkle cow-dung water slurry evenly over the dry layer, followed by a thin 2–3 cm layer of sieved farm soil.',
        'Repeat straw, dung slurry, and soil layers until filled slightly above the brim, then seal the top with mud-dung plaster.',
        'Maintain light moisture through vents; turn open-pit compost once at 45 days and harvest mature dark compost in 90–110 days.',
      ],
      usefulCrops: 'All field, horticultural, and plantation crops (Cotton, Soybean, Wheat, Sugarcane, Vegetables, Banana).',
      expectedBenefits: 'Gradually increases Soil Organic Carbon, improves moisture retention in rainfed black/red soils, and reduces nutrient leaching.',
      limitationsAndPrecautions: 'Never apply half-decomposed hot compost directly to crops—it ties up nitrogen and attracts white grubs or termites. Avoid woody stems thicker than 2 cm unless shredded.',
      howToEvaluate: 'Ready compost smells earthy (no foul ammonia odour), cools to ambient temperature, crumbles dark brown/black, and supports better soil tilth and earthworm counts over 1–2 seasons.',
      cropRegionCaution: 'In high-rainfall coastal or Konkan zones, build raised above-ground tanks rather than sunken pits to prevent anaerobic waterlogging.',
    },
    hi: {
      title: 'कम्पोस्ट खाद तैयार करना (नाडेप / गड्ढा विधि)',
      whatItIs:
        'फसल अवशेष, खरपतवार, गोबर और बारीक मिट्टी को नियंत्रित नमी और हवा में सड़ाकर भुरभुरी जैविक खाद बनाने की वैज्ञानिक विधि।',
      materialsRequired: [
        'सूखा कटा हुआ फसल अवशेष व पत्तियां (लगभग 1,200-1,400 किग्रा प्रति नाडेप टैंक)',
        'ताजा गोबर (90-100 किग्रा पानी में घोलकर)',
        'छनी हुई सूखी खेत की मिट्टी (1,500-1,700 किग्रा)',
        'नमी बनाए रखने के लिए साफ पानी',
      ],
      approxCostInr: 'INR 1,500 - 3,000 प्रति टन (मजदूरी व शुरुआती ढांचा; दोबारा भरने पर लागत कम)',
      steps: [
        'छायादार और ऊंची जगह चुनें जहां बारिश का पानी न भरे (10x6x3 फीट हवादार नाडेप टैंक उत्तम है)।',
        'सबसे पहले 15 सेमी सूखे फसल अवशेष बिछाकर पानी से हल्का गीला करें।',
        'ऊपर गोबर-पानी का घोल छिड़कें और फिर 2-3 सेमी छनी मिट्टी की परत डालें।',
        'टैंक भरने तक यही परतें दोहराएं और ऊपर से मिट्टी-गोबर का लेप लगा दें।',
        'बीच में नमी जांचते रहें; खुले गड्ढे में 45 दिन पर पलटाई करें और 90-110 दिन में तैयार खाद निकालें।',
      ],
      usefulCrops: 'सभी फसलों में उपयोगी: कपास, सोयाबीन, गेहूं, गन्ना, सब्जियां और फलदार बाग।',
      expectedBenefits: 'मिट्टी का जैविक कार्बन बढ़ता है, जलधारण क्षमता सुधरती है और मिट्टी भुरभुरी होती है।',
      limitationsAndPrecautions: 'अधकची या गरम खाद खेत में कभी न डालें, इससे दीमक व सफेद लट का प्रकोप हो सकता है। मोटे डंठल काटकर ही डालें।',
      howToEvaluate: 'तैयार खाद में मिट्टी जैसी सौंधी गंध होती है, तापमान सामान्य रहता है, रंग गहरा भूरा/काला होता है और मिट्टी में केंचुए बढ़ते हैं।',
      cropRegionCaution: 'अधिक वर्षा वाले क्षेत्रों में जमीन के अंदर गड्ढे की बजाय जमीन के ऊपर हवादार टैंक बनाएं।',
    },
    mr: {
      title: 'सेंद्रिय कंपोस्ट खत निर्मिती (नाडेप / खड्डा पद्धत)',
      whatItIs:
        'शेतातील पालापाचोळा, पिकांचे अवशेष, शेण आणि चाळलेली माती नियंत्रित ओलाव्यात कुजवून उत्तम ह्युमसयुक्त सेंद्रिय खत तयार करण्याची पद्धत.',
      materialsRequired: [
        'सुकलेला बारीक केलेला पालापाचोळा / पिकाचे अवशेष (१,२००-१,४०० किलो प्रति टाकी)',
        'ताजे शेण (९०-१०० किलो पाण्यात कालवून)',
        'चाळलेली कोरडी माती (१,५००-१,७०० किलो)',
        'ओलावा टिकवण्यासाठी स्वच्छ पाणी',
      ],
      approxCostInr: 'INR १,५०० - ३,००० प्रति टन (मजुरी व बांधकाम; टाकी पुन्हा वापरल्यास खर्च कमी)',
      steps: [
        'सावलीची आणि पाणी न साचणारी उंच जागा निवडा (१०x६x३ फूट हवाशीर नाडेप टाकी उत्तम).',
        'तळाशी १५ सेमी वाळलेल्या पालापाचोळ्याचा थर देऊन हलका ओला करा.',
        'त्यावर शेणाच्या स्लरीचा थर आणि नंतर २-३ सेमी चाळलेल्या मातीचा थर पसरवा.',
        'टाकी भरेपर्यंत थर देऊन वरून माती-शेणाने लिंपून बंद करा.',
        'ओलावा तपासून ९०-११० दिवसांत काळसर, भुसभुशीत खत तयार झाल्यावर वापरा.',
      ],
      usefulCrops: 'सर्व पिकांसाठी उपयुक्त: कापूस, सोयाबीन, ऊस, गहू, भाजीपाला आणि फळबागा.',
      expectedBenefits: 'जमिनीतील सेंद्रिय कर्ब वाढतो, पावसाचा ताण सहन करण्याची क्षमता सुधारते आणि जमिनीची सुपीकता टिकते.',
      limitationsAndPrecautions: 'अर्धवट कुजलेले किंवा गरम खत थेट शेतात टाकू नका; त्यामुळे हुमणी किंवा वाळवीचा त्रास होऊ शकतो.',
      howToEvaluate: 'तयार खताला उग्र वास नसतो (मातीसारखा सुगंध येतो), ते थंड असते आणि शेतात गांडुळांची संख्या वाढलेली दिसते.',
      cropRegionCaution: 'अतिपावसाच्या कोकण किंवा डोंगराळ भागात खड्ड्याऐवजी जमिनीवर टाकी बांधावी.',
    },
  },
  {
    id: 'vermicomposting',
    validationBasis: 'scientifically_validated',
    sourceCitation: 'ICAR-Krishi Vigyan Kendra (KVK) National Vermicompost Production Guidelines',
    en: {
      title: 'Vermicomposting (Earthworm Humus & Vermiwash)',
      whatItIs:
        'Using surface-feeding composting earthworms (Eisenia fetida or Eudrilus eugeniae) to digest pre-composted cattle dung and soft crop residues into nutrient-dense castings within 55–65 days.',
      materialsRequired: [
        'HDPE vermibed (12x4x2 ft) or shaded brick bed',
        '15-day pre-cooled cow dung + chopped green/dry agro-waste (70:30 ratio)',
        '2–3 kg healthy composting earthworms (Eisenia fetida)',
        'Gunny bags / shade net + clean water sprayer',
      ],
      approxCostInr: 'INR 2,500 - 4,500 per HDPE bed including earthworms (reusable for 4–5 years)',
      steps: [
        'Place the bed under cool shade (tree canopy or thatched shed) and add a 5 cm bottom bedding layer of coconut husk or dry twigs.',
        'Pre-cool fresh cow dung for 12–15 days by sprinkling water so thermophilic heat escapes before adding worms.',
        'Fill mixed organic waste + cooled dung up to 1.5 ft height, release earthworms gently on top, and cover with wet gunny sacks.',
        'Sprinkle water every 2–3 days to keep ~50–60% moisture (squeezed handful drips 1–2 drops only).',
        'After 55–60 days, stop watering top layer for 3 days, collect dark tea-leaf-like castings from the top downwards, and sieve.',
      ],
      usefulCrops: 'Vegetables (Tomato, Chilli, Onion), Fruit orchards (Pomegranate, Citrus, Banana), Turmeric, Cotton.',
      expectedBenefits: 'Rich in beneficial microorganisms, plant-growth-promoting exudates, and humus; reduces dependency on purchased commercial manures.',
      limitationsAndPrecautions: 'Protect beds from red ants (use turmeric/water border channel), birds, and temperatures above 38°C. Never add spicy kitchen waste, plastic, or fresh hot dung.',
      howToEvaluate: 'Castings look uniform and granular like coarse tea leaves; seedling vigour and feeder-root density improve noticeably in nursery trays or test rows.',
      cropRegionCaution: 'In arid Rajasthan/Vidarbha summers, double the shade net and mist gunny covers twice daily to prevent worm mortality.',
    },
    hi: {
      title: 'वर्मीकम्पोस्ट (केंचुआ खाद व वर्मीवाश)',
      whatItIs:
        'खाद बनाने वाले विशेष केंचुओं (Eisenia fetida) द्वारा ठंडे किए गए गोबर और नरम फसल कचरे को 55-65 दिनों में उच्च गुणवत्ता की भुरभुरी खाद में बदलना।',
      materialsRequired: [
        'HDPE वर्मीबेड (12x4x2 फीट) या छायादार पक्का बेड',
        '15 दिन ठंडा किया गोबर व कटा फसल अवशेष (70:30 अनुपात)',
        '2-3 किग्रा केंचुआ कल्चर (Eisenia fetida)',
        'जूट के बोरे व पानी छिड़काव के लिए झारा',
      ],
      approxCostInr: 'INR 2,500 - 4,500 प्रति HDPE बेड (केंचुओं सहित, कई वर्षों तक उपयोगी)',
      steps: [
        'पेड़ की छांव या छप्पर के नीचे बेड लगाएं और तले में 5 सेमी सूखी पत्तियां या नारियल भूसी बिछाएं।',
        'ताजे गोबर को 12-15 दिन पहले पानी डालकर ठंडा कर लें ताकि गर्मी निकल जाए।',
        'गोबर और कचरे की परत लगाकर ऊपर केंचुए छोड़ें और गीले जूट के बोरों से ढक दें।',
        'हर 2-3 दिन में हल्का पानी छिड़ककर 50-60% नमी बनाए रखें (पानी भरा नहीं होना चाहिए)।',
        '55-60 दिन बाद ऊपर पानी बंद करें और चायपत्ती जैसी काली दानेदार खाद इकट्ठा कर छान लें।',
      ],
      usefulCrops: 'सब्जियां (टमाटर, मिर्च, प्याज), फलोद्यान, हल्दी, अदरक और कपास।',
      expectedBenefits: 'लाभकारी सूक्ष्मजीव बढ़ते हैं, नर्सरी पौध मजबूत होती है और बाजार की महंगी खाद पर खर्च घटता है।',
      limitationsAndPrecautions: 'लाल चींटियों, मुर्गियों और 38°C से अधिक गर्मी से बचाएं। खट्टा कचरा, प्लास्टिक या ताजा गर्म गोबर न डालें।',
      howToEvaluate: 'खाद चाय के दानों जैसी काली और गंधहीन होती है; उपयोग के बाद पौधों की नई जड़ें और हरापन बेहतर दिखता है।',
      cropRegionCaution: 'गर्म इलाकों (विदर्भ, राजस्थान) में मई-जून में दोहरी छांव और दिन में दो बार बोरों पर पानी का छिड़काव जरूरी है।',
    },
    mr: {
      title: 'गांडूळखत निर्मिती (व्हर्मीकंपोस्ट आणि व्हर्मीवॉश)',
      whatItIs:
        'गांडुळांच्या (Eisenia fetida) मदतीने थंड केलेले शेण व कोवळा पालापाचोळा ५५-६५ दिवसांत उत्कृष्ट सेंद्रिय खतात रूपांतरित करण्याची पद्धत.',
      materialsRequired: [
        'HDPE गांडूळखत बेड (१२x४x२ फूट) किंवा सावलीतील वाफा',
        '१५ दिवस थंड केलेले शेण व बारीक काडीकचरा (७०:३० प्रमाण)',
        '२-३ किलो गांडूळ कल्चर (Eisenia fetida)',
        'ओले बारदाने / शेडनेट व झारी',
      ],
      approxCostInr: 'INR २,५०० - ४,५०० प्रति बेड (गांडुळांसह; ४-५ वर्षे पुन्हा वापरता येतो)',
      steps: [
        'झाडाखाली किंवा सावलीत बेड बसवून तळाशी ५ सेमी नारळाचा काथ्या किंवा वाळलेल्या फांद्या टाका.',
        'ताजे शेण १२-१५ दिवस पाणी मारून थंड करा जेणेकरून उष्णता निघून जाईल.',
        'शेण व काडीकचऱ्याचा ढीग भरून वर गांडुळे सोडा आणि ओल्या बारदानाने झाका.',
        'दर २-३ दिवसांनी झारीने हलके पाणी मारून ५०-६०% ओलावा टिकवा.',
        '५५-६० दिवसांनी वरचा थर वाळवून चहाच्या पावडरसारखे काळे गांडूळखत चाळून घ्या.',
      ],
      usefulCrops: 'भाजीपाला (टोमॅटो, मिरची, कांदा), फळबागा (डाळिंब, संत्रा, केळी), हळद व कापूस.',
      expectedBenefits: 'जमिनीत उपयुक्त जिवाणू वाढतात, रोपांची मुळे मजबूत होतात आणि रासायनिक खतांवरील खर्च कमी होतो.',
      limitationsAndPrecautions: 'लाल मुंग्या, पक्षी व ३८°C पेक्षा जास्त उष्णतेपासून संरक्षण करा. प्लॅस्टिक, तिखट/तेलकट कचरा किंवा ताजे गरम शेण टाकू नका.',
      howToEvaluate: 'तयार खत काळसर दाणेदार व वासविरहित असते; पिकाच्या पांढऱ्या मुळ्यांची वाढ सुधारलेली दिसते.',
      cropRegionCaution: 'उष्ण उन्हाळ्यात विदर्भ-मराठवाड्यात दुहेरी शेडनेट व दिवसातून दोनदा बारदाना ओला करणे आवश्यक आहे.',
    },
  },
  {
    id: 'farm-waste-recycling',
    validationBasis: 'scientifically_validated',
    sourceCitation: 'ICAR-IARI Pusa Waste Decomposer & In-Situ Residue Management Protocol',
    en: {
      title: 'Farm Waste & Stubble Recycling (Zero Burning)',
      whatItIs:
        'Shredding, composting, or in-situ microbial decomposition of cotton stalks, paddy straw, and soybean haulms instead of burning them in open fields.',
      materialsRequired: [
        'Crop residues (cotton stalks, wheat/paddy stubble, vegetable vines)',
        'ICAR/KVK microbial decomposer culture (liquid or capsule) + 2 kg jaggery in 200L water drum',
        'Shredder / Rotavator / Brush cutter (available via Custom Hiring Centres)',
      ],
      approxCostInr: 'INR 400 - 1,200 per acre (decomposer culture + Custom Hiring shredder fuel/rent)',
      steps: [
        'Never set fire to standing stubble—burning destroys topsoil microbes and organic nitrogen.',
        'Chop or shred stalks into 5–10 cm pieces using a tractor-mounted shredder or manual chaff cutter.',
        'Multiply ICAR/KVK waste decomposer in 200L water with 2 kg jaggery for 5 days.',
        'Spray the microbial solution over shredded residue and lightly incorporate into moist topsoil or stack into compost windrows.',
        'Wait 20–25 days with light moisture before sowing the next crop so nitrogen immobilization passes safely.',
      ],
      usefulCrops: 'Paddy-Wheat belts, Cotton-Wheat, Soybean-Gram, Sugarcane trash management.',
      expectedBenefits: 'Retains essential potassium, silicon, and carbon inside farm soil instead of losing them as smoke.',
      limitationsAndPrecautions: 'Hard woody cotton/pigeonpea stalks decompose slowly unless shredded fine. Wait 3 weeks after incorporation before sowing seeds in dry weather.',
      howToEvaluate: 'Residues darken and crumble easily within 3–4 weeks without clogging seed drills; topsoil stays softer during next ploughing.',
      cropRegionCaution: 'In zero-till wheat after paddy (Punjab/Haryana/UP), use a Happy Seeder or Super Seeder rather than deep inversion ploughing.',
    },
    hi: {
      title: 'फसल अवशेष व पराली पुनर्चक्रण (बिना जलाए प्रबंधन)',
      whatItIs:
        'कपास की लकड़ी, धान-गेहूं की पराली और सोयाबीन भूसे को जलाने के बजाय काटकर और सूक्ष्मजीव घोल (डीकम्पोजर) से सड़ाकर खेत में खाद बनाना।',
      materialsRequired: [
        'खेत की पराली, डंठल या खरपतवार',
        'ICAR/KVK वेस्ट डीकम्पोजर कल्चर + 2 किग्रा गुड़ और 200 लीटर पानी का ड्रम',
        'मल्चर / श्रेडर / रोटावेटर (कस्टम हायरिंग केंद्र से किराए पर उपलब्ध)',
      ],
      approxCostInr: 'INR 400 - 1,200 प्रति एकड़ (डीकम्पोजर व कटाई/जुताई खर्च)',
      steps: [
        'खेत में पराली या कचरे में कभी आग न लगाएं—जलाने से मिट्टी के लाभकारी जीवाणु नष्ट हो जाते हैं।',
        'कटर या श्रेडर से डंठलों को 5-10 सेमी छोटे टुकड़ों में काट लें।',
        '200 लीटर पानी में 2 किग्रा गुड़ व डीकम्पोजर घोलकर 5 दिन छाया में रखें।',
        'इस घोल को कटे अवशेषों पर छिड़ककर हल्की नमी वाली मिट्टी में मिला दें या ढेर बना दें।',
        'अच्छी तरह सड़ने के लिए अगली बुवाई से पहले 20-25 दिन का अंतर रखें।',
      ],
      usefulCrops: 'धान-गेहूं, कपास, सोयाबीन और गन्ना की सूखी पत्ती (पांचोला) प्रबंधन।',
      expectedBenefits: 'मिट्टी का पोटाश और कार्बन धुएं में उड़ने के बजाय खेत में सुरक्षित रहता है और जुताई आसान होती है।',
      limitationsAndPrecautions: 'कपास और अरहर के सख्त डंठल बिना कटे देर से सड़ते हैं। सूखे खेत में बिना नमी के अवशेष मिलाने पर तुरंत बुवाई न करें।',
      howToEvaluate: '3-4 हफ्तों में डंठल गहरे रंग के होकर हाथ से मसलने पर टूटने लगते हैं और सीड ड्रिल में नहीं फंसते।',
      cropRegionCaution: 'पंजाब, हरियाणा व उत्तर प्रदेश में धान के बाद हैप्पी सीडर से सीधी बुवाई से पराली मल्च का काम करती है।',
    },
    mr: {
      title: 'शेतातील काडीकचरा व पिकाचे अवशेष पुनर्वापर (न जाळता व्यवस्थापन)',
      whatItIs:
        'कापसाच्या पऱ्हाट्या, भाताचा पेंढा व सोयाबीनचे अवशेष न जाळता त्यांचे तुकडे करून सूक्ष्मजीव विघटकाच्या (Decomposer) मदतीने खतात रूपांतर करणे.',
      materialsRequired: [
        'पऱ्हाट्या, पाचट, पेंढा किंवा तणाचे अवशेष',
        'ICAR/KVK वेस्ट डीकंपोजर + २ किलो गूळ आणि २०० लिटर पाण्याची टाकी',
        'श्रेडर / रोटाव्हेटर / कुट्टी यंत्र (अवजार बँकेतून भाड्याने उपलब्ध)',
      ],
      approxCostInr: 'INR ४०० - १,२०० प्रति एकर (जिवाणू कल्चर व कुट्टी खर्च)',
      steps: [
        'शेतात पालापाचोळा कधीही जाळू नका; आगीमुळे जमिनीच्या वरच्या थरातील उपयुक्त जिवाणू मरतात.',
        'कटर किंवा श्रेडरने अवशेषांचे ५-१० सेमी लहान तुकडे करा.',
        '२०० लिटर पाण्यात २ किलो गूळ व डीकंपोजर मिसळून ५ दिवस सावलीत वाढवा.',
        'हे द्रावण ओलसर जमिनीवरील तुकड्यांवर फवारून हलक्या मातीत मिसळा किंवा सरीमध्ये दाबा.',
        'पुढील पेरणीपूर्वी २०-२५ दिवस कुजण्याची प्रक्रिया पूर्ण होऊ द्या.',
      ],
      usefulCrops: 'कापूस पऱ्हाट्या, ऊस पाचट, सोयाबीन व भात पेंढा व्यवस्थापन.',
      expectedBenefits: 'पिकातील पालाश व सेंद्रिय कर्ब जमिनीत परत मिळतो आणि पुढील पिकात तणही कमी उगवते.',
      limitationsAndPrecautions: 'कापूस व तुरीच्या कठीण फांद्या कुट्टी न केल्यास लवकर कुजत नाहीत. ओलावा नसताना अवशेष गाडून लगेच पेरणी करू नका.',
      howToEvaluate: '३-४ आठवड्यांत अवशेष काळपट होऊन सहज भुसभुशीत होतात आणि मशागत हलकी होते.',
      cropRegionCaution: 'पाणथळ काळ्या जमिनीत पाचट आच्छादन करताना उंदरांचा प्रादुर्भाव होऊ नये म्हणून बांध स्वच्छ ठेवा.',
    },
  },
  {
    id: 'mulching',
    validationBasis: 'scientifically_validated',
    sourceCitation: 'ICAR-Central Research Institute for Dryland Agriculture (CRIDA), Hyderabad',
    en: {
      title: 'Organic Straw & Live Mulching (Moisture & Weed Shield)',
      whatItIs:
        'Covering exposed soil around crop roots with dry crop straw, dried weeds (before seed-set), sugarcane trash, or low-growing cover crops.',
      materialsRequired: [
        'Seed-free dry straw / sugarcane trash / paddy husk / chopped soybean stover (1.5–2 tonnes/acre)',
        'Optional: Low live-mulch seeds like cowpea or green gram between wide orchard rows',
      ],
      approxCostInr: 'INR 500 - 1,400 per acre (primarily spreading labour using farm residue)',
      steps: [
        'Remove existing perennial weeds first and ensure root-zone soil has good initial moisture.',
        'Spread a uniform 5–7 cm blanket of dry straw between plant rows, leaving 5 cm clearance right around tender stems to prevent collar rot.',
        'Place heavier stalks or clods lightly on top if winds are strong.',
        'Top up thin patches mid-season as lower straw decomposes into soil humus.',
      ],
      usefulCrops: 'Vegetables (Tomato, Chilli, Brinjal, Okra), Turmeric, Ginger, Banana, Pomegranate, Cotton.',
      expectedBenefits: 'Reduces soil water evaporation, cools root temperature in hot summers, suppresses annual weeds, and prevents rain-splash fungal spores.',
      limitationsAndPrecautions: 'Never use weeds carrying ripe seeds as mulch. Avoid heavy wet mulch touching stems tightly in monsoon months—may attract slugs or collar rot.',
      howToEvaluate: 'Check soil moisture by hand under mulch vs bare soil 5 days after irrigation; mulch plots remain noticeably cooler, softer, and cleaner of weeds.',
      cropRegionCaution: 'In rainfed Vidarbha/Marathwada cotton and dryland orchards, dry straw mulch cuts irrigation intervals significantly better than bare cultivation.',
    },
    hi: {
      title: 'जैविक पलवार / मल्चिंग (नमी संरक्षण और खरपतवार नियंत्रण)',
      whatItIs:
        'पौधों की कतारों के बीच खाली मिट्टी को सूखे भूसे, गन्ने की पत्ती या बिना बीज वाले खरपतवार से ढकने की सरल तकनीक।',
      materialsRequired: [
        'बिना बीज वाला सूखा भूसा, गन्ने की सूखी पत्ती या सोयाबीन भूसा (1.5-2 टन प्रति एकड़)',
        'सजीव मल्च के लिए लोबिया या मूंग के बीज (फलोद्यान कतारों के बीच)',
      ],
      approxCostInr: 'INR 500 - 1,400 प्रति एकड़ (खेत के अवशेष बिछाने की मजदूरी)',
      steps: [
        'खेत में पहले एक निराई करके हल्की सिंचाई कर लें।',
        'पौधों के तने से 5 सेमी जगह छोड़कर कतारों के बीच 5-7 सेमी मोटी सूखी पलवार बिछाएं।',
        'तेज हवा वाले क्षेत्रों में ऊपर से हल्की मिट्टी या सूखे डंठल रख दें।',
        'नीचे की परत सड़ने पर मौसम के बीच में थोड़ी और पलवार डालें।',
      ],
      usefulCrops: 'सब्जियां (टमाटर, मिर्च, बैंगन), हल्दी, अदरक, केला, अनार, संतरा और कपास।',
      expectedBenefits: 'धूप से पानी का वाष्पीकरण कम होता है, मिट्टी ठंडी रहती है, खरपतवार रुकते हैं और मिट्टी का कटाव बंद होता है।',
      limitationsAndPrecautions: 'पके बीज वाले खरपतवार का उपयोग न करें। मानसून में तने से सटाकर गीली मोटी परत न लगाएं वरना तना सड़न हो सकती है।',
      howToEvaluate: 'सिंचाई के 5 दिन बाद पलवार हटाकर मिट्टी छूने पर वह ठंडी, नम और भुरभुरी महसूस होती है तथा खरपतवार बहुत कम निकलते हैं।',
      cropRegionCaution: 'कम वर्षा वाले क्षेत्रों (मराठवाड़ा, बुंदेलखंड, सौराष्ट्र) में सूखी पलवार सूखे के दिनों में फसल को बचाने में अत्यंत सहायक है।',
    },
    mr: {
      title: 'सेंद्रिय आच्छादन / मल्चिंग (ओलावा व तण नियंत्रण)',
      whatItIs:
        'पिकांच्या ओळींमधील उघडी जमीन वाळलेल्या गवताने, उसाच्या पाचटाने किंवा सोयाबीनच्या भुसाने झाकून मातीतील ओलावा टिकवण्याची सोपी पद्धत.',
      materialsRequired: [
        'बिया नसलेला वाळलेला पेंढा, उसाचे पाचट किंवा सोयाबीनचा भुसा (१.५-२ टन प्रति एकर)',
        'फळबागेत आंतरमशागतीऐवजी चवळी किंवा मुगाचे जिवंत आच्छादन',
      ],
      approxCostInr: 'INR ५०० - १,४०० प्रति एकर (घरच्या अवशेषांचे आच्छादन मजुरी)',
      steps: [
        'रोपांभोवतीचे जुने तण काढून जमिनीत थोडा ओलावा असताना आच्छादन करा.',
        'रोपांच्या खोडापासून ५ सेमी अंतर सोडून ओळींमध्ये ५-७ सेमी जाड पेंढ्याचा थर द्या.',
        'वाऱ्यामुळे उडू नये म्हणून वरून हलक्या काड्या किंवा मातीचे ढेकूळ ठेवा.',
        'खालचा थर कुजल्यास मधल्या काळात थोडे नवीन आच्छादन टाका.',
      ],
      usefulCrops: 'टोमॅटो, मिरची, वांगी, हळद, आले, केळी, डाळिंब, संत्रा व कापूस.',
      expectedBenefits: 'जमिनीतून होणारे बाष्पीभवन घटते, उन्हात मुळे थंड राहतात, तण कमी उगवते आणि पावसाच्या थेंबांनी मातीची धूप होत नाही.',
      limitationsAndPrecautions: 'फुले किंवा बिया आलेले तण आच्छादनासाठी वापरू नका. पावसाळ्यात थेट खोडाला चिकटून ओले पाचट ठेवल्यास खोडकूज होऊ शकते.',
      howToEvaluate: 'पाणी दिल्यानंतर ५ दिवसांनी आच्छादनाखाली हात घालून पाहिल्यास माती थंड, मऊ व ओलसर राहते आणि तण कमी दिसते.',
      cropRegionCaution: 'कोरडवाहू विदर्भ-मराठवाड्यात बागा व हळद-मिरची पिकांत पाचटाचे आच्छादन पाण्याची बचत करते.',
    },
  },
  {
    id: 'green-manure',
    validationBasis: 'scientifically_validated',
    sourceCitation: 'ICAR Soil Health Card & Green Manuring Package of Practices',
    en: {
      title: 'Green Manuring (Dhaincha / Sunhemp In-Situ Incorporation)',
      whatItIs:
        'Growing fast-growing leguminous crops such as Dhaincha (Sesbania aculeata) or Sunhemp (Crotalaria juncea) for 40–45 days and ploughing them into moist soil before flowering.',
      materialsRequired: [
        'Dhaincha or Sunhemp seed (12–15 kg/acre)',
        'Rhizobium culture packet (optional seed coat)',
        'Rotavator or mould-board plough for incorporation at 45 days',
      ],
      approxCostInr: 'INR 1,200 - 2,200 per acre (seed + shallow incorporation)',
      steps: [
        'Sow Dhaincha or Sunhemp densely after pre-monsoon showers or summer irrigation.',
        'Grow for 40–45 days until tender succulent stage (strictly BEFORE seed pods form).',
        'Slash/chop standing biomass and turn it into top 15 cm moist soil using a rotavator or harrow.',
        'Allow 10–14 days for tender leaves to rot before transplanting paddy or sowing the main crop.',
      ],
      usefulCrops: 'Paddy (Rice), Sugarcane, Cotton, Wheat, Maize, Salt-affected/alkaline soils.',
      expectedBenefits: 'Adds fresh organic nitrogen and fast-decomposing biomass; Dhaincha also helps reclaim mild soil alkalinity/sodicity.',
      limitationsAndPrecautions: 'Do not delay ploughing past flowering—woody stems tie up nitrogen and take longer to rot. Requires pre-sowing moisture or early rain.',
      howToEvaluate: 'Observe healthy root nodulation (pink nodules inside roots at day 30) and darker, softer tilth in the following main crop.',
      cropRegionCaution: 'In dryland areas without summer irrigation, practice inter-row green leaf manuring (Gliricidia lopping) instead of sacrificing main Kharif rain.',
    },
    hi: {
      title: 'हरी खाद (ढैंचा और सनई से मिट्टी सुधार)',
      whatItIs:
        'ढैंचा या सनई जैसी दलहनी फसलों को 40-45 दिन तक उगाकर फूल आने से ठीक पहले नमी वाली मिट्टी में पलटकर सड़ाना।',
      materialsRequired: [
        'ढैंचा या सनई के बीज (12-15 किग्रा प्रति एकड़)',
        'राइजोबियम बीजोपचार कल्चर',
        'पलटाई के लिए रोटावेटर या कल्टीवेटर',
      ],
      approxCostInr: 'INR 1,200 - 2,200 प्रति एकड़ (बीज व जुताई खर्च)',
      steps: [
        'मानसून पूर्व बारिश या हल्की सिंचाई के बाद ढैंचा या सनई की घनी बुवाई करें।',
        '40-45 दिन की कोमल अवस्था (फली बनने से पहले) तक बढ़ने दें।',
        'रोटावेटर या हैरो से पौधों को काटकर 15 सेमी गहरी नम मिट्टी में दबा दें।',
        'धान की रोपाई या मुख्य फसल की बुवाई से पहले 10-14 दिन सड़ने का समय दें।',
      ],
      usefulCrops: 'धान, गन्ना, कपास, गेहूं, मक्का और क्षारीय/ऊसर सुधारी भूमि।',
      expectedBenefits: 'प्राकृतिक रूप से नाइट्रोजन और जैविक कार्बन जुड़ता है तथा मिट्टी की कठोर परत नरम पड़ती है।',
      limitationsAndPrecautions: 'फसल पकने या सख्त होने पर पलटाई न करें। मिट्टी में नमी न हो तो सड़न धीमी रहती है।',
      howToEvaluate: '30 दिन पर जड़ों को तोड़कर देखें—अंदर गुलाबी गांठें दिखना नाइट्रोजन स्थिरीकरण का प्रमाण है।',
      cropRegionCaution: 'शुष्क या बिना सिंचाई वाले क्षेत्रों में खरीफ मुख्य फसल के समय की बजाय मेड़ों पर ग्लीरीसीडिया की पत्तियां उपयोग करें।',
    },
    mr: {
      title: 'हिरवळीचे खत (धैंचा व ताग जमिनीत गाडणे)',
      whatItIs:
        'धैंचा किंवा ताग (बोरू) ही द्विदल पिके ४०-४५ दिवस वाढवून फुलोऱ्यापूर्वीच ओलसर मातीत गाडून कुजवण्याची अत्यंत उपयुक्त पद्धत.',
      materialsRequired: [
        'धैंचा किंवा तागाचे बियाणे (१२-१५ किलो प्रति एकर)',
        'रायझोबियम जिवाणू बीजप्रक्रिया',
        'जमिनीत गाडण्यासाठी रोटाव्हेटर किंवा नांगर',
      ],
      approxCostInr: 'INR १,२०० - २,२०० प्रति एकर (बियाणे व गाडणी खर्च)',
      steps: [
        'पावसाळ्यापूर्वीच्या सरीवर किंवा हलक्या पाण्यावर ताग किंवा धैंचाची दाट पेरणी करा.',
        '४०-४५ दिवसांत कोवळ्या अवस्थेत (शेंगा धरण्यापूर्वी) पीक जमिनीत गाडा.',
        'मातीत पुरेसा ओलावा ठेवून १०-१४ दिवस हिरवा पाला कुजू द्या.',
        'त्यानंतर मुख्य पिकाची लागवड किंवा भाताची लावणी करा.',
      ],
      usefulCrops: 'भात, ऊस, कापूस, गहू आणि क्षारयुक्त / चोपण जमीन सुधारण्यासाठी सर्वोत्तम.',
      expectedBenefits: 'जमिनीत सेंद्रिय नत्र वाढतो, निचरा सुधारतो आणि चोपण जमिनीचा सामू (pH) सुधारण्यास मदत होते.',
      limitationsAndPrecautions: 'पीक जास्त जुने व लाकडी झाल्यावर गाडू नका; कुजायला जास्त वेळ लागतो. पुरेशा ओलाव्यातच गाडावे.',
      howToEvaluate: '३० दिवसांनी मुळांवर गुलाबी गाठी दिसतात आणि पुढील पिकात पाने जास्त हिरवीगार व निरोगी राहतात.',
      cropRegionCaution: 'कोरडवाहू भागात मुख्य हंगाम वाया जाऊ नये म्हणून बांधावरील गिरिपुष्प (Gliricidia) पाला वापरणे सोयीचे ठरते.',
    },
  },
  {
    id: 'crop-rotation',
    validationBasis: 'scientifically_validated',
    sourceCitation: 'ICAR-Indian Institute of Farming Systems Research (IIFSR), Modipuram',
    en: {
      title: 'Scientific Crop Rotation (Breaking Pest & Soil Fatigue Cycles)',
      whatItIs:
        'Sequencing crops from different botanical families across seasons on the same plot (for example, deep-rooted pulses after shallow cereals or cotton).',
      materialsRequired: [
        'Seasonal crop plan pairing Cereals/Cotton/Oilseeds with Legumes (Tur, Gram, Moong, Urad)',
        'Field notebook to track what was grown in each plot over the past 3 seasons',
      ],
      approxCostInr: 'INR 0 additional infrastructure cost (seasonal seed selection adjustment)',
      steps: [
        'Avoid planting the same crop family continuously (e.g., cotton-after-cotton or tomato-after-brinjal/chilli).',
        'Alternate shallow fibrous roots (rice, wheat, maize) with deep tap-rooted legumes (pigeonpea, chickpea, mungbean).',
        'Rotate heavy nutrient feeders (cotton, sugarcane, vegetables) with nitrogen-fixing pulses or oilseeds.',
        'Wait 2–3 seasons before returning Solanaceous crops (tomato, potato, brinjal, chilli) if bacterial wilt or nematodes occurred.',
      ],
      usefulCrops: 'Cotton-Chickpea/Mung, Soybean-Wheat/Gram, Paddy-Pulses, Vegetable rotations with Marigold/Maize.',
      expectedBenefits: 'Naturally breaks soil-borne wilt, nematode, and pink bollworm build-up while mining nutrients from different soil depths.',
      limitationsAndPrecautions: 'Requires planning market linkage and water schedule for the alternate crop before sowing.',
      howToEvaluate: 'Track reduction in wilt patches, Striga/root-knot weeds, and lower seasonal seed/pest expenditure over 2–3 cropping cycles.',
      cropRegionCaution: 'In rainfed monocropped cotton belts, rotating or strip-rotating with short-duration green gram/black gram before rabi chickpea protects residual moisture.',
    },
    hi: {
      title: 'वैज्ञानिक फसल चक्र (रोग-कीट और मिट्टी थकान तोड़ने की विधि)',
      whatItIs:
        'एक ही खेत में लगातार एक ही फसल या एक ही कुल की फसलें उगाने के बजाय मौसम दर मौसम अलग-अलग जड़ गहराई और कुल की फसलें बदलकर बोना।',
      materialsRequired: [
        'अनाज/कपास के साथ दलहनी फसलों (मूंग, उड़द, चना, अरहर) की मौसमी योजना',
        'पिछले 3 मौसमों का खेतवार फसल रिकॉर्ड रजिस्टर',
      ],
      approxCostInr: 'INR 0 अतिरिक्त ढांचागत खर्च (केवल बीज चयन में बदलाव)',
      steps: [
        'एक ही कुल की फसल लगातार न लगाएं (जैसे कपास के बाद कपास या टमाटर के बाद बैंगन/मिर्च)।',
        'उथली जड़ वाले अनाज (धान, गेहूं, मक्का) के बाद गहरी जड़ वाली दलहन (अरहर, चना, मूंग) लगाएं।',
        'भारी पोषक लेने वाली फसलों के बाद नाइट्रोजन स्थिर करने वाली दलहनी फसल शामिल करें।',
        'यदि खेत में उकठा (विल्ट) या सूत्रकृमि रोग आया हो तो कम से कम 2-3 मौसम वह फसल न दोहराएं।',
      ],
      usefulCrops: 'कपास-चना, सोयाबीन-गेहूं/चना, धान-मसूर/मूंग, सब्जियों के साथ गेंदा या मक्का चक्र।',
      expectedBenefits: 'जमीन जनित रोग, नेमाटोड और विशिष्ट कीटों का जीवन चक्र टूटता है तथा मिट्टी की विभिन्न परतों से पोषक उपयोग होता है।',
      limitationsAndPrecautions: 'वैकल्पिक फसल बोने से पहले स्थानीय मंडी मांग और सिंचाई उपलब्धता की जांच जरूरी है।',
      howToEvaluate: '2-3 फसलों में उकठा रोग वाले धब्बों में कमी और कीट नियंत्रण खर्च में गिरावट स्पष्ट दिखती है।',
      cropRegionCaution: 'सिंचित सब्जी पट्टियों में टमाटर-मिर्च के बीच मक्का या गेंदा फसल चक्र अपनाने से जड़-गांठ रोग कम होता है।',
    },
    mr: {
      title: 'शास्त्रीय पीक फेरपालट (रोग-कीड साखळी तोडणे)',
      whatItIs:
        'एकाच शेतात सतत तेच पीक किंवा एकाच कुळातील पिके न घेता हंगामानुसार खोल मुळांची कडधान्ये व उथळ मुळांची तृणधान्ये आलटून-पालटून घेणे.',
      materialsRequired: [
        'तृणधान्य/कापूस व कडधान्ये (तूर, हरभरा, मूग, उडीद) यांचे हंगामी नियोजन',
        'मागील ३ हंगामांची प्लॉटनिहाय नोंद',
      ],
      approxCostInr: 'INR ० अतिरिक्त खर्च (फक्त योग्य बियाणे नियोजन)',
      steps: [
        'एकाच कुळातील पिके सलग टाळा (उदा. कापसानंतर कापूस किंवा टोमॅटोनंतर वांगी/मिरची).',
        'उथळ मुळांच्या पिकांनंतर (ज्वारी, गहू, भात) खोल मुळांची कडधान्ये (तूर, हरभरा) घ्या.',
        'जमिनीतून मर रोग किंवा सूत्रकृमींचा त्रास असल्यास किमान २-३ हंगाम ते पीक बदलून इतर पीक घ्या.',
      ],
      usefulCrops: 'कापूस-हरभरा, सोयाबीन-गहू/हरभरा, भात-कडधान्य, भाजीपाल्यात झेंडू किंवा मका फेरपालट.',
      expectedBenefits: 'मातीतून पसरणारे मर रोग, बोंडअळी व तणांची साखळी नैसर्गिकरीत्या तुटते आणि जमिनीचा कस टिकतो.',
      limitationsAndPrecautions: 'बदललेल्या पिकासाठी स्थानिक बाजारपेठ व पावसाची उपलब्धता आधी तपासावी.',
      howToEvaluate: '२-३ हंगामांत शेतातील मर रोग व किडींचा प्रादुर्भाव कमी झाल्याचे स्पष्टपणे जाणवते.',
      cropRegionCaution: 'सलग सोयाबीन किंवा सलग कापूस पट्ट्यात कडधान्य फेरपालट विशेष फायदेशीर ठरते.',
    },
  },
  {
    id: 'intercropping',
    validationBasis: 'scientifically_validated',
    sourceCitation: 'ICAR-CRIDA & State Agricultural University Intercropping Advisories',
    en: {
      title: 'Multi-Tier Intercropping & Border Trap Crops',
      whatItIs:
        'Growing two or more complementary crops together in fixed row ratios (e.g., Soybean + Tur 4:2 or Cotton + Black Gram 1:1) to cover soil, share risk, and attract pest predators.',
      materialsRequired: [
        'Certified seeds of main crop + complementary intercrop (short-duration legume or border marigold/maize)',
        'Seed drill or marker set to recommended row spacing',
      ],
      approxCostInr: 'INR 600 - 1,300 per acre extra seed cost (often offsets risk of single-crop failure)',
      steps: [
        'Select pairings with different heights, maturity times, and root zones (e.g., 4 rows Soybean + 2 rows Pigeonpea; or Cotton + Green Gram).',
        'Plant tall border rows of Maize or Sorghum (2 rows around perimeter) to slow aphids/whiteflies and shelter ladybird beetles.',
        'Optionally add Marigold trap rows along vegetable plots to divert fruit borer egg-laying.',
        'Harvest early intercrop cleanly without trampling the slower main crop.',
      ],
      usefulCrops: 'Soybean + Tur (4:2), Cotton + Moong/Urad, Sugarcane + Onion/Gram, Chilli/Tomato + Marigold border.',
      expectedBenefits: 'Reduces pest spread vs solid monoculture, covers soil against weeds, and provides risk insurance if erratic monsoon affects one crop.',
      limitationsAndPrecautions: 'Mechanical weeding or boom spraying requires planning row widths cleanly; mismatched canopy heights can shade dwarf crops.',
      howToEvaluate: 'Track Land Equivalent Ratio (combined harvest from 1 acre vs sole plots), lower weeding passes, and presence of beneficial insects.',
      cropRegionCaution: 'In Central India rainfed black soils, Soybean/Cotton + Pigeonpea (4:2 or 6:2) is time-tested against mid-season dry spells.',
    },
    hi: {
      title: 'अंतर्वर्ती खेती (मिश्र कतार खेती और ट्रैप फसलें)',
      whatItIs:
        'एक ही खेत में निश्चित कतार अनुपात में दो अलग-अलग अवधि व जड़ गहराई की फसलें साथ उगाना (जैसे सोयाबीन + अरहर 4:2 या कपास + मूंग 1:1)।',
      materialsRequired: [
        'मुख्य फसल व सहयोगी अंतर्वर्ती फसल (मूंग, उड़द, अरहर या मेड़ पर मक्का/गेंदा) के बीज',
        'कतार दूरी के अनुसार सीड ड्रिल या बुवाई उपकरण',
      ],
      approxCostInr: 'INR 600 - 1,300 प्रति एकड़ अतिरिक्त बीज लागत',
      steps: [
        'अलग ऊंचाई व पकने की अवधि वाली जोड़ियां चुनें (जैसे 4 कतार सोयाबीन + 2 कतार अरहर)।',
        'खेत के चारों ओर 2 कतार मक्का या ज्वार बोएं ताकि रस चूसक कीट रुकें और मित्र कीट बढ़ें।',
        'टमाटर-मिर्च में हर 16 कतार के बाद 1 कतार गेंदे की ट्रैप फसल लगाएं।',
        'जल्दी पकने वाली अंतर्वर्ती फसल की कटाई सावधानी से करें।',
      ],
      usefulCrops: 'सोयाबीन + अरहर (4:2), कपास + मूंग/उड़द, गन्ना + प्याज/चना, सब्जी + गेंदा।',
      expectedBenefits: 'मॉनसून अनियमित होने पर भी दूसरी फसल से सुरक्षा मिलती है, खरपतवार दबता है और कीटों का प्रकोप कम रहता है।',
      limitationsAndPrecautions: 'अंतर-जुताई और कटाई की सुविधा के लिए कतार की चौड़ाई पहले से तय रखें। अधिक छाया करने वाली फसल छोटे पौधों को दबा सकती है।',
      howToEvaluate: 'दोनों फसलों से कुल उपज, कम निराई आवश्यकता और खेत में लेडीबर्ड बीटल जैसे मित्र कीटों की संख्या देखें।',
      cropRegionCaution: 'मध्य भारत की बारानी काली मिट्टी में सोयाबीन/कपास के साथ अरहर (4:2) सूखे के जोखिम को कम करती है।',
    },
    mr: {
      title: 'आंतरपीक पद्धत आणि सापळा पिके (बॉर्डर क्रॉप)',
      whatItIs:
        'एकाच शेतात ठराविक ओळींच्या प्रमाणात दोन पूरक पिके एकत्र घेणे (उदा. सोयाबीन + तूर ४:२ किंवा कापूस + मूग/उडीद) जेणेकरून माती झाकली जाते आणि धोका विभागला जातो.',
      materialsRequired: [
        'मुख्य पीक व पूरक आंतरपिकाचे बियाणे (तूर, मूग, उडीद, किंवा कडेने मका/झेंडू)',
        'योग्य अंतरावर पेरणीसाठी तिफण किंवा टोकण पद्धत',
      ],
      approxCostInr: 'INR ६०० - १,३०० प्रति एकर अतिरिक्त बियाणे खर्च',
      steps: [
        'वेगवेगळ्या कालावधीची पिके निवडा (उदा. ४ ओळी सोयाबीन + २ ओळी तूर; किंवा कापसाच्या दोन ओळींत १ ओळ मूग).',
        'शेताच्या कडेने मका किंवा ज्वारीच्या २ ओळी सापळा पीक म्हणून लावा ज्यामुळे पांढरी माशी व मावा अडकतात.',
        'टोमॅटो/मिरची पिकात दर १६ ओळींनंतर झेंडूची १ ओळ लावा.',
        'लवकर येणारे आंतरपीक मुख्य पिकाला इजा न होता काढून घ्या.',
      ],
      usefulCrops: 'सोयाबीन + तूर (४:२), कापूस + मूग/उडीद, ऊस + कांदा/हरभरा, भाजीपाला + झेंडू.',
      expectedBenefits: 'पावसात खंड पडल्यास दुसऱ्या पिकाचा आधार मिळतो, तण कमी वाढते आणि मित्र किडींची संख्या टिकते.',
      limitationsAndPrecautions: 'कोळपणी किंवा फवारणीसाठी ओळींमधील अंतर सोयीचे ठेवावे; मोठ्या पिकाची सावली लहान पिकावर पडू देऊ नका.',
      howToEvaluate: 'एकूण एकरी उत्पादन स्थिर राहणे, तणखर्च घटणे आणि शेतात मित्र कीटक वाढणे तपासा.',
      cropRegionCaution: 'विदर्भ-मराठवाड्यातील कोरडवाहू जमिनीत सोयाबीन + तूर किंवा कापूस + उडीद पद्धत अत्यंत यशस्वी आहे.',
    },
  },
  {
    id: 'natural-pest-management',
    validationBasis: 'scientifically_validated',
    sourceCitation: 'ICAR-National Centre for Integrated Pest Management (NCIPM), New Delhi',
    en: {
      title: 'Natural & Biological Pest Management (Traps, Perches & Bio-Controls)',
      whatItIs:
        'Combining physical monitoring traps, insectivorous bird perches, beneficial predator conservation, and ICAR-verified microbial agents (Trichoderma, Beauveria, Trichogramma) instead of calendar chemical sprays.',
      materialsRequired: [
        'Yellow/Blue sticky traps (6–8/acre) + crop-specific Pheromone traps (4–5/acre)',
        '10–12 T-shaped bamboo bird perches per acre',
        'Optional KVK-sourced Trichogramma cards or Beauveria/Metarhizium biopesticides',
      ],
      approxCostInr: 'INR 400 - 1,100 per acre per season',
      steps: [
        'Install 10–12 T-shaped wooden bird perches per acre immediately after sowing so drongos and mynas eat caterpillars naturally.',
        'Place 4–5 pheromone traps/acre (for Helicoverpa/Spodoptera/Pink Bollworm) and 6–8 sticky cards/acre for sucking pests.',
        'Inspect traps twice a week at sunrise; hand-pick early egg masses or curled leaves.',
        'Release Trichogramma egg cards or apply KVK-verified biopesticides (e.g., Beauveria bassiana) in cool evening hours when threshold is seen.',
      ],
      usefulCrops: 'Cotton, Pigeonpea, Chickpea, Soybean, Tomato, Okra, Paddy.',
      expectedBenefits: 'Prevents early pest outbreaks, avoids pesticide-induced secondary pest resurgence, and protects bees.',
      limitationsAndPrecautions: 'Biological sprays act slower than synthetic poisons and fail if expired or stored in direct sunlight; inspect batch expiry dates cleanly.',
      howToEvaluate: 'Count moths/whiteflies trapped weekly, watch bird activity on perches, and verify reduced leaf/pod damage on 20 random plants.',
      cropRegionCaution: 'Do not spray chemical fungicides immediately after applying Trichoderma/Beauveria—keep at least a 7–10 day separation.',
    },
    hi: {
      title: 'प्राकृतिक एवं जैविक कीट प्रबंधन (फेरोमोन ट्रैप, चिपचिपे कार्ड व मित्र कीट)',
      whatItIs:
        'अंधाधुंध रासायनिक छिड़काव के बजाय पक्षियों के बैठने के लिए टी-खूंटी, फेरोमोन/चिपचिपे ट्रैप और KVK प्रमाणित जैविक एजेंट (ट्राइकोडर्मा, ब्यूवेरिया, ट्राइकोग्रामा) से कीट नियंत्रण।',
      materialsRequired: [
        'पीले/नीले चिपचिपे ट्रैप (6-8/एकड़) व फसल अनुसार फेरोमोन ट्रैप (4-5/एकड़)',
        'बांस की 10-12 टी-आकार की पक्षी बैठने की खूंटियां (बर्ड पर्च) प्रति एकड़',
        'KVK प्रमाणित ट्राइकोग्रामा कार्ड या ब्यूवेरिया बेसियाना',
      ],
      approxCostInr: 'INR 400 - 1,100 प्रति एकड़ प्रति मौसम',
      steps: [
        'बुवाई के तुरंत बाद प्रति एकड़ 10-12 टी-आकार की बांस की खूंटियां गाड़ें ताकि पक्षी इल्लियां खा सकें।',
        'इल्ली निगरानी के लिए 4-5 फेरोमोन ट्रैप और रस चूसक कीटों के लिए 6-8 पीले चिपचिपे ट्रैप लगाएं।',
        'सप्ताह में दो बार ट्रैप जांचें और शुरुआती अंडे या मुड़ी पत्तियां हाथ से नष्ट करें।',
        'शाम के ठंडे समय में KVK की सलाह अनुसार जैविक नियंत्रक (जैसे ब्यूवेरिया) का उपयोग करें।',
      ],
      usefulCrops: 'कपास, अरहर, चना, सोयाबीन, टमाटर, भिंडी और धान।',
      expectedBenefits: 'मधुमक्खियां व मकड़ियां सुरक्षित रहती हैं, शुरुआती कीट दबाव रुकता है और छिड़काव खर्च कम होता है।',
      limitationsAndPrecautions: 'जैविक उत्पादों की एक्सपायरी डेट जांचें और उन्हें धूप में न रखें। भारी प्रकोप में तुरंत KVK संपर्क करें।',
      howToEvaluate: 'ट्रैप में पकड़े जाने वाले पतंगों की गिनती रखें और 20 पौधों पर नए पत्तों/फलियों के नुकसान की तुलना करें।',
      cropRegionCaution: 'ट्राइकोडर्मा या ब्यूवेरिया डालने के तुरंत बाद रासायनिक फफूंदनाशी न डालें—कम से कम 7-10 दिन का अंतर रखें।',
    },
    mr: {
      title: 'नैसर्गिक व जैविक कीड व्यवस्थापन (सापळे, पक्षी थांबे व मित्र कीटक)',
      whatItIs:
        'वेळापत्रकानुसार रासायनिक फवारण्या न करता पक्षी थांबे, कामगंध (फेरोमोन) सापळे, पिवळे-निळे चिकट सापळे आणि KVK प्रमाणित जैविक घटकांचा वापर करून कीड नियंत्रण.',
      materialsRequired: [
        'पिवळे/निळे चिकट सापळे (६-८ प्रति एकर) व कामगंध सापळे (४-५ प्रति एकर)',
        'बांबूचे १०-१२ टी-आकाराचे पक्षी थांबे प्रति एकर',
        'KVK कडील ट्रायकोग्रामा कार्ड किंवा बिव्हेरिया बॅसियाना',
      ],
      approxCostInr: 'INR ४०० - १,१०० प्रति एकर प्रति हंगाम',
      steps: [
        'पेरणी होताच शेतात एकरी १०-१२ टी-आकाराचे पक्षी थांबे लावा जेणेकरून पक्षी अळ्या वेचून खातील.',
        'बोंडअळी/घाटेअळीसाठी ४-५ कामगंध सापळे आणि मावा-तुडतुड्यासाठी ६-८ पिवळे चिकट सापळे लावा.',
        'आठवड्यातून दोनदा सापळे तपासा आणि कीडींची अंडी किंवा रोगट पाने हाताने काढून नष्ट करा.',
        'संध्याकाळी थंड वेळी तज्ज्ञांच्या सल्ल्याने जैविक फवारणी करा.',
      ],
      usefulCrops: 'कापूस, तूर, हरभरा, सोयाबीन, टोमॅटो, भेंडी आणि भात.',
      expectedBenefits: 'मधमाश्या व लेडीबर्ड बीटलसारखे मित्र कीटक वाचतात आणि फवारणीवरील अनावश्यक खर्च कमी होतो.',
      limitationsAndPrecautions: 'जैविक औषधांची मुदत (Expiry date) तपासा आणि ती उन्हात ठेवू नका. मोठ्या प्रादुर्भावात तातडीने KVK सल्ला घ्या.',
      howToEvaluate: 'सापळ्यांत अडकलेल्या पतंगांची संख्या आणि २० झाडांवरील नवीन पानांची स्थिती दर आठवड्याला तपासा.',
      cropRegionCaution: 'जैविक बुरशीनाशक वापरल्यानंतर किमान ७-१० दिवस रासायनिक बुरशीनाशक फवारू नका.',
    },
  },
  {
    id: 'neem-based-pest-practices',
    validationBasis: 'scientifically_validated',
    sourceCitation: 'CIBRC & ICAR-NCIPM Guidelines on Azadirachtin / NSKE 5% Preparation',
    en: {
      title: 'Neem-Based Pest Management (NSKE 5% & Neem Cake)',
      whatItIs:
        'Preparing fresh Neem Seed Kernel Extract (NSKE) as an anti-feedant and egg-laying deterrent spray, alongside incorporating neem cake into root soil against soil pests.',
      materialsRequired: [
        '5 kg clean, shade-dried, fungus-free neem seed kernels (for 100L spray) OR KVK-verified Azadirachtin',
        'Clean cotton cloth pouch + 10L soaking bucket + 100g mild soap/detergent flakes',
        'De-oiled neem cake (optional for basal soil incorporation)',
      ],
      approxCostInr: 'INR 350 - 700 per acre (on-farm kernel extraction)',
      steps: [
        'Grind or pound 5 kg clean dried neem seed kernels gently into coarse powder (discard mouldy black seeds).',
        'Tie powder in a muslin cloth pouch and soak overnight in 10 litres of clean water.',
        'Squeeze the pouch repeatedly until the water turns milky white, then strain carefully through a fine sieve so sprayer nozzles stay clear.',
        'Dilute the milky extract to 100 litres with water, dissolve 100g mild soap as sticker/emulsifier, and spray late evening.',
      ],
      usefulCrops: 'Cotton, Soybean, Vegetables, Pulses, Paddy, Horticulture.',
      expectedBenefits: 'Disrupts feeding and moulting of young larvae, aphids, jassids, and whiteflies without harming honeybees or soil fauna.',
      limitationsAndPrecautions: 'Fresh NSKE loses potency under harsh midday sun—always spray after 4 PM and use within 24 hours of preparation. Never use mouldy aflatoxin-tainted kernels.',
      howToEvaluate: 'Young caterpillars stop chewing new leaves within 48 hours and sucking pest colonies decline on leaf undersides over 4–5 days.',
      cropRegionCaution: 'Note that NSKE acts as a preventive anti-feedant; verify pest threshold with KVK if bollworms or severe borers are already full-grown.',
    },
    hi: {
      title: 'नीम आधारित कीट नियंत्रण (5% नीम निंबोली अर्क व नीम खली)',
      whatItIs:
        'नीम के बीजों की गिरी से ताजा 5% अर्क (NSKE) तैयार कर रस चूसने वाले कीटों व छोटी इल्लियों को भोजन करने और अंडे देने से रोकना, तथा मिट्टी में नीम खली का उपयोग।',
      materialsRequired: [
        '5 किग्रा साफ, छांव में सुखाई नीम गिरी (फफूंद रहित) या KVK अनुमोदित नीम तेल/अर्क',
        'सूती कपड़ा, 10 लीटर बाल्टी व 100 ग्राम साधारण साबुन का घोल',
        'मिट्टी में मिलाने के लिए नीम खली',
      ],
      approxCostInr: 'INR 350 - 700 प्रति एकड़ (घर में तैयार अर्क)',
      steps: [
        '5 किग्रा साफ और बिना फफूंद वाली नीम की गिरी को दरदरा कूट लें।',
        'इसे सूती कपड़े की पोटली में बांधकर रातभर 10 लीटर साफ पानी में भिगोएं।',
        'सुबह पोटली को अच्छी तरह निचोड़कर दूधिया घोल निकालें और बारीक कपड़े से छान लें ताकि नोजल न अटके।',
        'साफ पानी मिलाकर कुल 100 लीटर घोल बनाएं, 100 ग्राम हल्का साबुन मिलाएं और शाम 4 बजे के बाद छिड़काव करें।',
      ],
      usefulCrops: 'कपास, सोयाबीन, दलहन, सब्जियां, धान और फलोद्यान।',
      expectedBenefits: 'छोटे कीट पत्ती खाना बंद कर देते हैं, अंडे देने में बाधा आती है और परागण करने वाली मधुमक्खियां सुरक्षित रहती हैं।',
      limitationsAndPrecautions: 'तेज धूप में नीम का असर घटता है, इसलिए हमेशा शाम को छिड़कें और ताजा घोल 24 घंटे में उपयोग कर लें। काली सड़ी निंबोली का उपयोग न करें।',
      howToEvaluate: '48 घंटे में पत्तियों का कुतरना कम होता है और 4-5 दिन में निचली पत्तियों पर कीटों की संख्या घटती है।',
      cropRegionCaution: 'बड़ी इल्लियों या गंभीर प्रकोप की स्थिति में केवल नीम पर्याप्त नहीं होगा—KVK की सलाह से अनुमोदित नियंत्रण अपनाएं।',
    },
    mr: {
      title: 'निंबोळी आधारित कीड व्यवस्थापन (५% निंबोळी अर्क व निंबोळी पेंड)',
      whatItIs:
        'कडुलिंबाच्या स्वच्छ निंबोळ्यांपासून ५% अर्क (NSKE) तयार करून किडींना पाने खाण्यापासून व अंडी घालण्यापासून रोखणे, तसेच जमिनीतील किडींसाठी निंबोळी पेंड वापरणे.',
      materialsRequired: [
        '५ किलो स्वच्छ, सावलीत वाळवलेल्या निंबोळ्यांचा चुरा (बुरशीमुक्त)',
        'सुती कापड, १० लिटर बादली आणि १०० ग्रॅम साधा साबण',
        'जमिनीत मिसळण्यासाठी निंबोळी पेंड',
      ],
      approxCostInr: 'INR ३५० - ७०० प्रति एकर (घरगुती निंबोळी अर्क खर्च)',
      steps: [
        '५ किलो स्वच्छ निंबोळ्या कुटून सुती कापडात बांधा आणि रात्रभर १० लिटर पाण्यात भिजवा.',
        'सकाळी ती पुरचुंडी पाण्यात पिळून दुधासारखा अर्क काढा व बारीक गाळणीतून गाळून घ्या.',
        'त्यात १०० ग्रॅम साबणाचा चुरा व उरलेले पाणी मिसळून १०० लिटर द्रावण तयार करा.',
        'तयार द्रावण ताबडतोब संध्याकाळी ४ नंतर पिकावर फवारा.',
      ],
      usefulCrops: 'कापूस, सोयाबीन, कडधान्ये, भाजीपाला, भात आणि फळबागा.',
      expectedBenefits: 'किडींची खाण्याची इच्छा कमी होते, अंडी देणे थांबते आणि मधमाश्यांना कोणताही त्रास होत नाही.',
      limitationsAndPrecautions: 'कडक उन्हात निंबोळी अर्काचा प्रभाव कमी होतो म्हणून फक्त संध्याकाळीच फवारा आणि २४ तासांत वापरा. बुरशी लागलेल्या निंबोळ्या वापरू नका.',
      howToEvaluate: '४८ तासांत लहान अळ्या पाने कुरतडणे थांबवतात आणि पानांवरील रसशोषक किडी कमी होतात.',
      cropRegionCaution: 'मोठ्या झालेल्या बोंडअळ्यांवर फक्त निंबोळी अर्क पुरेसा ठरत नाही; केव्हीके सल्ल्याने पुढील उपाय करावा.',
    },
  },
  {
    id: 'biofertilisers-microbial',
    validationBasis: 'scientifically_validated',
    sourceCitation: 'ICAR-National Centre of Organic and Natural Farming (NCONF), Ghaziabad',
    en: {
      title: 'Biofertilisers & Microbial Inputs (Rhizobium, Azotobacter, PSB, Mycorrhiza)',
      whatItIs:
        'Using live beneficial bacteria and fungi (Nitrogen fixers like Rhizobium/Azotobacter, Phosphate Solubilising Bacteria PSB, and Potash Mobilisers KMB) as seed coat or compost enrichment.',
      materialsRequired: [
        'Fresh KVK / Agricultural University certified biofertiliser packet (check expiry date & CFU count)',
        '100g jaggery boiled in 1 litre water and cooled completely (for seed sticking)',
        'Clean tarp in shade for drying treated seeds',
      ],
      approxCostInr: 'INR 120 - 350 per acre (among the highest benefit-cost practices in Indian agronomy)',
      steps: [
        'Verify the specific crop match: Rhizobium for Pulses/Soybean/Groundnut; Azotobacter/Azospirillum for Cotton/Wheat/Maize/Vegetables; PSB for all crops.',
        'Boil 100g jaggery in 1L water and cool completely—never pour hot sticker onto live microbes.',
        'Mix biofertiliser gently with seeds on a tarpaulin in deep shade and air-dry for 30 minutes before sowing.',
        'For standing crops, mix 1 kg PSB/Azotobacter with 50 kg moist compost in shade for 3 days before broadcasting near roots.',
      ],
      usefulCrops: 'Soybean, Groundnut, Chickpea, Tur, Wheat, Cotton, Paddy, Vegetables.',
      expectedBenefits: 'Converts unavailable soil phosphorus and atmospheric nitrogen into plant-usable forms around roots safely.',
      limitationsAndPrecautions: 'Heat, sunlight, and chemical fungicides kill biofertilisers. Never mix directly with chemical fertilizers or expired dusty packets.',
      howToEvaluate: 'Check root nodule count/pink colour at 30 days in legumes and early root-hair density compared to an untreated border strip.',
      cropRegionCaution: 'If using chemical seed treatment first, wait 24 hours or apply Rhizobium/PSB via soil-compost mixture rather than mixing chemically in the same bowl.',
    },
    hi: {
      title: 'जैव-उर्वरक एवं सूक्ष्मजीव आदान (राइजोबियम, एजोटोबैक्टर, PSB)',
      whatItIs:
        'लाभकारी जीवित जीवाणुओं (राइजोबियम, एजोटोबैक्टर, फास्फोरस घोलक जीवाणु PSB) का बीजोपचार या खाद के साथ उपयोग कर मिट्टी में मौजूद पोषक तत्वों को पौधों तक पहुंचाना।',
      materialsRequired: [
        'KVK या कृषि विश्वविद्यालय से प्रमाणित ताजा जैव-उर्वरक पैकेट (एक्सपायरी डेट देखकर)',
        '100 ग्राम गुड़ को 1 लीटर पानी में उबालकर पूरी तरह ठंडा किया हुआ घोल',
        'छाया में बीज सुखाने के लिए साफ तिरपाल',
      ],
      approxCostInr: 'INR 120 - 350 प्रति एकड़',
      steps: [
        'फसल अनुसार सही जीवाणु चुनें: दलहन/सोयाबीन के लिए राइजोबियम; कपास/गेहूं/सब्जी के लिए एजोटोबैक्टर व सभी के लिए PSB।',
        '100 ग्राम गुड़ पानी में उबालकर ठंडा करें (गर्म घोल में जीवाणु मर जाते हैं)।',
        'छाया में बीजों पर हल्के हाथों से परत चढ़ाकर 30 मिनट सुखाएं और तुरंत बुवाई करें।',
        'खड़ी फसल में उपयोग के लिए 1 किग्रा PSB को 50 किग्रा नम खाद में 3 दिन छाया में मिलाकर जड़ों के पास डालें।',
      ],
      usefulCrops: 'सोयाबीन, मूंगफली, चना, अरहर, गेहूं, कपास, धान व सब्जियां।',
      expectedBenefits: 'मिट्टी में अघुलनशील फास्फोरस घुलता है और जड़ों के पास प्राकृतिक नाइट्रोजन उपलब्ध होती है।',
      limitationsAndPrecautions: 'तेज धूप, गर्मी या रासायनिक दवा के साथ सीधे न मिलाएं। पुराना या सूखा पैकेट काम नहीं करता।',
      howToEvaluate: 'बुवाई के 30 दिन बाद दलहन की जड़ों में गुलाबी गांठें और पौधों की सफेद रेशेदार जड़ें अधिक दिखती हैं।',
      cropRegionCaution: 'यदि रासायनिक फफूंदनाशी से बीजोपचार किया हो तो जैव-उर्वरक को बीज की बजाय नम खाद में मिलाकर मिट्टी में दें।',
    },
    mr: {
      title: 'जिवाणू खते व सूक्ष्मजीव वापर (रायझोबियम, अझोटोबॅक्टर, PSB)',
      whatItIs:
        'उपयुक्त जिवंत जिवाणूंची (रायझोबियम, अझोटोबॅक्टर, स्फुरद विरघळणारे PSB) बीजप्रक्रिया किंवा शेणखतात मिसळून वापर करून जमिनीतील अन्नद्रव्ये पिकाला उपलब्ध करून देणे.',
      materialsRequired: [
        'KVK किंवा कृषी विद्यापीठाचे ताजे जिवाणू खत पॅकेट (मुदत तपासून)',
        '१ लिटर पाण्यात १०० ग्रॅम गूळ उकळून पूर्ण थंड केलेले पाणी',
        'सावलीत बियाणे सुकवण्यासाठी स्वच्छ ताडपत्री',
      ],
      approxCostInr: 'INR १२० - ३५० प्रति एकर',
      steps: [
        'पिकानुसार योग्य जिवाणू निवडा: सोयाबीन/कडधान्यासाठी रायझोबियम; कापूस/गहू/भाजीपाल्यासाठी अझोटोबॅक्टर व सर्वांसाठी PSB.',
        'गूळ-पाणी उकळून पूर्ण थंड करा (गरम पाण्यात जिवाणू मरतात).',
        'सावलीत बियाण्यावर हलके चोळून ३० मिनिटे सावलीत वाळवा व लगेच पेरणी करा.',
        'उभ्या पिकात १ किलो PSB ५० किलो ओलसर शेणखतात ३ दिवस सावलीत मुरवून मुळांजवळ टाका.',
      ],
      usefulCrops: 'सोयाबीन, भुईमूग, हरभरा, तूर, गहू, कापूस, भात व भाजीपाला.',
      expectedBenefits: 'जमिनीत स्थिर झालेला स्फुरद पिकाला मिळतो आणि हवेतील नत्र मुळांजवळ उपलब्ध होतो.',
      limitationsAndPrecautions: 'कडक ऊन, उष्णता व रासायनिक खते-बुरशीनाशकांसोबत थेट मिसळू नका. मुदत संपलेले पॅकेट वापरू नका.',
      howToEvaluate: '३० दिवसांनी कडधान्याच्या मुळांवर गुलाबी गाठी व पांढऱ्या मुळ्यांची वाढ तपासा.',
      cropRegionCaution: 'रासायनिक बीजप्रक्रिया केली असल्यास जिवाणू खत बियाण्याऐवजी शेणखतात मिसळून जमिनीत द्या.',
    },
  },
  {
    id: 'soil-health-improvement',
    validationBasis: 'scientifically_validated',
    sourceCitation: 'ICAR-IISS & DAC&FW Soil Health Card Restoration Framework',
    en: {
      title: 'Long-Term Soil Health & Organic Carbon Restoration',
      whatItIs:
        'Rebuilding depleted topsoil biology, balancing acidic or alkaline soil pH based on lab tests, and raising Soil Organic Carbon above 0.50% through combined organic and mineral balance.',
      materialsRequired: [
        'District Soil Health Card / KVK soil test report (tested every 2 years)',
        'Well-rotted FYM/Compost + Green manure or residue retention',
        'Lab-prescribed Lime (acidic soils) or Gypsum (alkaline/sodic soils) where verified by pH test',
      ],
      approxCostInr: 'INR 1,500 - 3,500 per acre phased across seasons',
      steps: [
        'Collect a zig-zag composite topsoil sample (0–15 cm from 8 spots per plot) and get it tested at nearest KVK.',
        'Stop burning crop residues and eliminate unnecessary blanket urea/DAP applications when P or K is already high.',
        'Add 2–3 tonnes/acre well-rotted compost + microbial culture annually.',
        'Correct extreme pH (<5.5 acidic with agricultural lime; >8.2 sodic with gypsum) strictly as calculated by your Soil Testing Lab.',
      ],
      usefulCrops: 'All Indian arable and horticultural lands, especially exhausted cotton, paddy-wheat, and red laterite belts.',
      expectedBenefits: 'Improves nutrient use efficiency, soil sponge capacity during dry spells, and beneficial microbial balance.',
      limitationsAndPrecautions: 'Never apply gypsum or lime blindly without checking soil pH, EC, and sodium status—wrong amendment worsens pH imbalance.',
      howToEvaluate: 'Re-test soil every 2 years tracking Organic Carbon (%) and pH convergence toward 6.5–7.5.',
      cropRegionCaution: 'Acidic soils of Northeast, Konkan, and Odisha respond to lime + organic manure; black cotton soils of Vidarbha/Marathwada need organic carbon + zinc/sulphur balance.',
    },
    hi: {
      title: 'मिट्टी स्वास्थ्य सुधार एवं जैविक कार्बन संवर्धन',
      whatItIs:
        'हर दो साल में मिट्टी जांच के आधार पर जैविक कार्बन (0.50%+), लाभकारी सूक्ष्मजीवों और संतुलित pH को पुनः स्थापित करने की दीर्घकालिक पद्धति।',
      materialsRequired: [
        'नजदीकी KVK या सरकारी लैब की मिट्टी स्वास्थ्य कार्ड रिपोर्ट',
        'पकी गोबर/वर्मीकम्पोस्ट खाद + फसल अवशेष या हरी खाद',
        'केवल रिपोर्ट अनुसार अनुमोदित चूना (अम्लीय मिट्टी) या जिप्सम (क्षारीय मिट्टी)',
      ],
      approxCostInr: 'INR 1,500 - 3,500 प्रति एकड़ (मौसमवार चरणबद्ध)',
      steps: [
        'खेत में 8 जगह से 0-15 सेमी गहराई की मिट्टी मिलाकर लैब में जांच कराएं।',
        'पराली जलाना बंद करें और बिना जरूरत पोटाश/DAP डालना रोकें।',
        'हर साल प्रति एकड़ 2-3 टन सड़ी जैविक खाद और जीवाणु कल्चर डालें।',
        'अधिक अम्लीय (pH < 5.5) या क्षारीय (pH > 8.2) जमीन में केव्हीके की गणना अनुसार ही सुधारक डालें।',
      ],
      usefulCrops: 'लगातार खेती से थकी सभी मिट्टी—विशेषकर कपास, धान-गेहूं और लाल लेटराइट क्षेत्र।',
      expectedBenefits: 'सूखे के दिनों में नमी टिकती है, दिए गए खाद का पूरा असर मिलता है और मिट्टी की कठोरता घटती है।',
      limitationsAndPrecautions: 'बिना मिट्टी जांच के अंदाजे से जिप्सम या चूना कभी न डालें।',
      howToEvaluate: 'हर 2 साल में दोबारा मिट्टी जांच कर जैविक कार्बन (%) और केंचुआ गतिविधि में बढ़ोतरी जांचें।',
      cropRegionCaution: 'पूर्वोत्तर व तटीय अम्लीय मिट्टी में चूना-खाद तथा मध्य भारत की काली मिट्टी में जैविक कार्बन व जिंक संतुलन प्रमुख है।',
    },
    mr: {
      title: 'जमीन आरोग्य सुधारणा व सेंद्रिय कर्ब वाढवणे',
      whatItIs:
        'दर दोन वर्षांनी माती तपासणी अहवालानुसार जमिनीतील सेंद्रिय कर्ब (०.५०%+) आणि उपयुक्त जिवाणूंचे प्रमाण वाढवून जमिनीचा पोत सुधारणे.',
      materialsRequired: [
        'जवळच्या KVK किंवा कृषी प्रयोगशाळेचा माती आरोग्य पत्रिका (SHC) अहवाल',
        'चांगले कुजलेले शेणखत / गांडूळखत + हिरवळीचे खत',
        'माती अहवालानुसारच चुनखडी (आम्ल जमीन) किंवा जिप्सम (क्षारयुक्त जमीन)',
      ],
      approxCostInr: 'INR १,५०० - ३,५०० प्रति एकर (टप्प्याटप्प्याने)',
      steps: [
        'शेतात ८ ठिकाणांहून ०-१५ सेमी खोलीची माती घेऊन KVK मध्ये तपासा.',
        'अनावश्यक खतांचा भडिमार थांबवून काडीकचरा जमिनीत कुजवा.',
        'दरवर्षी एकरी २-३ टन कुजलेले सेंद्रिय खत व जिवाणू खते वापरा.',
        'मातीचा सामू (pH) जास्त आम्ल किंवा क्षारयुक्त असल्यास लॅबच्या गणितानुसारच सुधारक वापरा.',
      ],
      usefulCrops: 'सर्व शेती जमीन—विशेषतः सलग कापूस, ऊस व फळबागा.',
      expectedBenefits: 'जमिनीची पाणी धरून ठेवण्याची क्षमता व हवा खेळती राहण्याची ताकद वाढते.',
      limitationsAndPrecautions: 'माती तपासून पाहिल्याशिवाय अंदाजाने जिप्सम किंवा चुना कधीही टाकू नका.',
      howToEvaluate: 'दर २ वर्षांनी पुन्हा माती तपासणी करून सेंद्रिय कर्ब व सामू (pH ६.५-७.५) सुधारला का पहा.',
      cropRegionCaution: 'कोकणातील आम्ल जमिनीत चुना व सेंद्रिय खत, तर विदर्भ-मराठवाड्याच्या काळ्या जमिनीत सेंद्रिय कर्ब व झिंक महत्त्वाचे असते.',
    },
  },
  {
    id: 'water-conservation',
    validationBasis: 'scientifically_validated',
    sourceCitation: 'ICAR-IISWC (Indian Institute of Soil & Water Conservation) & BBF Rainfed Manual',
    en: {
      title: 'In-Situ Water Conservation (BBF Furrows, Bunds & Farm Ponds)',
      whatItIs:
        'Capturing rainwater right where it falls using Broad Bed & Furrow (BBF) ridges, contour bunding, trench-cum-bund borders, and rainwater harvesting farm ponds.',
      materialsRequired: [
        'BBF planter / ridger furrow opener (available via CHC/tractor hire)',
        'Spade/hoe for clearing field bund waterways + vetiver/khus grass slips on slopes',
        'Optional farm pond siting along lowest natural drainage corner',
      ],
      approxCostInr: 'INR 500 - 1,500 per acre for BBF/ridges; subsidies available via state farm-pond schemes',
      steps: [
        'Open dead furrows or Broad Bed & Furrows (BBF) across gentle land slopes rather than straight downslope.',
        'Strengthen outer bunds with Vetiver (Khus) or Stylo grass slips to stop soil washout during cloudbursts.',
        'Pair open furrows with crop-residue mulching to keep infiltrated water beneath the surface.',
        'Channel excess monsoon runoff safely into a silt-trap pit before a farm pond for critical protective irrigation during dry spells.',
      ],
      usefulCrops: 'Soybean, Cotton, Groundnut, Pigeonpea, Maize, Horticulture in rainfed blocks.',
      expectedBenefits: 'Prevents crop drowning in heavy rains while holding moisture deeper in the root zone during 2–3 week monsoon breaks.',
      limitationsAndPrecautions: 'Deep farm ponds on porous sandy soils need clay/HDPE lining and safety fencing.',
      howToEvaluate: 'Watch whether runoff mud leaves your boundary after heavy rain (clear minimal runoff = success) and compare plant wilting delay during dry spells.',
      cropRegionCaution: 'BBF planting in heavy black Vertisols (Maharashtra/MP) protects soybean from both waterlogging and mid-season drought.',
    },
    hi: {
      title: 'जल संरक्षण तकनीक (BBF मेड़-नाली पद्धत, कंटूर बांध व खेत तालाब)',
      whatItIs:
        'खेत में गिरने वाले बारिश के पानी को ब्रॉड बेड एंड फरो (BBF), समोच्च मेड़बंदी और खेत तालाब की मदद से जड़ों के पास रोककर संरक्षित करना।',
      materialsRequired: [
        'BBF प्लांटर या रिज-फरो मेड़ बनाने का यंत्र (कस्टम हायरिंग से उपलब्ध)',
        'बांध मजबूती के लिए खस घास की जड़ें व फावड़ा',
        'खेत के निचले कोने में खेत तालाब (सरकारी सब्सिडी योजनाओं की जांच करें)',
      ],
      approxCostInr: 'INR 500 - 1,500 प्रति एकड़ (BBF/नाली निर्माण)',
      steps: [
        'ढलान की सीध के बजाय ढलान के आर-पार BBF क्यारी व नाली बनाएं।',
        'मेड़ों पर खस या स्टाइलो घास लगाएं ताकि तेज बारिश में मिट्टी न बहे।',
        'नालियों में पलवार रखें ताकि बारिश का पानी गहराई तक सोखा जा सके।',
        'अतिरिक्त पानी को गाद रोकने वाले गड्ढे से छानकर खेत तालाब में जमा करें ताकि सूखे के समय जीवन रक्षक सिंचाई मिल सके।',
      ],
      usefulCrops: 'सोयाबीन, कपास, मूंगफली, अरहर, मक्का और बारानी फलोद्यान।',
      expectedBenefits: 'अतिवृष्टि में जलभराव से फसल बचती है और बारिश रुकने पर 2-3 सप्ताह अधिक नमी बनी रहती है।',
      limitationsAndPrecautions: 'रेतीली मिट्टी में तालाब के लिए लाइनिंग और सुरक्षा बाड़ आवश्यक होती है।',
      howToEvaluate: 'तेज बारिश के बाद खेत से गंदा मिट्टी वाला पानी बाहर बहना रुकना और सूखे में फसल का कम मुरझाना सफलता का संकेत है।',
      cropRegionCaution: 'मध्य प्रदेश और महाराष्ट्र की गहरी काली मिट्टी में BBF पद्धति सोयाबीन-कपास को जलभराव व सूखे दोनों से बचाती है।',
    },
    mr: {
      title: 'जलसंधारण पद्धती (रुंद वरंबा सरी BBF, बांधबंदिस्ती व शेततळे)',
      whatItIs:
        'शेतात पडणारा पावसाचा थेंब न थेंब रुंद वरंबा सरी (BBF), समपातळी बांध आणि शेततळ्याद्वारे जागेवरच जिरवून ओलावा टिकवण्याचे तंत्र.',
      materialsRequired: [
        'BBF टोकण यंत्र किंवा सरी पाडण्याचे अवजार',
        'बांधांवर लावण्यासाठी वाळा (खस) गवताचे ठोंब',
        'पाणी साठवण्यासाठी उताराच्या कोपऱ्यात शेततळे (शासकीय योजनांची चौकशी करा)',
      ],
      approxCostInr: 'INR ५०० - १,५०० प्रति एकर (सरी-वरंबा मशागत)',
      steps: [
        'जमिनीच्या उताराला आडव्या दिशेने रुंद वरंबे व सऱ्या (BBF) तयार करा.',
        'बांधाची धूप थांबवण्यासाठी वाळा गवत लावा.',
        'सऱ्यांमध्ये पालापाचोळ्याचे आच्छादन केल्यास पाणी जमिनीत जास्त खोल मुरते.',
        'अतिरिक्त पाणी गाळखड्ड्यातून शेततळ्यात साठवा जेणेकरून पावसाच्या खंडात संरक्षित पाणी देता येईल.',
      ],
      usefulCrops: 'सोयाबीन, कापूस, भुईमूग, तूर, मका आणि कोरडवाहू फळबागा.',
      expectedBenefits: 'अतिपावसात अतिरिक्त पाण्याचा निचरा होतो आणि पावसाने ताण दिल्यास मुळांजवळ ओलावा टिकून राहतो.',
      limitationsAndPrecautions: 'मुरमाड/वालुकामय जमिनीत शेततळ्याला प्लॅस्टिक अस्तर व कुंपण आवश्यक असते.',
      howToEvaluate: 'जोराच्या पावसानंतर शेताबाहेर माती वाहून जाणे थांबणे व ताणकाळात पीक टवटवीत राहणे तपासा.',
      cropRegionCaution: 'काळ्या खोल जमिनीत सोयाबीनसाठी BBF पद्धत अत्यंत उपयुक्त ठरते.',
    },
  },
  {
    id: 'low-cost-organic-methods',
    validationBasis: 'traditional_practice',
    sourceCitation: 'KVK-Documented Low-Cost Indigenous Farm Inputs (ITK & Local Ferments)',
    en: {
      title: 'Low-Cost On-Farm Botanical & Microbial Ferments',
      whatItIs:
        'Farmer-prepared low-cost liquid extracts using farm cow dung, sour buttermilk, neem/pongamia leaves, and pulse flour as soil microbial boosters and foliar tonics.',
      materialsRequired: [
        '200L plastic drum + wooden stirring stick',
        'Fresh local cow dung (10 kg) + cow urine (5–10L) + 1–2 kg jaggery + 1–2 kg gram flour',
        'Sour buttermilk (chhachh, 3–5L aged 4 days in clay/plastic vessel for foliar fungal suppression)',
      ],
      approxCostInr: 'INR 150 - 400 per acre per batch',
      steps: [
        'Keep the 200L drum in deep shade covered with breathable jute cloth.',
        'Mix cow dung, cow urine, jaggery, gram flour, and a handful of undisturbed bund soil cleanly in water; stir clockwise morning and evening for 5–7 days.',
        'Filter finely through double-layer muslin cloth before pouring into irrigation channel or low-pressure sprayer.',
        'For mild leaf mildew suppression on cucurbits/vegetables, dilute 1 litre well-soured buttermilk in 15 litres clean water and test on 5 plants first.',
      ],
      usefulCrops: 'Vegetables, Pulses, Cotton, Horticulture, Fruit Orchards.',
      expectedBenefits: 'Nearly zero cash outlay; stimulates soil microbial activity when paired with adequate organic mulch.',
      limitationsAndPrecautions: 'Traditional practice—scientifically variable depending on dung/soil flora and water quality. Never replace lab-tested Potassium/Phosphorus/Zinc when soil test shows acute deficiency. Always patch-test foliar sprays first.',
      howToEvaluate: 'Compare 10 treated rows against an untreated control strip for 2 weeks looking at earthworm casts and leaf greenness.',
      cropRegionCaution: 'Do not spray concentrated sour buttermilk in peak scorching noon sun; stick to cool mornings or late evenings.',
    },
    hi: {
      title: 'कम लागत के देसी जैविक घोल (छाछ, गोबर-गुड़ व स्थानीय वनस्पति अर्क)',
      whatItIs:
        'स्थानीय गाय के गोबर, गोमूत्र, गुड़, बेसन और खट्टी छाछ से खेत में ही बहुत कम खर्च में तैयार किए जाने वाले जैविक जीवाणु घोल और हल्के पत्तियों के टॉनिक।',
      materialsRequired: [
        '200 लीटर प्लास्टिक ड्रम व हिलाने के लिए डंडा',
        'ताजा गोबर (10 किग्रा), गोमूत्र (5-10 लीटर), गुड़ (1-2 किग्रा), बेसन (1-2 किग्रा)',
        'सब्जियों में हल्की फफूंद रोकथाम हेतु 4 दिन पुरानी खट्टी छाछ (3-5 लीटर)',
      ],
      approxCostInr: 'INR 150 - 400 प्रति एकड़ प्रति बैच',
      steps: [
        'ड्रम को छाया में रखें और हवादार जूट के कपड़े से ढकें।',
        'पानी में गोबर, गोमूत्र, गुड़, बेसन व मेड़ की एक मुट्ठी मिट्टी मिलाकर सुबह-शाम 5-7 दिन चलाएं।',
        'बारीक कपड़े से दो बार छानकर सिंचाई जल या हल्के छिड़काव में उपयोग करें।',
        'सब्जियों में 1 लीटर खट्टी छाछ 15 लीटर साफ पानी में मिलाकर पहले 5 पौधों पर जांच करें।',
      ],
      usefulCrops: 'सब्जियां, कद्दूवर्गीय फसलें, दलहन, कपास और फलदार वृक्ष।',
      expectedBenefits: 'बाजार से महंगे टॉनिक खरीदने का खर्च बचता है और पलवार के साथ सूक्ष्मजीव गतिविधि तेज होती है।',
      limitationsAndPrecautions: 'यह पारंपरिक विधि है—इसका असर पानी व सामग्री की गुणवत्ता पर निर्भर करता है। मिट्टी जांच में गंभीर जिंक/फास्फोरस कमी हो तो केवल इस घोल से पूर्ति नहीं होगी।',
      howToEvaluate: 'खेत की 10 कतारों में उपयोग कर बाकी खेत से केंचुए और पत्ती के रंग की तुलना 2 सप्ताह में करें।',
      cropRegionCaution: 'तेज धूप में पत्तियों पर छिड़काव न करें और खट्टी छाछ हमेशा पर्याप्त पानी में पतली करके ही प्रयोग करें।',
    },
    mr: {
      title: 'कमी खर्चाचे घरगुती सेंद्रिय अर्क (ताक, शेण-गूळ व वनस्पती अर्क)',
      whatItIs:
        'गावरान गाईचे शेण, गोमूत्र, गूळ, बेसन आणि आंबट ताक वापरून शेतातच अल्प खर्चात तयार केलेले सूक्ष्मजीव वाढवणारे व पिकाला बळ देणारे द्रावण.',
      materialsRequired: [
        '२०० लिटर प्लास्टिक ड्रम आणि ढवळण्यासाठी लाकडी दांडा',
        'ताजे शेण (१० किलो), गोमूत्र (५-१० लिटर), गूळ (१-२ किलो), बेसन (१-२ किलो)',
        'भूरी/हल्क्या बुरशीसाठी ४ दिवस आंबवलेले ताक (३-५ लिटर)',
      ],
      approxCostInr: 'INR १५० - ४०० प्रति एकर',
      steps: [
        'ड्रम सावलीत ठेवून सुती किंवा बारदानाच्या कपड्याने झाका.',
        'पाण्यात शेण, गोमूत्र, गूळ, बेसन व बांधावरची मुठभर माती मिसळून ५-७ दिवस सकाळ-संध्याकाळ ढवळा.',
        'दुहेरी कापडातून गाळून पाण्यासोबत किंवा फवारणीत वापरा.',
        'वेलवर्गीय भाजीपाल्यात १ लिटर आंबट ताक १५ लिटर पाण्यात मिसळून आधी ५ झाडांवर चाचणी घ्या.',
      ],
      usefulCrops: 'भाजीपाला, वेलवर्गीय पिके, कडधान्ये, कापूस आणि फळबागा.',
      expectedBenefits: 'बाहेरील महागड्या टॉनिकवरील खर्च वाचतो आणि आच्छादनाखाली जिवाणू वाढतात.',
      limitationsAndPrecautions: 'ही पारंपरिक पद्धत असून याचा परिणाम स्थानिक घटकांवर अवलंबून असतो. मातीत झिंक/स्फुरदची तीव्र कमतरता असल्यास ती केवळ या द्रावणाने भरून निघत नाही.',
      howToEvaluate: '१० ओळींत वापर करून २ आठवड्यांनी उर्वरित शेताशी पानांचा रंग व गांडूळ हालचालींची तुलना करा.',
      cropRegionCaution: 'दुपारच्या कडक उन्हात फवारणी टाळा आणि ताकाचे प्रमाण नेहमी पाण्यात योग्य रीतीने पातळ ठेवा.',
    },
  },
  {
    id: 'natural-farming-practices',
    validationBasis: 'traditional_practice',
    sourceCitation: 'ICAR-Natural Farming Research Observations & Bhartiya Prakritik Krishi Paddhati (BPKP)',
    en: {
      title: 'Natural Farming Practices (Beejamrit, Jeevamrit, Acchadana & Whapasa)',
      whatItIs:
        'Zero-synthetic-chemical ecological farming integrating indigenous cow dung-urine seed treatment (Beejamrit), microbial soil drench (Jeevamrit), crop-residue mulching (Acchadana), and soil air-moisture balance (Whapasa).',
      materialsRequired: [
        'Indigenous cow dung & urine, jaggery, pulse flour, uncontaminated bund soil',
        'Abundant crop residue mulch (essential—without mulch, Jeevamrit alone dries quickly)',
        'Clean water drum in shaded corner',
      ],
      approxCostInr: 'INR 300 - 700 per acre per season (cash input cost)',
      steps: [
        'Beejamrit: Coat seeds gently before sowing with a cooled slurry of cow dung, cow urine, lime water (50g), and handful of bund soil; shade-dry before planting.',
        'Jeevamrit: Ferment 10 kg fresh cow dung + 10L cow urine + 2 kg jaggery + 2 kg pulse flour + 200L water for 48–72 hours in shade; apply with irrigation water every 15–21 days.',
        'Acchadana: Maintain continuous organic mulch cover over topsoil so soil stays shaded and cool.',
        'Whapasa: Irrigate lightly in alternate furrows (not flood irrigation) so plant roots receive equal air and water vapour.',
      ],
      usefulCrops: 'Horticulture, Sugarcane, Cotton-Pulse intercrops, Millets, Turmeric.',
      expectedBenefits: 'Eliminates synthetic chemical outlay, fosters high earthworm biodiversity, and protects farmer health from toxic sprays.',
      limitationsAndPrecautions: 'ICAR field trials indicate gradual yield adjustment—transitioning abruptly from heavy chemical farming on low-carbon soils may dip yields in Year 1–2 unless substantial compost/FYM and pulses are included. Start on a 0.5-acre trial plot first.',
      howToEvaluate: 'Track net income (harvest minus cash cost), soil organic carbon (%) over 2 years, and earthworm counts—do not scale 100% overnight without local trial data.',
      cropRegionCaution: 'Works best where indigenous livestock manure and abundant mulch biomass exist on-farm; severely nutrient-mined soils still require initial organic carbon rebuilding.',
    },
    hi: {
      title: 'प्राकृतिक खेती पद्धतियां (बीजामृत, जीवामृत, आच्छादन और वाफसा)',
      whatItIs:
        'बिना सिंथेटिक रसायनों के देसी गाय के गोबर-गोमूत्र से बीजोपचार (बीजामृत), मिट्टी में सूक्ष्मजीव घोल (जीवामृत), पलवार आच्छादन और हवा-नमी संतुलन (वाफसा) पर आधारित खेती।',
      materialsRequired: [
        'ताजा देसी गोबर, गोमूत्र, गुड़, बेसन, बुझा चूना (50 ग्राम) और मेड़ की मिट्टी',
        'पर्याप्त फसल अवशेष पलवार (बिना आच्छादन जीवामृत का पूरा लाभ नहीं मिलता)',
        'छाया में 200 लीटर पानी का ड्रम',
      ],
      approxCostInr: 'INR 300 - 700 प्रति एकड़ प्रति मौसम',
      steps: [
        'बीजामृत: गोबर, गोमूत्र, चूना और मेड़ की मिट्टी के घोल से बीजों को उपचारित कर छाया में सुखाएं।',
        'जीवामृत: 200 लीटर पानी में 10 किग्रा गोबर, 10 लीटर गोमूत्र, 2 किग्रा गुड़ व 2 किग्रा बेसन 48-72 घंटे सड़ाकर सिंचाई के साथ हर 15-21 दिन में दें।',
        'आच्छादन: मिट्टी की ऊपरी सतह को हमेशा सूखी पलवार या जीवित दलहन से ढके रखें।',
        'वाफसा: बाढ़ सिंचाई के बजाय एकांतर नाली में हल्की सिंचाई करें ताकि जड़ों को हवा और नमी दोनों मिलें।',
      ],
      usefulCrops: 'फलोद्यान, गन्ना, कपास-दलहन अंतर्वर्ती खेती, मोटे अनाज व हल्दी।',
      expectedBenefits: 'बाहरी रसायन खर्च घटता है, खेत में केंचुए बढ़ते हैं और जहरीली दवाओं से स्वास्थ्य सुरक्षित रहता है।',
      limitationsAndPrecautions: 'ICAR परीक्षणों के अनुसार कमजोर मिट्टी में अचानक रसायन बंद करने पर पहले 1-2 वर्ष उपज में उतार-चढ़ाव आ सकता है। पहले 0.5 एकड़ में परीक्षण कर पर्याप्त कम्पोस्ट व दलहन अवश्य जोड़ें।',
      howToEvaluate: 'केवल उपज ही नहीं बल्कि शुद्ध आय (बिक्री - खर्च) और 2 साल में मिट्टी कार्बन व केंचुओं की संख्या परखें।',
      cropRegionCaution: 'यह पद्धति उन खेतों में सबसे सफल है जहां गोबर और पर्याप्त पलवार उपलब्ध हो; कम उपजाऊ मिट्टी में पहले जैविक खाद बढ़ाना जरूरी है।',
    },
    mr: {
      title: 'नैसर्गिक शेती पद्धती (बीजामृत, जीवामृत, आच्छादन आणि वाफसा)',
      whatItIs:
        'रासायनिक निविष्ठांशिवाय देशी गोमूत्र-शेणाचे बीजामृत, जीवामृत, सेंद्रिय आच्छादन आणि जमिनीत हवा-ओलाव्याचा समतोल (वाफसा) राखणारी पर्यावरणपूरक शेती.',
      materialsRequired: [
        'ताजे देशी शेण, गोमूत्र, गूळ, डाळीचे पीठ, कळीचा चुना (५० ग्रॅम) व बांधाची माती',
        'मुबलक पालापाचोळा आच्छादन (आच्छादनाशिवाय जीवामृत टिकत नाही)',
        'सावलीत २०० लिटर पाण्याचा ड्रम',
      ],
      approxCostInr: 'INR ३०० - ७०० प्रति एकर प्रति हंगाम',
      steps: [
        'बीजामृत: शेण, गोमूत्र, चुना व मातीच्या द्रावणाची पेरणीपूर्वी बियाण्याला प्रक्रिया करून सावलीत वाळवा.',
        'जीवामृत: २०० लिटर पाण्यात १० किलो शेण, १० लिटर गोमूत्र, २ किलो गूळ व २ किलो बेसन ४८-७२ तास मुरवून दर १५-२१ दिवसांनी पाण्यासोबत द्या.',
        'आच्छादन: माती सतत पालापाचोळ्याने किंवा कडधान्य आंतरपिकाने झाकलेली ठेवा.',
        'वाफसा: सर्व सऱ्या भिजवण्याऐवजी एकाआड एक सरीला पाणी देऊन मुळांजवळ हवा व वाफ टिकवा.',
      ],
      usefulCrops: 'फळबागा, ऊस, कापूस-तूर आंतरपीक, भरडधान्य आणि हळद.',
      expectedBenefits: 'खते व कीटकनाशकांचा रोख खर्च वाचतो, शेतात गांडुळे वाढतात आणि विषमुक्त शेती होते.',
      limitationsAndPrecautions: 'ICAR च्या चाचण्यांनुसार सेंद्रिय कर्ब कमी असलेल्या शेतात एकदम रासायनिक खत बंद केल्यास सुरुवातीच्या १-२ वर्षांत उत्पादनात घट येऊ शकते. आधी ०.५ एकरावर प्रयोग करा आणि पुरेसे कंपोस्ट खत वापरा.',
      howToEvaluate: 'निव्वळ नफा (उत्पन्न वजा खर्च), मातीचा सेंद्रिय कर्ब व गांडुळांची वाढ तपासूनच क्षेत्र वाढवा.',
      cropRegionCaution: 'शेतात गाईचे शेण व पुरेसे आच्छादन उपलब्ध असल्यास ही पद्धत उत्तम चालते.',
    },
  },
];

export function getLocalizedOrganicContent(
  guide: OrganicFarmingGuide,
  lang: SupportedLanguage
): LocalizedOrganicContent {
  return guide[lang] || guide.en;
}
