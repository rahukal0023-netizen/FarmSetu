import { INDIA_STATE_COORDS } from './indiaStates.ts';
import type {
  CropDiagnosisResult,
  CropDiscoveryResult,
  ReportAnalysisResult,
  SupportedLanguage,
} from '../ai/types.ts';

export interface SoilReferenceStandard {
  parameter: string;
  unit: string;
  optimalRange: string;
  lowThreshold: string;
  highThreshold: string;
  note: string;
}

export const ICAR_SOIL_STANDARDS: SoilReferenceStandard[] = [
  { parameter: 'Soil pH', unit: 'pH units', optimalRange: '6.5 - 7.5', lowThreshold: '< 6.0 (Acidic)', highThreshold: '> 8.0 (Alkaline/Sodic)', note: 'Controls nutrient availability in root zone' },
  { parameter: 'Electrical Conductivity (EC)', unit: 'dS/m', optimalRange: '< 1.0', lowThreshold: 'N/A', highThreshold: '> 2.0 (Saline)', note: 'Indicates soluble salt stress' },
  { parameter: 'Organic Carbon (OC)', unit: '%', optimalRange: '0.50 - 0.75', lowThreshold: '< 0.50 (Low)', highThreshold: '> 0.75 (High)', note: 'Key indicator of soil biological health and water retention' },
  { parameter: 'Available Nitrogen (N)', unit: 'kg/ha', optimalRange: '280 - 560', lowThreshold: '< 280 (Low)', highThreshold: '> 560 (High)', note: 'Essential for vegetative leaf growth' },
  { parameter: 'Available Phosphorus (P)', unit: 'kg/ha', optimalRange: '10 - 25', lowThreshold: '< 10 (Low)', highThreshold: '> 25 (High)', note: 'Supports root growth and flowering' },
  { parameter: 'Available Potassium (K)', unit: 'kg/ha', optimalRange: '110 - 280', lowThreshold: '< 110 (Low)', highThreshold: '> 280 (High)', note: 'Improves drought and disease tolerance' },
  { parameter: 'Available Sulphur (S)', unit: 'ppm', optimalRange: '10 - 20', lowThreshold: '< 10 (Deficient)', highThreshold: '> 20', note: 'Critical for oilseeds and pulses' },
  { parameter: 'Available Zinc (Zn)', unit: 'ppm', optimalRange: '0.6 - 1.2', lowThreshold: '< 0.6 (Deficient)', highThreshold: '> 1.2', note: 'Common micronutrient deficiency in Indian soils' },
  { parameter: 'Available Iron (Fe)', unit: 'ppm', optimalRange: '4.5 - 9.0', lowThreshold: '< 4.5 (Deficient)', highThreshold: '> 9.0', note: 'Deficiency causes interveinal yellowing on young leaves' },
  { parameter: 'Available Boron (B)', unit: 'ppm', optimalRange: '0.5 - 1.0', lowThreshold: '< 0.5 (Deficient)', highThreshold: '> 2.0 (Toxic)', note: 'Supports pollination and boll/fruit setting' },
];

export const ICAR_WATER_STANDARDS: SoilReferenceStandard[] = [
  { parameter: 'Water pH', unit: 'pH units', optimalRange: '6.5 - 8.4', lowThreshold: '< 6.5', highThreshold: '> 8.4', note: 'Outside range affects drip emitters and soil pH' },
  { parameter: 'Electrical Conductivity (EC)', unit: 'dS/m', optimalRange: '< 0.75', lowThreshold: 'N/A', highThreshold: '> 2.25 (High salinity)', note: 'High EC reduces water uptake by roots' },
  { parameter: 'Total Dissolved Solids (TDS)', unit: 'mg/L (ppm)', optimalRange: '< 500', lowThreshold: 'N/A', highThreshold: '> 1500', note: 'Indicates total dissolved salts' },
  { parameter: 'Sodium Adsorption Ratio (SAR)', unit: 'meq/L ratio', optimalRange: '< 10', lowThreshold: 'N/A', highThreshold: '> 18 (High sodicity hazard)', note: 'Excess sodium crusts clay soils' },
  { parameter: 'Residual Sodium Carbonate (RSC)', unit: 'meq/L', optimalRange: '< 1.25', lowThreshold: 'N/A', highThreshold: '> 2.50 (Unsuitable without gypsum)', note: 'Causes soil alkalinity buildup' },
  { parameter: 'Chloride (Cl)', unit: 'meq/L', optimalRange: '< 4.0', lowThreshold: 'N/A', highThreshold: '> 10.0', note: 'High chloride causes leaf margin scorch' },
  { parameter: 'Sodium (Na)', unit: 'meq/L', optimalRange: '< 3.0', lowThreshold: 'N/A', highThreshold: '> 9.0', note: 'Can damage sensitive horticulture crops' },
  { parameter: 'Boron (B)', unit: 'ppm', optimalRange: '< 0.7', lowThreshold: 'N/A', highThreshold: '> 2.0 (Toxic)', note: 'Very toxic to pulses and fruit crops above 2 ppm' },
];

export interface DistrictGeo {
  district: string;
  state: string;
  lat: number;
  lon: number;
  agroZone: string;
}

