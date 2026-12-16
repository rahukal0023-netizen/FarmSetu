import React, { useState } from 'react';
import { Calendar, CheckCircle2, CloudRain, Sun } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import type { SupportedLanguage } from '../types/farmsetu';
import { SmartFarmingIdeasSection } from './SmartFarmingIdeasSection';

interface CropGuidanceSectionProps {
  language: SupportedLanguage;
}

type SeasonKey = 'kharif' | 'rabi' | 'zaid';

interface SeasonCard {
  crop: string;
  focus: string;
  keyHabit: string;
  caution: string;
}

const SEASONAL_DATA: Record<
  SeasonKey,
  {
    en: { tab: string; subtitle: string; cards: SeasonCard[] };
    hi: { tab: string; subtitle: string; cards: SeasonCard[] };
    mr: { tab: string; subtitle: string; cards: SeasonCard[] };
  }
> = {
  kharif: {
    en: {
      tab: 'Kharif (June – Oct)',
      subtitle: 'Monsoon sowing focus: drainage furrows, biofertiliser seed coat, and early sucking pest scouting.',
      cards: [
        {
          crop: 'Cotton (Kapas)',
          focus: 'Avoid waterlogging in black soils; maintain intercrop strips with green gram or pigeonpea.',
          keyHabit: 'Install 2 pheromone traps/acre at 45 DAS for Pink Bollworm monitoring.',
          caution: 'Avoid extending ratoon cotton beyond January.',
        },
        {
          crop: 'Soybean',
          focus: 'Sow on Broad Bed & Furrow (BBF) with Rhizobium + PSB seed treatment.',
          keyHabit: 'Scout field edges for Yellow Mosaic Virus whitefly vectors twice weekly.',
          caution: 'Poor seed-bed moisture causes weak germination—check 10 cm topsoil moisture first.',
        },
        {
          crop: 'Paddy (Dhan)',
          focus: 'Healthy raised nursery + alternate wetting and drying (AWD) irrigation where controlled.',
          keyHabit: 'Incorporate Dhaincha green manure before puddling where feasible.',
          caution: 'Verify leaf-folder or BPH threshold with KVK before any spray.',
        },
      ],
    },
    hi: {
      tab: 'खरीफ (जून – अक्टूबर)',
      subtitle: 'मानसून बुवाई प्राथमिकता: जल निकासी नाली, जैव-उर्वरक बीजोपचार और शुरुआती कीट निगरानी।',
      cards: [
        {
          crop: 'कपास',
          focus: 'काली मिट्टी में पानी जमा न होने दें; मूंग या अरहर की अंतर-कतार लगाएं।',
          keyHabit: '45 दिन पर गुलाबी सुंडी निगरानी के लिए 2 फेरोमोन ट्रैप/एकड़ लगाएं।',
          caution: 'जनवरी के बाद कपास की रैटून (फरदड़) न बढ़ाएं।',
        },
        {
          crop: 'सोयाबीन',
          focus: 'BBF क्यारी पर बुवाई करें और राइजोबियम + PSB से बीजोपचार करें।',
          keyHabit: 'पीला मोजैक वायरस फैलाने वाली सफेद मक्खी के लिए पीले चिपचिपे कार्ड लगाएं।',
          caution: 'कम नमी में जल्दी बुवाई से अंकुरण कमजोर रहता है।',
        },
        {
          crop: 'धान',
          focus: 'स्वस्थ उठी हुई नर्सरी और रोपाई से पहले हरी खाद (ढैंचा) का उपयोग करें।',
          keyHabit: 'खेत में लगातार पानी भरने के बजाय समय-समय पर हल्का सुखाव दें।',
          caution: 'माहू (BPH) या पत्ती लपेटक के लिए KVK सलाह पर ही दवा डालें।',
        },
      ],
    },
    mr: {
      tab: 'खरीप (जून – ऑक्टोबर)',
      subtitle: 'पावसाळी पेरणी प्राधान्य: निचरा सरी, जिवाणू बीजप्रक्रिया आणि लवकर कीड निरीक्षण.',
      cards: [
        {
          crop: 'कापूस',
          focus: 'काळ्या जमिनीत पाणी साचू देऊ नका; मूग किंवा तुरीचे आंतरपीक घ्या.',
          keyHabit: '४५ दिवसांनी गुलाबी बोंडअळी पाहणीसाठी एकरी २ कामगंध सापळे लावा.',
          caution: 'जानेवारीनंतर फरदड कापूस ठेवू नका.',
        },
        {
          crop: 'सोयाबीन',
          focus: 'रुंद वरंबा सरी (BBF) पद्धतीने पेरणी व रायझोबियम + PSB बीजप्रक्रिया करा.',
          keyHabit: 'पिवळ्या मोझॅकसाठी पांढऱ्या माशीचे निरीक्षण करा आणि पिवळे चिकट सापळे लावा.',
          caution: 'पुरेशा ओलाव्यानंतरच पेरणी करा जेणेकरून उगवण चांगली होईल.',
        },
        {
          crop: 'भात (धान)',
          focus: 'उंच गादीवाफा रोपवाटिका आणि लावणीपूर्वी धैंचा हिरवळीचे खत वापरा.',
          keyHabit: 'शेतात सतत पाणी साठवून ठेवण्याऐवजी नियंत्रित पाणी व्यवस्थापन करा.',
          caution: 'तुडतुडे किंवा करपा दिसल्यास KVK सल्ल्यानेच फवारणी करा.',
        },
      ],
    },
  },
  rabi: {
    en: {
      tab: 'Rabi (Nov – Feb)',
      subtitle: 'Post-monsoon focus: conserving residual soil moisture, pulse wilt rotation, and critical-stage irrigation.',
      cards: [
        {
          crop: 'Wheat (Gehu)',
          focus: 'Prioritise Crown Root Initiation (CRI) irrigation around 20–25 days after sowing.',
          keyHabit: 'Match Nitrogen top-dressing to Soil Health Card recommendation.',
          caution: 'Avoid late sowing past mid-December in heat-prone central plains.',
        },
        {
          crop: 'Chickpea (Chana)',
          focus: 'Treat seed with Trichoderma + Rhizobium and erect 10 bamboo bird perches/acre.',
          keyHabit: 'Keep irrigation light—heavy flooding triggers Fusarium wilt.',
          caution: 'Rotate out of wilt-prone chickpea plots for 2 seasons.',
        },
        {
          crop: 'Mustard & Rabi Onion',
          focus: 'Include Sulphur test awareness for oilseeds; use raised beds + drip/mulch for onion bulbs.',
          keyHabit: 'Monitor thrips/aphids early on yellow/blue sticky traps.',
          caution: 'Do not irrigate onion closely near harvest curing stage.',
        },
      ],
    },
    hi: {
      tab: 'रबी (नवंबर – फरवरी)',
      subtitle: 'शीतकालीन प्राथमिकता: मिट्टी की बची नमी का संरक्षण, चना उकठा से बचाव और क्रांतिक सिंचाई।',
      cards: [
        {
          crop: 'गेहूं',
          focus: 'बुवाई के 20-25 दिन बाद शीर्ष जड़ (CRI) अवस्था पर पहली सिंचाई जरूर करें।',
          keyHabit: 'मिट्टी स्वास्थ्य कार्ड के अनुसार ही संतुलित पोषण दें।',
          caution: 'अत्यधिक देर से बुवाई करने पर दाने भरते समय गर्म हवा से नुकसान होता है।',
        },
        {
          crop: 'चना',
          focus: 'ट्राइकोडर्मा व राइजोबियम से बीजोपचार करें तथा 10 पक्षी खूंटियां लगाएं।',
          keyHabit: 'सिंचाई हल्की रखें—ज्यादा पानी से उकठा (विल्ट) रोग बढ़ता है।',
          caution: 'उकठा प्रभावित खेत में अगले मौसम में चना न दोहराएं।',
        },
        {
          crop: 'सरसों व रबी प्याज',
          focus: 'तिलहन के लिए सल्फर जांच ध्यान में रखें; प्याज में उठी क्यारी और हल्की सिंचाई अपनाएं।',
          keyHabit: 'माहू व थ्रिप्स के लिए समय पर पीले/नीले चिपचिपे ट्रैप लगाएं।',
          caution: 'प्याज खुदाई से पहले सिंचाई बंद रखें।',
        },
      ],
    },
    mr: {
      tab: 'रब्बी (नोव्हेंबर – फेब्रुवारी)',
      subtitle: 'हिवाळी प्राधान्य: ओलावा संरक्षण, हरभरा मर रोग प्रतिबंध आणि संवेदनशील टप्प्यात सिंचन.',
      cards: [
        {
          crop: 'गहू',
          focus: 'पेरणीनंतर २०-२५ दिवसांनी मुकुट मुळे फुटण्याच्या अवस्थेत पहिले पाणी द्या.',
          keyHabit: 'माती आरोग्य पत्रिकेनुसारच खत मात्रा द्या.',
          caution: 'उशिरा पेरणी केल्यास उष्णतेमुळे दाणे पोचत नाहीत.',
        },
        {
          crop: 'हरभरा',
          focus: 'ट्रायकोडर्मा व रायझोबियम बीजप्रक्रिया करून एकरी १० पक्षी थांबे लावा.',
          keyHabit: 'जास्त पाणी देऊ नका—ओल जास्त राहिल्यास मर रोग (विल्ट) वाढतो.',
          caution: 'मर रोग झालेल्या जमिनीत पुढचे २ हंगाम हरभरा टाळा.',
        },
        {
          crop: 'रब्बी कांदा व मोहरी',
          focus: 'कांद्यासाठी गादीवाफा व ठिबक सिंचन वापरा; तेलबियांमध्ये गंधक कमतरता तपासा.',
          keyHabit: 'फुलकिडे व मावा पाहणीसाठी निळे/पिवळे चिकट सापळे लावा.',
          caution: 'कांदा काढणीपूर्वी १५ दिवस पाणी बंद करा.',
        },
      ],
    },
  },
  zaid: {
    en: {
      tab: 'Zaid / Summer (Mar – May)',
      subtitle: 'Summer heat focus: water-efficient short pulses, mulched vegetables, and green manuring prep.',
      cards: [
        {
          crop: 'Summer Mungbean / Urad',
          focus: '60–65 day short crop where summer irrigation is assured; adds organic residue for Kharif.',
          keyHabit: 'Use yellow sticky traps early against whitefly/yellow mosaic.',
          caution: 'Do not plant if borewell recharge drops sharply by April.',
        },
        {
          crop: 'Cucurbits & Okra',
          focus: 'Mandatory straw mulching around root zones + bottle fruit-fly pheromone traps.',
          keyHabit: 'Irrigate early morning or after 5 PM to avoid midday evaporation shock.',
          caution: 'Shade tender transplants if temperatures exceed 40°C.',
        },
        {
          crop: 'Off-Season Soil Care',
          focus: 'Solarise empty vegetable nursery beds or raise pre-monsoon Dhaincha green manure.',
          keyHabit: 'Prepare NADEP/vermicompost batches for June sowing.',
          caution: 'Avoid deep summer dust-tilling on sloping plots exposed to first heavy June storms.',
        },
      ],
    },
    hi: {
      tab: 'जायद / गर्मी (मार्च – मई)',
      subtitle: 'ग्रीष्मकालीन प्राथमिकता: कम पानी वाली 60-दिन की मूंग/उड़द, मल्च वाली सब्जियां और कम्पोस्ट तैयारी।',
      cards: [
        {
          crop: 'गर्मी की मूंग / उड़द',
          focus: 'सीमित सिंचाई उपलब्ध होने पर 60-65 दिन में तैयार होकर खरीफ के लिए मिट्टी सुधारती है।',
          keyHabit: 'सफेद मक्खी की निगरानी के लिए शुरू से पीले ट्रैप लगाएं।',
          caution: 'अप्रैल में जल स्रोत सूखने की संभावना हो तो बुवाई न करें।',
        },
        {
          crop: 'लौकी-तोरई व भिंडी',
          focus: 'जड़ों के पास सूखी मल्चिंग अनिवार्य रूप से रखें और फल मक्खी ट्रैप लगाएं।',
          keyHabit: 'सिंचाई सुबह जल्दी या शाम 5 बजे के बाद करें।',
          caution: '40°C से अधिक ताप में नए पौधों को हल्की छांव दें।',
        },
        {
          crop: 'खरीफ पूर्व मिट्टी तैयारी',
          focus: 'सब्जी नर्सरी भूमि का ग्रीष्म सौर उपचार (सोलराइजेशन) और नाडेप खाद तैयार करें।',
          keyHabit: 'ढलान वाले खेतों में बहुत बारीक गहरी जुताई न छोड़ें ताकि पहली बारिश में मिट्टी न बहे।',
          caution: 'पकी हुई जैविक खाद को धूप में खुला न छोड़ें।',
        },
      ],
    },
    mr: {
      tab: 'उन्हाळी (मार्च – मे)',
      subtitle: 'उन्हाळी प्राधान्य: कमी पाण्यातील ६० दिवसांचे मूग, आच्छादित भाजीपाला व सेंद्रिय खत तयारी.',
      cards: [
        {
          crop: 'उन्हाळी मूग / भूईमूग',
          focus: 'उन्हाळी पाणी उपलब्ध असल्यास ६०-६५ दिवसांत पीक येते व खरीपासाठी जमीन सुधारते.',
          keyHabit: 'पांढऱ्या माशीसाठी सुरुवातीपासून पिवळे चिकट सापळे लावा.',
          caution: 'एप्रिलमध्ये विहीर/बोरवेल आटण्याची शक्यता असल्यास लागवड टाळा.',
        },
        {
          crop: 'वेलवर्गीय पिके व भेंडी',
          focus: 'मुळांभोवती पालापाचोळ्याचे आच्छादन व फळमाशी रक्षक सापळे आवर्जून लावा.',
          keyHabit: 'सकाळी लवकर किंवा संध्याकाळी ५ नंतर सिंचन करा.',
          caution: '४०°C पेक्षा जास्त उन्हात कोवळ्या रोपांना सावली द्या.',
        },
        {
          crop: 'खरीपपूर्व जमीन नियोजन',
          focus: 'रोपवाटिकेच्या जमिनीचे उन्हाळी तापन (Solarisation) व गांडूळखत/कंपोस्ट तयार ठेवा.',
          keyHabit: 'उताराच्या शेतात पहिल्या पावसात माती वाहून जाणार नाही अशी नांगरट करा.',
          caution: 'तयार कंपोस्ट खत कडक उन्हात उघडे टाकू नका.',
        },
      ],
    },
  },
};

