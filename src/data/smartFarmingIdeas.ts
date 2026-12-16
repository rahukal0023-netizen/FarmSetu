import solarDripImg from '../assets/images/smart_solar_drip_1797398213354.jpg';
import vermicompostImg from '../assets/images/smart_vermicompost_soil_1797398213103.jpg';

export interface SmartFarmingIdea {
  id: string;
  title: string;
  category:
    | 'Irrigation & Solar'
    | 'Soil & Waste Recycling'
    | 'Organic & Natural'
    | 'Low-Cost Sensors & IoT'
    | 'Machinery & Post-Harvest'
    | 'Climate-Resilient Crops';
  smallholderPriority: 'High Priority (< INR 5,000)' | 'Medium Investment' | 'Community / FPO Shared';
  imageUrl?: string;
  summary: string;
  estimatedInvestmentInr: string;
  implementationSteps: string[];
  benefits: string[];
  limitations: string;
  potentialReturn: string;
  reference: string;
}

export const SMART_FARMING_IDEAS: SmartFarmingIdea[] = [
  {
    id: 'solar-micro-drip',
    title: 'Solar-Powered Portable Micro-Drip Kit',
    category: 'Irrigation & Solar',
    smallholderPriority: 'Medium Investment',
    imageUrl: solarDripImg,
    summary:
      'A 100W–300W solar panel paired with a 12V DC submersible pump and gravity tank feeding low-pressure drip lines for 0.5–1 acre vegetable or horticulture plots.',
    estimatedInvestmentInr: 'INR 14,000 - 24,000 (without subsidy; 55–80% state micro-irrigation subsidy often applicable)',
    implementationSteps: [
      'Elevate a 500–1,000L black water tank on a 1.5m brick/wood stand near the plot.',
      'Connect a compact 12V solar DC pump from farm pond or open well to fill the tank during peak sunlight.',
      'Run 16mm inline drip laterals with a simple screen filter along crop beds.',
    ],
    benefits: [
      'Cuts irrigation water consumption by 45–60% compared to furrow flooding.',
      'Zero diesel or daytime grid-power outage dependence.',
      'Enables precise fertigation with soluble bio-extracts.',
    ],
    limitations: 'Requires clean filtered water so drip emitters do not clog; battery-free direct solar pumping pauses on heavy overcast days.',
    potentialReturn: 'Payback typically within 1–2 vegetable seasons via diesel savings and higher fruit uniformity.',
    reference: 'PM-KUSUM & Per Drop More Crop (PDMC) Micro-Irrigation Norms',
  },
  {
    id: 'vermicompost-bed',
    title: 'HDPE Vermicompost & Crop-Waste Recycling Bed',
    category: 'Soil & Waste Recycling',
    smallholderPriority: 'High Priority (< INR 5,000)',
    imageUrl: vermicompostImg,
    summary:
      'Low-cost portable HDPE vermicompost beds (12x4x2 ft) turning farm weeds, soybean straw, and cattle dung into nutrient-rich humus and vermiwash in 55–65 days.',
    estimatedInvestmentInr: 'INR 2,200 - 4,000 per bed (HDPE sheet/bed + Eisenia fetida earthworms)',
    implementationSteps: [
      'Set up the bed under shade (tree canopy or thatch roof) on slightly sloped ground to drain vermiwash.',
      'Layer shredded dry crop residue (30%) with pre-cooled cow dung (70%) and keep moist (50–60% moisture).',
      'Release 1.5–2 kg earthworms per bed and harvest dark granular compost after 60 days.',
    ],
    benefits: [
      'Stops crop residue burning and raises Soil Organic Carbon naturally.',
      'Cuts synthetic NPK requirement by 20–30% over two seasons.',
      'Produces liquid vermiwash usable as a safe foliar growth tonic.',
    ],
    limitations: 'Requires protection from ants, chickens, and extreme summer heat above 38°C.',
    potentialReturn: 'Saves INR 3,000–5,000/acre in purchased manure or generates INR 6–10/kg local sales.',
    reference: 'ICAR-IISS Bhopal & KVK Rural Composting Technical Manual',
  },
  {
    id: 'gravity-drip-bucket',
    title: 'Gravity Bucket Drip Kit for Kitchen & Small Plots',
    category: 'Irrigation & Solar',
    smallholderPriority: 'High Priority (< INR 5,000)',
    summary:
      'Zero-electricity 200-litre drum drip irrigation kit covering 200–500 sq meters for kitchen nutrition gardens, chilli, tomato, or brinjal nurseries.',
    estimatedInvestmentInr: 'INR 1,400 - 2,500 complete kit',
    implementationSteps: [
      'Mount a clean 200L drum 1 meter above ground on bricks or wooden trestle.',
      'Attach tap valve, mini mesh filter, and 12mm mainline with drip tapes.',
      'Fill once morning and evening to water root zones steadily.',
    ],
    benefits: [
      'Needs zero electricity, pump, or pressure regulator.',
      'Ideal for women farmers and marginal plots facing water scarcity.',
    ],
    limitations: 'Suitable only for small plots up to ~500 sq meters; requires manual or hose filling of drum.',
    potentialReturn: 'Immediate 50%+ water saving and year-round household vegetable nutrition.',
    reference: 'ICAR-IIHR / Krishi Vigyan Kendra Kitchen-Garden Drip Guidelines',
  },
  {
    id: 'low-cost-moisture-sensor',
    title: 'DIY Gypsum Block & Arduino Soil Moisture Alert',
    category: 'Low-Cost Sensors & IoT',
    smallholderPriority: 'High Priority (< INR 5,000)',
    summary:
      'Affordable tensiometer or gypsum-block resistive soil moisture gauge helping farmers irrigate strictly when root-zone moisture drops rather than by guesswork.',
    estimatedInvestmentInr: 'INR 1,200 - 3,500 (tensiometer or ESP32 + capacitive sensor enclosure)',
    implementationSteps: [
      'Bury sensor/tensiometer at active root depth (15–20 cm for vegetables, 30 cm for cotton).',
      'Calibrate dry vs field-capacity readings once after thorough watering.',
      'Water only when reading crosses crop stress threshold.',
    ],
    benefits: [
      'Prevents root rot from over-irrigation and saves pump electricity.',
      'Simple LED/mobile readout usable without internet connectivity.',
    ],
    limitations: 'Cheap resistive probes corrode quickly—prefer capacitive sensors or ceramic-tip tensiometers.',
    potentialReturn: 'Reduces 2–3 unnecessary irrigations per crop cycle, protecting fertilizer from leaching.',
    reference: 'ICAR-CIAE Precision Irrigation Instrumentation Notes',
  },
  {
    id: 'solar-tent-dryer',
    title: 'Low-Cost Polyhouse Solar Crop & Spice Dryer',
    category: 'Machinery & Post-Harvest',
    smallholderPriority: 'Medium Investment',
    summary:
      'UV-stabilised polythene tent dryer with blackened heat-absorber floor and natural convection vents for hygienic drying of chillies, turmeric, leafy vegetables, and mushrooms.',
    estimatedInvestmentInr: 'INR 4,500 - 12,000 (bamboo/GI pipe frame + 200-micron UV film)',
    implementationSteps: [
      'Build a south-facing frame with raised mesh drying trays 60 cm off the ground.',
      'Cover with UV-stabilised clear polythene leaving bottom air inlet and top exhaust chimney.',
      'Spread sliced produce thinly and turn every 4–5 hours.',
    ],
    benefits: [
      'Cuts drying time by 40–50% vs open sun-drying while blocking dust, birds, and sudden rain.',
      'Preserves vibrant colour and hygiene for higher mandi/processor prices.',
    ],
    limitations: 'Needs shade-net baffle for heat-sensitive herbs to avoid over-browning above 55°C.',
    potentialReturn: 'Reduces post-harvest spoilage (often 15–20%) and fetches 15–30% better grade price.',
    reference: 'ICAR-CIPHET Ludhiana Post-Harvest Solar Drying Models',
  },
  {
    id: 'neem-dashparni-bio',
    title: 'On-Farm Neem Seed Kernel Extract (NSKE 5%) & Sticky Traps',
    category: 'Organic & Natural',
    smallholderPriority: 'High Priority (< INR 5,000)',
    summary:
      'Replacing prophylactic chemical sprays with farmer-prepared 5% Neem Seed Kernel Extract, pheromone traps, and yellow/blue sticky cards for sucking pest monitoring.',
    estimatedInvestmentInr: 'INR 350 - 750 per acre per cycle',
    implementationSteps: [
      'Crush 5 kg dried neem kernels, soak overnight in 10L water in a cloth pouch, squeeze and dilute to 100L with mild soap emulsifier.',
      'Install 6–8 yellow sticky traps/acre at canopy height to detect whitefly/jassids early.',
      'Spray NSKE late evening only when pest counts reach threshold.',
    ],
    benefits: [
      'Spares beneficial ladybird beetles, spiders, and pollinators.',
      'Prevents pest resurgence and cuts chemical pesticide bills.',
    ],
    limitations: 'Works as an anti-feedant and egg-laying deterrent—less effective on severe late-stage outbreaks.',
    potentialReturn: 'Saves INR 1,500–3,000/acre in unnecessary early-stage chemical sprays.',
    reference: 'ICAR-NCIPM Integrated Pest Management Package',
  },
  {
    id: 'cycle-wheel-hoe',
    title: 'Twin-Wheel Cycle Hoe & Cono-Weeder',
    category: 'Machinery & Post-Harvest',
    smallholderPriority: 'High Priority (< INR 5,000)',
    summary:
      'Ergonomic push-pull twin-wheel inter-row weeder enabling one farmer to weed 0.5–0.8 acre per day without bending or herbicide cost.',
    estimatedInvestmentInr: 'INR 1,800 - 3,200',
    implementationSteps: [
      'Adjust blade width to match crop row spacing (30–60 cm).',
      'Operate when weeds are small (2–4 leaf stage) and soil has light moisture.',
    ],
    benefits: [
      'Aerates topsoil while uprooting weeds and conserving soil moisture via dust mulch.',
      'Cuts manual weeding labor cost by 60–70%.',
    ],
    limitations: 'Not effective in very stony or heavy wet sticky clay soils.',
    potentialReturn: 'Recovers full tool cost within 2 days of hired labor savings.',
    reference: 'ICAR-Central Institute of Agricultural Engineering (CIAE), Bhopal',
  },
  {
    id: 'bund-agroforestry-moringa',
    title: 'Field-Bund Agroforestry (Drumstick / Bamboo / Gliricidia)',
    category: 'Climate-Resilient Crops',
    smallholderPriority: 'High Priority (< INR 5,000)',
    summary:
      'Planting nitrogen-fixing Gliricidia, perennial Drumstick (PKM-1), or timber trees along field boundaries to break hot winds, produce green leaf manure, and diversify income.',
    estimatedInvestmentInr: 'INR 1,500 - 4,000 per acre perimeter',
    implementationSteps: [
      'Dig 30x30 cm pits along bunds before monsoon onset.',
      'Plant seedlings at 3–4 meter spacing (avoiding dense shade over main crop).',
      'Lopp Gliricidia foliage twice yearly and incorporate into soil before sowing.',
    ],
    benefits: [
      'Reduces wind erosion and heat stress during dry spells.',
      'Provides supplementary income from drumsticks, fodder, or biomass.',
    ],
    limitations: 'Requires initial protection from stray grazing animals in Year 1.',
    potentialReturn: 'Long-term soil carbon gain + INR 8,000–18,000/acre additional bund harvest from Year 2 onward.',
    reference: 'ICAR-Central Agroforestry Research Institute (CAFRI), Jhansi',
  },
];