export const INDIAN_DISTRICT_COORDS: DistrictGeo[] = [
  { district: 'Nagpur', state: 'Maharashtra', lat: 21.1458, lon: 79.0882, agroZone: 'Central Vidarbha Cotton-Soybean Zone' },
  { district: 'Nashik', state: 'Maharashtra', lat: 19.9975, lon: 73.7898, agroZone: 'Western Maharashtra Onion-Grape Zone' },
  { district: 'Pune', state: 'Maharashtra', lat: 18.5204, lon: 73.8567, agroZone: 'Western Maharashtra Sugarcane-Horticulture Zone' },
  { district: 'Yavatmal', state: 'Maharashtra', lat: 20.3888, lon: 78.1204, agroZone: 'Vidarbha Rainfed Cotton-Tur Zone' },
  { district: 'Satara', state: 'Maharashtra', lat: 17.6805, lon: 74.0183, agroZone: 'Krishna Valley Turmeric-Sugarcane Zone' },
  { district: 'Indore', state: 'Madhya Pradesh', lat: 22.7196, lon: 75.8577, agroZone: 'Malwa Plateau Soybean-Wheat Zone' },
  { district: 'Ludhiana', state: 'Punjab', lat: 30.901, lon: 75.8573, agroZone: 'Central Punjab Rice-Wheat Zone' },
  { district: 'Karnal', state: 'Haryana', lat: 29.6857, lon: 76.9905, agroZone: 'Indo-Gangetic Wheat-Paddy Zone' },
  { district: 'Anand', state: 'Gujarat', lat: 22.5645, lon: 72.9289, agroZone: 'Middle Gujarat Dairy-Tobacco-Banana Zone' },
  { district: 'Rajkot', state: 'Gujarat', lat: 22.3039, lon: 70.8022, agroZone: 'Saurashtra Groundnut-Cotton Zone' },
  { district: 'Guntur', state: 'Andhra Pradesh', lat: 16.3067, lon: 80.4365, agroZone: 'Krishna Delta Chilli-Cotton Zone' },
  { district: 'Warangal', state: 'Telangana', lat: 17.9689, lon: 79.5941, agroZone: 'Telangana Cotton-Paddy-Turmeric Zone' },
  { district: 'Belagavi', state: 'Karnataka', lat: 15.8497, lon: 74.4977, agroZone: 'Northern Dry Sugarcane-Pulse Zone' },
  { district: 'Thanjavur', state: 'Tamil Nadu', lat: 10.787, lon: 79.1378, agroZone: 'Cauvery Delta Paddy-Pulse Zone' },
  { district: 'Varanasi', state: 'Uttar Pradesh', lat: 25.3176, lon: 82.9739, agroZone: 'Eastern Plain Rice-Vegetable Zone' },
  { district: 'Jaipur', state: 'Rajasthan', lat: 26.9124, lon: 75.7873, agroZone: 'Semi-Arid Eastern Bajra-Mustard Zone' },
  { district: 'Patna', state: 'Bihar', lat: 25.5941, lon: 85.1376, agroZone: 'Middle Gangetic Maize-Pulse Zone' },
];

export function resolveDistrictCoords(district: string, state: string): DistrictGeo {
  const normD = district.trim().toLowerCase();
  const normS = state.trim().toLowerCase();
  const exact = INDIAN_DISTRICT_COORDS.find(
    (d) => d.district.toLowerCase() === normD || (normD && d.district.toLowerCase().includes(normD))
  );
  if (exact) return exact;
  const byStateGeo = INDIA_STATE_COORDS.find((s) => s.state.toLowerCase() === normS);
  if (byStateGeo) {
    return {
      district: district || byStateGeo.state,
      state: byStateGeo.state,
      lat: byStateGeo.lat,
      lon: byStateGeo.lon,
      agroZone: byStateGeo.agroZone,
    };
  }
  return {
    district: district || 'Nagpur',
    state: state || 'Maharashtra',
    lat: 21.1458,
    lon: 79.0882,
    agroZone: 'Indian Mixed Agro-Climatic Region',
  };
}