export const CropGuidanceSection: React.FC<CropGuidanceSectionProps> = ({ language }) => {
  const t = TRANSLATIONS[language];
  const [season, setSeason] = useState<SeasonKey>('kharif');
  const active = SEASONAL_DATA[season][language];

  return (
    <div id="crop-guidance">
      <section className="py-12 sm:py-16 border-t border-[#E3E6DE] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-semibold text-[#166534]">04. Crop Guidance &amp; Smart Farming</p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#18291E] text-balance">
                {t.cropGuideTitle}
              </h2>
              <p className="text-base text-[#4E5D52] leading-relaxed">{t.cropGuideSub}</p>
            </div>

            <div className="flex max-w-full overflow-x-auto p-1 rounded-xl bg-[#EEF1EA] self-start">
              {(
                [
                  { key: 'kharif', icon: CloudRain },
                  { key: 'rabi', icon: Calendar },
                  { key: 'zaid', icon: Sun },
                ] as const
              ).map(({ key, icon: Icon }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSeason(key)}
                  className={`min-h-[42px] px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
                    season === key
                      ? 'bg-[#166534] text-white'
                      : 'text-[#3B4C40] hover:text-[#18291E]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{SEASONAL_DATA[key][language].tab}</span>
                </button>
              ))}
            </div>
          </div>

          <p className="text-sm text-[#3B4C40]">{active.subtitle}</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {active.cards.map((card, i) => (
              <div
                key={i}
                className="rounded-2xl bg-[#FAF9F5] border border-[#DCE2D7] p-5 space-y-3"
              >
                <h3 className="text-base font-bold text-[#18291E]">{card.crop}</h3>
                <p className="text-xs text-[#3B4C40] leading-relaxed">{card.focus}</p>
                <p className="text-xs text-[#166534] flex items-start gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>{card.keyHabit}</span>
                </p>
                <p className="text-xs text-[#78350F] bg-[#FDF8EF] border border-[#EFE2C6] rounded-lg p-2.5">
                  {card.caution}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <SmartFarmingIdeasSection language={language} />
    </div>
  );
};