export function getDemoDiagnosisResult(lang: SupportedLanguage, district: string, state: string): CropDiagnosisResult {
  const isHi = lang === 'hi';
  const isMr = lang === 'mr';
  return {
    analysisMode: 'demo_sample',
    modelUsed: 'Demonstration Sample (ICAR Cotton Reference Case)',
    identifiedCrop: isMr ? 'कापूस (Cotton - Gossypium hirsutum)' : isHi ? 'कपास (Cotton - Gossypium hirsutum)' : 'Cotton (Gossypium hirsutum)',
    cropIdentificationConfidence: 'high',
    visibleSymptoms: isMr
      ? [
          'खालच्या व मधल्या पानांवर फिकट पिवळसर छटा व शिरांमधील पिवळेपणा',
          'काही पानांवर लहान तपकिरी ठिपके (Alternaria / Cercospora सारखे लक्षण)',
          'रोपांची वाढ तुलनेने मंद दिसत आहे',
        ]
      : isHi
      ? [
          'निचली और मध्य पत्तियों पर हल्का पीलापन तथा नसों के बीच पीलापन',
          'कुछ पत्तियों पर छोटे भूरे धब्बे (Alternaria / Cercospora जैसे लक्षण)',
          'पौधों की बढ़वार अपेक्षाकृत धीमी दिखाई दे रही है',
        ]
      : [
          'Mild chlorosis (yellowing) across lower-to-mid canopy leaves with subtle interveinal mottling',
          'Scattered small circular tan-brown necrotic leaf spots with darker margins',
          'Slightly stunted vegetative vigor reported by the farmer',
        ],
    possibleCauses: [
      {
        cause: isMr
          ? 'नायट्रोजन किंवा मॅग्नेशियम कमतरतेसह सुरुवातीचा बुरशीजन्य पानठिपका (Alternaria leaf spot)'
          : isHi
          ? 'नाइट्रोजन या मैग्नीशियम की कमी के साथ शुरुआती फफूंद पत्ता धब्बा (Alternaria leaf spot)'
          : 'Early-stage Alternaria / Cercospora foliar leaf spot compounded by Nitrogen or Magnesium deficiency',
        likelihood: 'likely',
        evidenceStatus: 'established_agronomy',
      },
      {
        cause: isMr
          ? 'पाण्याचा ताण किंवा मुळांजवळ अतिरिक्त ओलावा (निचरा कमी असल्यास)'
          : isHi
          ? 'जड़ों के पास जलभराव या सिंचाई असंतुलन से पोषक तत्व अवशोषण में बाधा'
          : 'Root-zone moisture stress or temporary waterlogging impairing nutrient uptake',
        likelihood: 'possible',
        evidenceStatus: 'field_hypothesis',
      },
    ],
    confidenceLevel: 'moderate',
    uncertaintyExplanation: isMr
      ? 'फक्त पानांच्या छायाचित्रावरून अचूक पोषकद्रव्य पातळी किंवा बुरशीची प्रजाती १००% निश्चित करता येत नाही. माती परीक्षण व शेतातील निचरा स्थिती तपासणे आवश्यक आहे.'
      : isHi
      ? 'केवल पत्ती की तस्वीर से सटीक पोषक स्तर या फफूंद की प्रजाति की 100% पुष्टि नहीं की जा सकती। मिट्टी जांच और खेत में जल निकासी की स्थिति देखना जरूरी है।'
      : 'Photographic inspection alone cannot distinguish between nutrient deficiency chlorosis and secondary fungal spotting with 100% certainty without checking soil pH/NPK and underside pest presence.',
    missingInformation: [
      'Crop age in days after sowing (DAS) and cotton variety/hybrid',
      'Recent rainfall or irrigation frequency in the last 10 days',
      'Inspection of leaf undersides for sucking pests (jassids/aphids/whitefly)',
      'Soil pH and available Nitrogen/Magnesium test values',
    ],
    recommendedTestsOrObservations: [
      'Check leaf undersides early morning with a hand lens for green jassids or whiteflies',
      'Inspect soil moisture at 15 cm root depth for waterlogging or hardpan compaction',
      'Submit a composite topsoil sample (0–15 cm) to nearest Krishi Vigyan Kendra (KVK) soil lab',
    ],
    solutionA: {
      label: 'Solution A',
      category: 'Immediate Low-Cost Agronomy & Hygiene',
      title: isMr
        ? 'शेतातील निचरा सुधारणा, रोगट पाने काढणे व सेंद्रिय पोषण व्यवस्थापन'
        : isHi
        ? 'खेत में जल निकासी सुधार, संक्रमित पत्तियां हटाना और जैविक पोषण प्रबंधन'
        : 'Field Drainage Correction, Phytosanitation & Organic Micronutrient Support',
      whatToDo: isMr
        ? 'अतिरिक्त पाणी शेताबाहेर काढा, गंभीर ठिपके असलेली खालची पाने काढून नष्ट करा आणि केव्हीके (KVK) सल्ल्यानुसार पालापाचोळा आच्छादन व शेणखत/गांडूळखत द्या.'
        : isHi
        ? 'खेत से अतिरिक्त पानी निकालें, अधिक धब्बे वाली निचली पत्तियां हटाकर नष्ट करें, और KVK सलाह के अनुसार केंचुआ खाद/गोबर की खाद व मल्चिंग अपनाएं।'
        : 'Clear field drainage furrows immediately, prune and bury heavily spotted lower leaves away from the field, and apply well-decomposed vermicompost/FYM around the root zone with crop-residue mulching.',
      whyItWorks:
        'Removing lower infected foliage slows fungal spore spread in humid canopies, while improving root aeration restores Nitrogen and Magnesium uptake naturally.',
      implementationSteps: [
        'Walk field rows and clear blocked drainage channels so rainwater does not stagnate around cotton stems.',
        'Collect heavily spotted lower leaves in a bag and bury or compost them off-plot (do not leave on bunds).',
        'Check undersides of 10 random leaves; if sucking pests are present, install yellow sticky traps (6–8 per acre).',
        'Consult local KVK for verified foliar nutrition or neem-based spray compatibility before spraying.',
      ],
      estimatedCostInr: 'INR 450 - 900 per acre',
      requiredMaterials: [
        'Hand hoe / spade for drainage furrows',
        'Yellow sticky traps (6–8/acre) if sucking pests seen',
        'Well-decomposed vermicompost or FYM (locally sourced)',
      ],
      expectedBenefits: 'Slows leaf spot progression within 7–10 days and improves root oxygenation without chemical expenditure.',
      timeRequired: '1–2 days labor; visual recovery visible in 10–14 days',
      potentialRisks: 'Insufficient alone if severe fungal blight or acute soil Nitrogen/Zinc deficiency exists.',
      localAvailability: `Available locally in villages across ${district || 'your district'}, ${state || 'India'} and KVK input centres.`,
      references: [
        'ICAR-Central Institute for Cotton Research (CICR), Nagpur — Integrated Crop & Disease Management Advisory',
        'State Agricultural University (SAU) Package of Practices for Rainfed/Irrigated Cotton',
      ],
    },
    solutionB: {
      label: 'Solution B',
      category: 'Scientific Soil-Test Guided & Targeted IPM Intervention',
      title: isMr
        ? 'माती परीक्षण आधारित खत सुधारणा व KVK प्रमाणित एकात्मिक कीड-रोग नियंत्रण'
        : isHi
        ? 'मिट्टी जांच आधारित पोषण सुधार एवं KVK प्रमाणित समेकित रोग-कीट प्रबंधन (IPM)'
        : 'Soil-Test Guided Nutrient Correction & KVK-Approved Targeted IPM',
      whatToDo: isMr
        ? 'जवळच्या केव्हीके किंवा कृषी सेवा केंद्रातील तज्ज्ञांकडून पानांची तपासणी करून माती अहवालानुसार आवश्यक मुख्य व सूक्ष्म अन्नद्रव्ये आणि शिफारस केलेले जैविक/रासायनिक उपाय वापरा.'
        : isHi
        ? 'निकटतम KVK या कृषि विज्ञान अधिकारी से पत्तियों की जांच कराकर मिट्टी रिपोर्ट के अनुसार आवश्यक पोषक तत्व और अनुमोदित जैविक/रासायनिक नियंत्रण अपनाएं।'
        : 'Confirm whether yellowing is N/Mg/Zn deficiency via KVK rapid soil testing, then apply KVK-prescribed balanced nutrients and CIBRC-approved bio-fungicide (e.g., Trichoderma / Pseudomonas) or targeted fungicide only if disease crosses Economic Threshold Level (ETL).',
      whyItWorks:
        'Targets the exact limiting nutrient or pathogen instead of blind spraying, preventing unnecessary pesticide expense and resistance buildup.',
      implementationSteps: [
        'Take 4–5 affected leaves and a soil sample bag to the nearest Krishi Vigyan Kendra (KVK) or State Soil Testing Lab.',
        'Verify whether foliar symptoms exceed Economic Threshold Level (ETL) before using any chemical fungicide.',
        'Apply only CIBRC-approved label-dose sprays or soil amendments recommended by your local Agronomist.',
        'Record treatment date and check new leaf emergence after 12 days via FarmSetu feedback.',
      ],
      estimatedCostInr: 'INR 1,100 - 2,200 per acre (depending on lab-confirmed need)',
      requiredMaterials: [
        'Soil testing kit / KVK lab analysis (often free under Soil Health Card)',
        'KVK-recommended bio-control agent or balanced foliar/soil amendment',
      ],
      expectedBenefits: 'Prevents yield loss by correcting verified deficiencies and protecting boll formation stage.',
      timeRequired: '2–4 days for KVK test + application; 2 weeks recovery monitoring',
      potentialRisks: 'Do NOT mix multiple chemical pesticides or foliar fertilizers without jar compatibility test and KVK guidance.',
      localAvailability: `Available at District KVKs, FPO agro-centres, and licensed agri-dealers in ${district || 'your district'}.`,
      references: [
        'DAC&FW Soil Health Card Reference Thresholds',
        'CIBRC (Central Insecticides Board & Registration Committee) Approved Cotton Guidelines',
      ],
    },
    recommendedOption: 'solution_a',
    recommendationReason:
      'Start immediately with low-cost drainage, leaf sanitation, and sticky-trap monitoring (Solution A), while taking a sample to KVK for soil/pathology confirmation (Solution B) before purchasing chemical sprays.',
    safetyNotice:
      'Agricultural Safety Notice: FarmSetu does not prescribe unverified pesticide chemical dosages. Always follow CIBRC label instructions, avoid mixing incompatible chemicals, and verify threshold levels with a KVK officer.',
    kvkConsultationRequired: true,
    kvkGuidance: `Recommended to consult ${district || 'your district'} Krishi Vigyan Kendra (KVK) if leaf spots spread above 20% of upper canopy or if bolls begin shedding.`,
    category: 'crop_disease',
    primaryIssueShort: 'Cotton foliar yellowing & early leaf spot (sample case)',
    success: true,
    crop_name: isMr ? 'कापूस (Cotton - Gossypium hirsutum)' : isHi ? 'कपास (Cotton - Gossypium hirsutum)' : 'Cotton (Gossypium hirsutum)',
    image_observations: isMr
      ? [
          'खालच्या व मधल्या पानांवर फिकट पिवळसर छटा व शिरांमधील पिवळेपणा',
          'काही पानांवर लहान तपकिरी ठिपके (Alternaria / Cercospora सारखे लक्षण)',
        ]
      : isHi
      ? [
          'निचली और मध्य पत्तियों पर हल्का पीलापन तथा नसों के बीच पीलापन',
          'कुछ पत्तियों पर छोटे भूरे धब्बे (Alternaria / Cercospora जैसे लक्षण)',
        ]
      : [
          'Mild chlorosis across lower-to-mid canopy leaves with subtle interveinal mottling',
          'Scattered small circular tan-brown necrotic leaf spots with darker margins',
        ],
    possible_problems: [
      {
        name: 'Early Alternaria / Cercospora foliar leaf spot with N/Mg deficiency',
        confidence: 'moderate',
        reason: 'Small circular spots combined with lower canopy chlorosis.',
      },
      {
        name: 'Root-zone moisture stress or temporary waterlogging',
        confidence: 'low',
        reason: 'Poor drainage reduces nutrient absorption in black cotton soils.',
      },
    ],
    additional_information_needed: [
      'Crop age in days after sowing (DAS) and cotton variety/hybrid',
      'Inspection of leaf undersides for sucking pests (jassids/whitefly)',
      'Soil pH and available Nitrogen/Magnesium test values',
    ],
    solutions: [
      {
        title: isMr
          ? 'शेतातील निचरा सुधारणा, रोगट पाने काढणे व सेंद्रिय पोषण व्यवस्थापन'
          : isHi
          ? 'खेत में जल निकासी सुधार, संक्रमित पत्तियां हटाना और जैविक पोषण प्रबंधन'
          : 'Field Drainage Correction, Phytosanitation & Organic Micronutrient Support',
        steps: [
          'Clear blocked drainage channels along cotton rows.',
          'Collect and bury heavily spotted lower leaves away from bunds.',
          'Install 6–8 yellow sticky traps/acre if sucking pests are present.',
        ],
        required_materials: ['Hand hoe / spade', 'Yellow sticky traps', 'Well-decomposed vermicompost/FYM'],
        estimated_cost_inr: 'INR 450 - 900 per acre',
        benefits: ['Slows leaf spot progression within 7–10 days', 'Improves root oxygenation naturally'],
        risks: ['Insufficient alone if severe blight or acute NPK deficiency exists'],
        time_required: '1–2 days labor; visual recovery in 10–14 days',
      },
      {
        title: isMr
          ? 'माती परीक्षण आधारित खत सुधारणा व KVK प्रमाणित एकात्मिक कीड-रोग नियंत्रण'
          : isHi
          ? 'मिट्टी जांच आधारित पोषण सुधार एवं KVK प्रमाणित समेकित रोग-कीट प्रबंधन (IPM)'
          : 'Soil-Test Guided Nutrient Correction & KVK-Approved Targeted IPM',
        steps: [
          'Take 4–5 affected leaves and topsoil sample to nearest KVK lab.',
          'Verify Economic Threshold Level (ETL) before any chemical spray.',
          'Apply only CIBRC-approved label-dose sprays or soil amendments guided by KVK.',
        ],
        required_materials: ['KVK soil/pathology test', 'KVK-recommended bio-control or nutrient amendment'],
        estimated_cost_inr: 'INR 1,100 - 2,200 per acre',
        benefits: ['Targets exact limiting nutrient or pathogen', 'Prevents unnecessary pesticide expense'],
        risks: ['Do not mix incompatible chemical sprays without jar test and KVK guidance'],
        time_required: '2–4 days for KVK test + application',
      },
    ],
    expert_verification_required: true,
    references: [
      'ICAR-Central Institute for Cotton Research (CICR), Nagpur — Integrated Crop & Disease Management Advisory',
      'DAC&FW Soil Health Card Reference Thresholds',
    ],
    summary: isMr
      ? 'कापसाच्या पानांवर सुरुवातीचा पानठिपका व नत्र/मॅग्नेशियम कमतरतेची लक्षणे दिसतात. शेतातील निचरा सुधारून व केव्हीके सल्ल्याने माती तपासणी करणे सुरक्षित ठरेल.'
      : isHi
      ? 'कपास की पत्तियों पर शुरुआती पत्ता धब्बा और नाइट्रोजन/मैग्नीशियम की कमी के संकेत हैं। जल निकासी सुधारें और सटीक पुष्टि के लिए नजदीकी KVK से सलाह लें।'
      : 'Cotton foliage shows early leaf spotting and mild chlorosis. Because visual symptoms overlap with nutrient stress, start low-cost drainage and leaf sanitation while confirming with your local KVK.',
  };
}

export function getDemoReportResult(
  reportType: 'soil' | 'water',
  lang: SupportedLanguage,
  district: string,
  state: string
): ReportAnalysisResult {
  if (reportType === 'water') {
    return {
      analysisMode: 'demo_sample',
      modelUsed: 'Demonstration Sample (ICAR Irrigation Water Standard)',
      reportType: 'water',
      extractedParameters: [
        { parameter: 'Water pH', measuredValue: '7.9', unit: 'pH units', icarReferenceRange: '6.5 - 8.4', status: 'optimal', simpleExplanation: 'Within safe range for most Indian field crops.' },
        { parameter: 'Electrical Conductivity (EC)', measuredValue: '1.65', unit: 'dS/m', icarReferenceRange: '< 0.75 (Optimal), > 2.25 (High)', status: 'high', simpleExplanation: 'Moderately saline water; prolonged flood irrigation may build salts in topsoil.' },
        { parameter: 'TDS', measuredValue: '1,056', unit: 'mg/L', icarReferenceRange: '< 500', status: 'high', simpleExplanation: 'Moderate dissolved salt load; drip irrigation needs periodic flushing.' },
        { parameter: 'SAR', measuredValue: '8.4', unit: 'meq/L ratio', icarReferenceRange: '< 10', status: 'optimal', simpleExplanation: 'Sodium hazard is currently below critical threshold.' },
        { parameter: 'RSC', measuredValue: '1.8', unit: 'meq/L', icarReferenceRange: '< 1.25', status: 'high', simpleExplanation: 'Marginal carbonate alkalinity; monitor soil hardening over seasons.' },
        { parameter: 'Chloride (Cl)', measuredValue: '5.2', unit: 'meq/L', icarReferenceRange: '< 4.0', status: 'high', simpleExplanation: 'Slightly elevated; sensitive fruit crops may show leaf-edge burn.' },
        { parameter: 'Sodium (Na)', measuredValue: 'Not tested in sample report', unit: 'meq/L', icarReferenceRange: '< 3.0', status: 'not_tested', simpleExplanation: 'Not measured in this sample report; never assumed.' },
        { parameter: 'Boron (B)', measuredValue: 'Not tested in sample report', unit: 'ppm', icarReferenceRange: '< 0.7', status: 'not_tested', simpleExplanation: 'Not measured in this sample report; test if growing pulses or citrus.' },
      ],
      missingParameters: ['Sodium (Na)', 'Boron (B)'],
      overallHealthSummary: 'Moderately Saline / Marginal RSC Irrigation Water (Usable with Management)',
      simpleLocalExplanation:
        lang === 'mr'
          ? 'हे पाणी मध्यम क्षारयुक्त (EC 1.65 dS/m) आहे. सतत पाटपाणी दिल्यास जमिनीत क्षार वाढू शकतात, त्यामुळे ठिबक सिंचन व सेंद्रिय खत वापरणे उपयुक्त ठरेल.'
          : lang === 'hi'
          ? 'यह सिंचाई जल मध्यम रूप से लवणीय (EC 1.65 dS/m) है। लगातार बाढ़ सिंचाई से मिट्टी में नमक जमा हो सकता है, इसलिए ड्रिप सिंचाई और जैविक खाद का उपयोग लाभकारी होगा।'
          : 'This borewell/canal sample shows moderate salinity (EC 1.65 dS/m) and marginal RSC. Usable for tolerant crops if paired with organic matter and careful leaching.',
      suitableCrops: ['Cotton', 'Barley', 'Mustard', 'Sorghum (Jowar)', 'Pearl Millet (Bajra)', 'Pomegranate (with drip flushing)'],
      improvementPlan: {
        immediateSolutionA: {
          label: 'Solution A',
          category: 'Low-Cost Irrigation & Organic Buffering',
          title: 'Alternate Rainwater/Freshwater Blending & Organic Mulching',
          whatToDo: 'Blend saline borewell water with farm-pond rainwater when available, apply crop-residue mulch to reduce evaporation, and avoid midday sprinkler irrigation.',
          whyItWorks: 'Reducing soil evaporation slows salt accumulation in the top root zone, while organic matter buffers sodium crusting.',
          implementationSteps: [
            'Spread dry crop residue mulch between rows to cut surface evaporation by 30–40%.',
            'Irrigate in early morning or evening hours rather than hot afternoons.',
            'Where drip is used, flush lateral lines with clean water every 15 days to avoid salt clogging.',
          ],
          estimatedCostInr: 'INR 500 - 1,200 per acre',
          requiredMaterials: ['Crop residue / straw mulch', 'Drip flush valve (if drip installed)'],
          expectedBenefits: 'Protects young seedlings from salt burn and saves 20–30% water.',
          timeRequired: 'Immediate implementation',
          potentialRisks: 'Does not permanently lower high RSC if borewell salinity worsens in peak summer.',
          localAvailability: `Standard farm materials in ${district || 'your district'}, ${state || 'India'}.`,
          references: ['ICAR-CSSRI (Central Soil Salinity Research Institute), Karnal — Saline Water Irrigation Guidelines'],
        },
        scientificSolutionB: {
          label: 'Solution B',
          category: 'Gypsum Amendment & Salt-Leaching Protocol',
          title: 'Lab-Guided Gypsum Tank Passing & Salt-Tolerant Crop Rotation',
          whatToDo: 'Have KVK/soil lab calculate exact agricultural gypsum requirement based on RSC (1.8 meq/L) and pass water over gypsum bags or apply soil gypsum before monsoon.',
          whyItWorks: 'Calcium from gypsum displaces harmful sodium and neutralises bicarbonates in marginal RSC water.',
          implementationSteps: [
            'Request exact gypsum requirement calculation from District Soil/Water Testing Lab.',
            'Place perforated gypsum bags in the irrigation channel or apply prescribed gypsum before pre-monsoon ploughing.',
            'Re-test water EC/RSC and Boron after 6 months.',
          ],
          estimatedCostInr: 'INR 1,800 - 3,500 per acre (subsidised gypsum often available via state dept)',
          requiredMaterials: ['Agricultural grade Gypsum (purity verified)', 'Pre-monsoon soil test'],
          expectedBenefits: 'Prevents long-term soil sodicity and preserves soil permeability.',
          timeRequired: '1 cropping season',
          potentialRisks: 'Do not over-apply gypsum without verifying Calcium and Boron levels.',
          localAvailability: `State Agriculture Department / KVK centres in ${district || 'your district'}.`,
          references: ['ICAR-CSSRI Karnal Technical Bulletin on RSC Water Management'],
        },
      },
      longTermPlan: [
        'Construct or maintain a farm rainwater harvesting pit to recharge borewell and dilute groundwater salinity.',
        'Incorporate green manure (Dhaincha / Sunhemp) before monsoon to improve natural drainage.',
        'Re-test Sodium and Boron specifically before planting sensitive horticulture crops.',
      ],
      safetyAndLabNotice: 'Missing parameters (Sodium, Boron) were not measured in this sample and are never assumed. Consult your local KVK water lab for exact gypsum dosing.',
    };
  }

  return {
    analysisMode: 'demo_sample',
    modelUsed: 'Demonstration Sample (ICAR Soil Health Card Standard)',
    reportType: 'soil',
    extractedParameters: [
      { parameter: 'Soil pH', measuredValue: '7.8', unit: 'pH units', icarReferenceRange: '6.5 - 7.5', status: 'high', simpleExplanation: 'Slightly alkaline; common in black cotton soils, may reduce Zinc and Iron uptake.' },
      { parameter: 'Electrical Conductivity (EC)', measuredValue: '0.42', unit: 'dS/m', icarReferenceRange: '< 1.0', status: 'optimal', simpleExplanation: 'No soil salinity stress detected.' },
      { parameter: 'Organic Carbon (OC)', measuredValue: '0.38', unit: '%', icarReferenceRange: '0.50 - 0.75', status: 'low', simpleExplanation: 'Low organic matter; soil holds less moisture and beneficial microbes.' },
      { parameter: 'Available Nitrogen (N)', measuredValue: '198', unit: 'kg/ha', icarReferenceRange: '280 - 560', status: 'low', simpleExplanation: 'Deficient; crops may show pale green leaves and slow early growth.' },
      { parameter: 'Available Phosphorus (P)', measuredValue: '16.4', unit: 'kg/ha', icarReferenceRange: '10 - 25', status: 'optimal', simpleExplanation: 'Adequate phosphorus for root development.' },
      { parameter: 'Available Potassium (K)', measuredValue: '245', unit: 'kg/ha', icarReferenceRange: '110 - 280', status: 'optimal', simpleExplanation: 'Sufficient potassium for drought resilience.' },
      { parameter: 'Available Zinc (Zn)', measuredValue: '0.41', unit: 'ppm', icarReferenceRange: '0.6 - 1.2', status: 'low', simpleExplanation: 'Deficient; zinc shortage stunts tillering and boll/grain filling.' },
      { parameter: 'Available Sulphur (S)', measuredValue: 'Not tested in sample report', unit: 'ppm', icarReferenceRange: '10 - 20', status: 'not_tested', simpleExplanation: 'Not tested in this report; never assumed.' },
      { parameter: 'Soil Texture', measuredValue: 'Clay Loam (Medium Black)', unit: 'class', icarReferenceRange: 'Loam / Clay Loam', status: 'optimal', simpleExplanation: 'Good moisture retention; ensure surface drainage during heavy rain.' },
    ],
    missingParameters: ['Available Sulphur (S)', 'Available Boron (B)'],
    overallHealthSummary: 'Low Organic Carbon, Low Nitrogen, Slightly Alkaline pH, Zinc Deficient',
    simpleLocalExplanation:
      lang === 'mr'
        ? 'मातीत सेंद्रिय कर्ब (0.38%), नत्र (Nitrogen) आणि जस्त (Zinc) कमी आहे, तर स्फुरद व पालाश पुरेसे आहेत. उगाच डीएपी/पालाशवर खर्च न करता शेणखत, हिरवळीचे खत व केव्हीके सल्ल्यानुसार झिंक देणे फायदेशीर ठरेल.'
        : lang === 'hi'
        ? 'मिट्टी में जैविक कार्बन (0.38%), नाइट्रोजन और जिंक की कमी है, जबकि फास्फोरस और पोटाश पर्याप्त हैं। अनावश्यक DAP/पोटाश पर खर्च बचाने के लिए गोबर की खाद, हरी खाद और KVK सलाह से जिंक का उपयोग करें।'
        : 'Phosphorus and Potassium are already adequate—avoid unnecessary DAP/MOP spending. Focus on boosting Organic Carbon (0.38%), Nitrogen, and Zinc.',
    suitableCrops: ['Soybean + Pigeonpea (Tur) Intercrop', 'Cotton', 'Bengal Gram (Chana)', 'Sorghum', 'Safflower'],
    improvementPlan: {
      immediateSolutionA: {
        label: 'Solution A',
        category: 'Low-Cost Organic Carbon & Nitrogen Building',
        title: 'Compost Enriched with Biofertilizers & Green Manuring',
        whatToDo: 'Apply 2–3 tonnes/acre well-rotted FYM or vermicompost before sowing and treat pulse/soybean seeds with Rhizobium + PSB biofertilizers.',
        whyItWorks: 'Directly lifts low Organic Carbon (0.38%), feeds soil microbes, and fixes atmospheric nitrogen cheaply via root nodules.',
        implementationSteps: [
          'Purchase KVK/SAU-certified Rhizobium and Phosphate Solubilizing Bacteria (PSB) packets.',
          'Treat seeds in shade 1 hour before sowing.',
          'Incorporate decomposed farmyard manure or crop compost into the top 15 cm soil.',
        ],
        estimatedCostInr: 'INR 800 - 1,600 per acre',
        requiredMaterials: ['Well-decomposed FYM/vermicompost', 'SAU/KVK Rhizobium & PSB biofertilizer'],
        expectedBenefits: 'Reduces synthetic urea need by 20–25% and improves soil water holding.',
        timeRequired: 'Pre-sowing (1–2 days); cumulative benefit over 1–2 seasons',
        potentialRisks: 'Uncomposted raw manure can attract white grubs or termites—ensure full decomposition.',
        localAvailability: `Available at KVKs and rural FPO outlets in ${district || 'your district'}, ${state || 'India'}.`,
        references: ['ICAR-Indian Institute of Soil Science (IISS), Bhopal — Soil Organic Carbon Restoration Guidelines'],
      },
      scientificSolutionB: {
        label: 'Solution B',
        category: 'Precision Soil Health Card Fertilisation',
        title: 'Targeted Zinc Correction & Split Nitrogen (Skipping Excess P & K)',
        whatToDo: 'Follow State Soil Health Card prescription: skip extra Phosphorus/Potassium basal doses (already optimal), and apply KVK-recommended Zinc Sulphate with organic manure plus split Nitrogen.',
        whyItWorks: 'Zinc deficiency (0.41 ppm) limits enzyme activity and Nitrogen utilization; skipping unnecessary P/K saves fertilizer cost.',
        implementationSteps: [
          'Show your Soil Health Card to your nearest KVK agronomist for crop-specific NPK + Zinc dose.',
          'Mix recommended Zinc source with moist compost for 48 hours before soil application (never mix directly with phosphatic fertilizers).',
          'Apply Nitrogen in 2–3 split doses matched to crop growth stages instead of one heavy basal dose.',
        ],
        estimatedCostInr: 'INR 1,200 - 2,000 per acre (net savings vs blind DAP/MOP use)',
        requiredMaterials: ['Soil Health Card recommendation', 'Certified Zinc amendment', 'Compost carrier'],
        expectedBenefits: 'Saves INR 1,500–2,500/acre on redundant P/K fertilizers while correcting Zinc hunger.',
        timeRequired: 'At sowing & top-dressing stages',
        potentialRisks: 'Never mix Zinc directly with DAP/SSP in the same hopper; causes insoluble precipitation.',
        localAvailability: `Licensed agri-inputs & KVK outlets in ${district || 'your district'}.`,
        references: ['Department of Agriculture & Farmers Welfare — Soil Health Card Scheme Nutrient Norms'],
      },
    },
    longTermPlan: [
      'Rotate deep-rooted pulses (Tur/Chana) with cotton or cereals every alternate season.',
      'Practice zero-burning of crop stubble; shred and incorporate with decomposer.',
      'Re-test soil every 2 years to track Organic Carbon recovery above 0.50%.',
    ],
    safetyAndLabNotice: 'Missing parameters (Sulphur, Boron) were not tested in this sample and are never estimated. Follow exact KVK-calculated fertilizer quantities.',
  };
}

export function getDemoCropDiscoveryResult(
  lang: SupportedLanguage,
  district: string,
  state: string
): CropDiscoveryResult {
  const isMr = lang === 'mr';
  const isHi = lang === 'hi';
  return {
    analysisMode: 'demo_sample',
    modelUsed: 'Demonstration Sample (ICAR Regional Opportunity Matrix)',
    regionalContext: isMr
      ? `${district || 'Nagpur'}, ${state || 'Maharashtra'} साठी नमुना पीक विविधता पर्याय (मध्यम काळी जमीन व हंगामी सिंचन). बाजारभाव हंगामानुसार बदलू शकतात.`
      : isHi
      ? `${district || 'Nagpur'}, ${state || 'Maharashtra'} के लिए नमूना फसल विविधीकरण विकल्प (मध्यम काली मिट्टी व मौसमी सिंचाई)। मंडी भाव मौसम के अनुसार बदल सकते हैं।`
      : `Sample diversification options tailored for ${district || 'Nagpur'}, ${state || 'Maharashtra'} (medium black soil, seasonal irrigation). Market prices vary by mandi and season.`,
    opportunities: [
      {
        name: isMr
          ? 'हळद + तूर / शेवगा आंतरपीक पद्धती'
          : isHi
          ? 'हल्दी + अरहर (तूर) / सहजन अंतर्वर्ती खेती'
          : 'Turmeric + Pigeonpea (Tur) / Drumstick Agroforestry Intercrop',
        category: 'Intercropping',
        cropDuration: isMr ? '८-९ महिने (हळद), ५-६ महिने (तूर)' : isHi ? '8-9 माह (हल्दी), 5-6 माह (अरहर)' : '8–9 months (Turmeric), 5–6 months (Tur)',
        estimatedCultivationCostInr: 'INR 45,000 - 65,000 per acre (seed rhizomes are primary cost)',
        waterRequirement: isMr ? 'मध्यम; ठिबक सिंचन व गादीवाफ्यावर उत्तम' : isHi ? 'मध्यम; ड्रिप सिंचाई और उठी हुई क्यारी में बेहतर' : 'Moderate; performs best with micro-drip and raised beds',
        soilSuitability: isMr ? 'पाण्याचा चांगला निचरा होणारी मध्यम काळी किंवा पोयट्याची जमीन' : isHi ? 'अच्छी जल निकासी वाली दोमट या मध्यम काली मिट्टी' : 'Well-drained loamy or medium black soil without waterlogging',
        potentialBuyers: 'Regional APMC spice mandis (Sangli/Nizamabad/Erode traders), FPO collectives, spice processors',
        processingOpportunities: isMr ? 'सौर वाळवणूक, पॉलिशिंग व हळद पावडर पॅकिंगमुळे २५-४०% अधिक दर मिळतो' : isHi ? 'सोलर सुखाना, पॉलिशिंग और हल्दी पाउडर पैकिंग से 25-40% अतिरिक्त मूल्य मिलता है' : 'Solar boiling, polishing, and turmeric powder packaging adds 25–40% value over raw rhizomes',
        marketRisks: 'Rhizome rot in poorly drained clay soils; price swings across harvest seasons—no guaranteed minimum return.',
        agronomicNotes: 'Select high-curcumin ICAR-IISR varieties (e.g., IISR Pragati) sourced from certified disease-free seed nurseries.',
      },
      {
        name: isMr ? 'गवती चहा (Lemongrass) — सुगंधी वनस्पती' : isHi ? 'लेमनग्रास (गंधतृण) — सुगंधित फसल' : 'Lemongrass (Cymbopogon flexuosus) — Aromatic Plant',
        category: 'Medicinal & Aromatic',
        cropDuration: 'Perennial (3–4 harvests/year for 4–5 years)',
        estimatedCultivationCostInr: 'INR 18,000 - 28,000 per acre (Year 1 slips)',
        waterRequirement: 'Low to Moderate (survives dry spells; 4–6 irrigations in summer)',
        soilSuitability: 'Marginal, light-to-medium soils; tolerates mild alkalinity',
        potentialBuyers: 'Essential oil distillers, Ayurvedic & cosmetic manufacturers, CSIR-CIMAP Aroma Mission clusters',
        processingOpportunities: 'Community steam distillation unit produces lemongrass essential oil (easy storage, non-perishable)',
        marketRisks: 'Requires guaranteed access to a nearby steam distillation unit within 15–20 km before planting.',
        agronomicNotes: 'Unpalatable to stray cattle and wild boar, reducing crop-protection losses.',
      },
      {
        name: isMr ? 'अश्वगंधा — कोरडवाहू औषधी पीक' : isHi ? 'अश्वगंधा — कम पानी वाली औषधीय फसल' : 'Ashwagandha (Withania somnifera) — Medicinal Dryland Crop',
        category: 'Medicinal & Aromatic',
        cropDuration: '150–170 days (Late Kharif / Rabi)',
        estimatedCultivationCostInr: 'INR 10,000 - 16,000 per acre',
        waterRequirement: 'Very Low (1–2 protective irrigations)',
        soilSuitability: 'Sandy loam to light black soil with good drainage (pH 7.0–8.0)',
        potentialBuyers: 'Neemuch / Indore medicinal mandis, National Medicinal Plants Board (NMPB) buyers, Ayurvedic processors',
        processingOpportunities: 'Grading dried roots by thickness and moisture-proof bagging before mandi sale',
        marketRisks: 'Demand and prices fluctuate; secure buyer/FPO linkage before scaling beyond 0.5–1 acre trial.',
        agronomicNotes: 'Ideal low-input crop for rainfed tracts where cotton/soybean yields suffer in deficit monsoon years.',
      },
      {
        name: isMr ? 'पिकांच्या काडी-कचऱ्यापासून मशरूम व ब्रिकेटिंग युनिट' : isHi ? 'फसल अवशेष ब्रिकेटिंग एवं ऑयस्टर मशरूम इकाई' : 'Cotton-Stalk / Crop-Residue Briquetting & Mushroom Substrate Unit',
        category: 'Agri-Waste Business',
        cropDuration: 'Year-round post-harvest enterprise',
        estimatedCultivationCostInr: 'INR 25,000 - 80,000 (small shredder/oyster mushroom shed)',
        waterRequirement: 'Low (clean water for mushroom spawning / composting)',
        soilSuitability: 'Non-land-dependent farmyard micro-enterprise',
        potentialBuyers: 'Local vegetable markets (oyster mushroom), dairy farmers (enriched fodder), rural brick/boiler units',
        processingOpportunities: 'Converts zero-value cotton stalks or soybean straw into Oyster mushroom bags + spent mushroom compost',
        marketRisks: 'Oyster mushrooms are perishable unless solar-dried into mushroom powder; start with local buyer tie-up.',
        agronomicNotes: 'KVKs offer free 5-day training certificates for rural youth and women SHGs.',
      },
    ],
    riskDisclaimer: isMr
      ? 'फार्मसेतु बाजारभावाची किंवा नफ्याची हमी देत नाही. मोठ्या क्षेत्रावर लागवड करण्यापूर्वी ०.२५-०.५ एकरवर चाचणी घ्या व केव्हीके किंवा एफपीओशी संपर्क साधा.'
      : isHi
      ? 'फार्मसेतु मंडी भाव या मुनाफे की गारंटी नहीं देता है। बड़े क्षेत्र में बुवाई से पहले 0.25-0.5 एकड़ में परीक्षण करें और KVK या FPO से परामर्श लें।'
      : 'FarmSetu never guarantees market prices or profits. Start on a small trial plot (0.25–0.5 acre), verify buyer contracts, and consult your nearest KVK or FPO before shifting major acreage.',
  };
}
