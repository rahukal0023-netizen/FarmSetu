import type { KnowledgeHubCategory, SupportedLanguage } from '../types/farmsetu';

export interface UiStrings {
  common: {
    brand: string;
    freeNoLogin: string;
    syncedAt: string;
    offlineBanner: string;
    footerLine1: string;
    footerLine2: string;
    languageLabel: string;
    stateUt: string;
    district: string;
    allStates: string;
    allDistricts: string;
    allMandis: string;
    refresh: string;
    search: string;
    clear: string;
    cancel: string;
    close: string;
    done: string;
    save: string;
    find: string;
    loading: string;
    retry: string;
    delete: string;
    exploreInDetail: string;
    openModule: string;
    browseAll: string;
    officialSite: string;
    removeFile: string;
    errorTitle: string;
    errorRetryBtn: string;
    loadingAdmin: string;
    verified: string;
    pending: string;
    noData: string;
  };
  nav: {
    home: string;
    cropAdvisor: string;
    market: string;
    knowledge: string;
    more: string;
    mainAria: string;
    mobileAria: string;
    tools: Record<
      'diagnose' | 'ask-ai' | 'soil-water' | 'profit-calc' | 'weather' | 'buyers' | 'research' | 'crop-guidance' | 'about',
      { label: string; desc: string }
    >;
  };
  dashboard: {
    eyebrow: string;
    headline: string;
    subhead: string;
    ctaCropAdvisor: string;
    ctaPlantDoctor: string;
    heroCaption: string;
    yourState: string;
    yourDistrict: string;
    geminiMissingBanner: string;
    quickTools: string;
    weatherTitle: string;
    mapLink: string;
    temp: string;
    humidity: string;
    rain3d: string;
    wind: string;
    noWeatherAlerts: string;
    sourceLabel: string;
    updatedLabel: string;
    marketTitle: string;
    marketSummaryTitle: string;
    marketSummaryDesc: string;
    marketRecordsStored: string;
    marketPrimaryBtn: string;
    buyerDirBtn: string;
    knowledgeTitle: string;
    knowledgeCountSuffix: string;
    knowledgeAttrib: string;
    researchTitle: string;
    researchPlaceholder: string;
    researchNotFound: string;
    shortcuts: {
      diagnoseTitle: string;
      diagnoseDesc: string;
      askTitle: string;
      askDesc: string;
      soilTitle: string;
      soilDesc: string;
      profitTitle: string;
      profitDesc: string;
    };
  };
  market: {
    eyebrow: string;
    title: string;
    subtitle: string;
    disclaimerTitle: string;
    disclaimerText: string;
    refreshDataBtn: string;
    sourceStripTitle: string;
    sourceAutoSyncNote: string;
    sourceAutoSyncConnected: string;
    sourceRecordsLabel: string;
    sourceLastUpdatedLabel: string;
    notUpdatedYet: string;
    tsLastSync: string;
    tsSourcePublished: string;
    tsLatestObservation: string;
    granularityDaily: string;
    granularityMonthly: string;
    granularityAuto: string;
    coverageLabel: string;
    sourcesLabel: string;
    sourceHealthTitle: string;
    sourceModeFull: string;
    sourceModeSample: string;
    sourceModeAuthRequired: string;
    sourceModeManual: string;
    tabs: {
      trends: string;
      outlook: string;
      compare: string;
      selling: string;
    };
    filters: {
      crop: string;
      state: string;
      district: string;
      mandi: string;
      searchPlaceholder: string;
      rangeLabel: string;
      chartModeLine: string;
      chartModeCandle: string;
      apply: string;
    };
    stats: {
      avgPrice: string;
      minPrice: string;
      maxPrice: string;
      movement: string;
      momChange: string;
      yoyChange: string;
      volatility: string;
      tradingDates: string;
      perQtl: string;
      trendUpward: string;
      trendDownward: string;
      trendSideways: string;
      trendInsufficient: string;
    };
    chart: {
      title: string;
      noDataTitle: string;
      noDataBody: string;
      candleNote: string;
      lineNote: string;
      seasonalTitle: string;
      seasonalNeedMore: string;
      tapHint: string;
      historicalSeriesLabel: string;
      projectedBandLabel: string;
    };
    legend: {
      verified: string;
      indicative: string;
      unavailable: string;
    };
    outlook: {
      title: string;
      subtitle: string;
      historicalRange: string;
      estimatedRange: string;
      recentMovement: string;
      seasonalDemand: string;
      opportunities: string;
      factors: string;
      confidence: string;
      methodology: string;
      forecastPeriodLabel: string;
      dataCoverageLabel: string;
      methodUsedLabel: string;
      assumptionsLabel: string;
      marketRisksLabel: string;
      confidenceHigh: string;
      confidenceModerate: string;
      confidenceLow: string;
      confidenceUnavailable: string;
      insufficientTitle: string;
      insufficientBody: string;
      notGuaranteedNote: string;
    };
    compare: {
      title: string;
      subtitle: string;
      selectPrompt: string;
      noRecordsNote: string;
      colCrop: string;
      colLocation: string;
      colRange: string;
      colAvg: string;
      colRecords: string;
      colMovement: string;
      calcTitle: string;
      calcSubtitle: string;
      qtyQtl: string;
      estPriceQtl: string;
      transport: string;
      handling: string;
      commissionPct: string;
      otherExpenses: string;
      grossRevenue: string;
      totalDeductions: string;
      netRealization: string;
      netPerQtl: string;
      assumptionsNote: string;
    };
    selling: {
      title: string;
      subtitle: string;
      typicalSeason: string;
      peakPeriod: string;
      leanPeriod: string;
      storage: string;
      demandSupply: string;
      nearbyMarkets: string;
      transportEst: string;
      whyIndicator: string;
      findBuyersBtn: string;
      signalConsider: string;
      signalMonitor: string;
      signalCompare: string;
      signalInsufficient: string;
      indicatorNote: string;
    };
    table: {
      title: string;
      emptyTitle: string;
      emptyBody: string;
      colCommodity: string;
      colMandi: string;
      colMin: string;
      colModal: string;
      colMax: string;
      colDate: string;
      colSource: string;
    };
    officialLinksTitle: string;
  };
  cropAdvisor: {
    eyebrow: string;
    subtitle: string;
    soilType: string;
    waterAvailability: string;
    waterRainfed: string;
    waterLimited: string;
    waterAssured: string;
    waterDrip: string;
    landSize: string;
    investmentCapacity: string;
    budgetLow: string;
    budgetModerate: string;
    budgetFlexible: string;
    sampleBtn: string;
    imageCaption: string;
    recommendationsSuffix: string;
    illustrativeSample: string;
    liveAiMatch: string;
    sortLabel: string;
    sortSuitability: string;
    sortNetProfit: string;
    sortInvestment: string;
    waterAll: string;
    waterLow: string;
    waterMod: string;
    waterHigh: string;
    compareTitle: string;
    selectedSuffix: string;
    clearSelection: string;
    factorCol: string;
    suitabilityRow: string;
    durationRow: string;
    waterLevelRow: string;
    investmentRow: string;
    revenueRow: string;
    netProfitRow: string;
    riskRow: string;
    compareFootnote: string;
    compareBtn: string;
    matchLabel: string;
    investmentLabel: string;
    estRevenueLabel: string;
    estNetLabel: string;
    yieldPriceLabel: string;
    soilClimateLabel: string;
    seedsInputsLabel: string;
    harvestStorageLabel: string;
    buyersLabel: string;
    valueAdditionLabel: string;
    riskLabel: string;
    variableByMandi: string;
    errFailed: string;
  };
  profitCalc: {
    title: string;
    subtitle: string;
    resetBtn: string;
    cropPreset: string;
    landArea: string;
    unit: string;
    unitAcre: string;
    unitHectare: string;
    unitGuntha: string;
    unitBigha: string;
    seedCost: string;
    fertilizerCost: string;
    labourCost: string;
    irrigationCost: string;
    otherCost: string;
    cropLabel: string;
    yieldQtlAcre: string;
    sellingPriceQtl: string;
    transportHandling: string;
    commissionPct: string;
    totalInvestment: string;
    grossRevenue: string;
    estNetProfit: string;
    estNetLoss: string;
    profitPerAcre: string;
    estProduction: string;
    acresUnit: string;
    breakEvenPrice: string;
    costBreakdown: string;
    breakdownLabour: string;
    breakdownFertilizer: string;
    breakdownSeed: string;
    breakdownIrrigation: string;
    breakdownTransport: string;
    breakdownOther: string;
    presets: Record<'soybean' | 'cotton' | 'wheat' | 'turmeric' | 'chana' | 'custom', string>;
  };
  knowledgeHub: {
    eyebrow: string;
    title: string;
    tabLibrary: string;
    tabOrganic: string;
    tabBlogs: string;
    searchPlaceholder: string;
    allCategoriesPrefix: string;
    filterAria: string;
    attributionNote: string;
    emptyState: string;
    verifiedLabel: string;
    estInvestment: string;
    soilClimate: string;
    waterNeeds: string;
    stepsHeading: string;
    materialsHeading: string;
    indianSuitability: string;
    advantagesHeading: string;
    disadvantagesHeading: string;
    risksLabel: string;
    sourcesLabel: string;
    categories: Record<KnowledgeHubCategory, string>;
  };
  buyers: {
    eyebrow: string;
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    allChannels: string;
    typeProcessor: string;
    typeManufacturer: string;
    typeExporter: string;
    typeWholesaler: string;
    typeBulk: string;
    typeFpo: string;
    emptyVerifiedNote: string;
    verifiedBadge: string;
    officialBadge: string;
    cropsLabel: string;
    minQtyLabel: string;
    contactLabel: string;
    lastVerifiedLabel: string;
  };
  researchModal: {
    title: string;
    subtitle: string;
    nameLabel: string;
    contactLabel: string;
    topicLabel: string;
    subjectLabel: string;
    subjectPlaceholder: string;
    questionLabel: string;
    questionPlaceholder: string;
    attachLabel: string;
    consentLabel: string;
    submitBtn: string;
    submitting: string;
    doneTitle: string;
    refLabel: string;
    disclaimer: string;
    errFileSize: string;
    errFileType: string;
    errSubject: string;
    errQuestion: string;
    errConsent: string;
    errSubmit: string;
    execSummary: string;
    keyFindings: string;
    practicalOptions: string;
    estCost: string;
    suitability: string;
    risks: string;
    economics: string;
    dataGaps: string;
    references: string;
    topics: {
      cropPlanning: string;
      diseasePest: string;
      marketBuyers: string;
      processing: string;
      protected: string;
      organic: string;
    };
  };
  weatherMap: {
    eyebrow: string;
    selectedDistrict: string;
    switchDistrict: string;
    liveWeatherTitle: string;
    updating: string;
    liveFeed: string;
    advisory: string;
    rain3dLabel: string;
    windLabel: string;
    irrigationAdvisory: string;
    alertsTitle: string;
    forecast7dTitle: string;
    sourceUpdated: string;
  };
  errors: {
    readReportFailed: string;
    samplePhotoFailed: string;
    analysisCancelled: string;
    streamUnavailable: string;
    incompleteDiagnosis: string;
    analysisFailed: string;
    feedbackSaveFailed: string;
    reportTooLarge: string;
    reportAnalyzeFailed: string;
    askFailed: string;
    networkRetry: string;
    dbIssuePrefix: string;
  };
  admin: {
    portalTitle: string;
    restrictedBadge: string;
    loginSubtitle: string;
    emailLabel: string;
    passwordLabel: string;
    signInBtn: string;
    signingIn: string;
    forgotPassword: string;
    resetBtn: string;
    backToLogin: string;
    returnToSite: string;
    signOut: string;
    setupGuideBtn: string;
    tabs: {
      overview: string;
      ops: string;
      blogs: string;
      consultations: string;
      insights: string;
      knowledge: string;
      ai: string;
      admins: string;
      settings: string;
      audit: string;
    };
    ops: {
      title: string;
      subtitle: string;
      weatherSyncTitle: string;
      syncWeatherBtn: string;
      syncing: string;
      cachedDistricts: string;
      fetchesFailures: string;
      marketSyncTitle: string;
      syncMarketBtn: string;
      apiKeyLabel: string;
      yes: string;
      optionalMissing: string;
      storedRecords: string;
      importTitle: string;
      importSubtitle: string;
      importBtn: string;
      importSuccess: string;
      importHint: string;
      researchLogTitle: string;
      researchEmpty: string;
      buyersTitle: string;
      addBuyerBtn: string;
      buyersEmpty: string;
      approveBtn: string;
      verifiedBtn: string;
      errorsTitle: string;
      noErrors: string;
      manualSyncDone: string;
      orgPlaceholder: string;
      cropsPlaceholder: string;
      websitePlaceholder: string;
      enquiryPlaceholder: string;
      reqPlaceholder: string;
    };
  };
}

export const UI_STRINGS: Record<SupportedLanguage, UiStrings> = {
  en: {
    common: {
      brand: 'FarmSetu',
      freeNoLogin: 'Free · No mandatory login',
      syncedAt: 'Synced',
      offlineBanner:
        'You are offline. Showing cached weather and offline guides—data will sync automatically when reconnected.',
      footerLine1: 'Free, non-profit agricultural intelligence for Indian farmers.',
      footerLine2: 'No fabricated prices · No mandatory registration · Privacy-first',
      languageLabel: 'Language',
      stateUt: 'State / UT',
      district: 'District',
      allStates: 'All States',
      allDistricts: 'All Districts',
      allMandis: 'All Mandis',
      refresh: 'Refresh',
      search: 'Search',
      clear: 'Clear',
      cancel: 'Cancel',
      close: 'Close',
      done: 'Done',
      save: 'Save',
      find: 'Find',
      loading: 'Loading...',
      retry: 'Try Again',
      delete: 'Delete',
      exploreInDetail: 'Explore in Detail',
      openModule: 'Open module',
      browseAll: 'Browse All',
      officialSite: 'Official Site',
      removeFile: 'Remove file',
      errorTitle: 'Something interrupted this view',
      errorRetryBtn: 'Try Again',
      loadingAdmin: 'Loading FarmSetu Admin Portal...',
      verified: 'Verified',
      pending: 'Pending',
      noData: 'Unavailable',
    },
    nav: {
      home: 'Home',
      cropAdvisor: 'Crop Advisor',
      market: 'Market',
      knowledge: 'Knowledge',
      more: 'More',
      mainAria: 'Main Navigation',
      mobileAria: 'Mobile Navigation',
      tools: {
        diagnose: { label: 'AI Plant Doctor', desc: 'Photo-based crop disease diagnosis' },
        'ask-ai': { label: 'Ask FarmSetu AI', desc: 'Multilingual agronomy Q&A' },
        'soil-water': { label: 'Soil & Water Lab', desc: 'PDF/photo lab report analysis' },
        'profit-calc': { label: 'Profit & Farm Calculators', desc: 'Break-even, seed, water & land' },
        weather: { label: 'Weather & Alerts Map', desc: '7-day forecast & agro-zone map' },
        buyers: { label: 'Buyer Discovery', desc: 'Verified buyers & official portals' },
        research: { label: 'Deep Research Request', desc: 'Structured research briefing' },
        'crop-guidance': { label: 'Crop Guidance & Tech', desc: 'Smart affordable farming ideas' },
        about: { label: 'About & Privacy', desc: 'Consent controls & saved receipts' },
      },
    },
    dashboard: {
      eyebrow: 'Free AI Agricultural Intelligence · All India',
      headline: 'Grow smarter with clear crop, cost, and market guidance.',
      subhead:
        'What to grow, how to care for it, what it costs, where to sell, and reliable agricultural research—free without mandatory registration.',
      ctaCropAdvisor: 'Crop Advisor',
      ctaPlantDoctor: 'AI Plant Doctor',
      heroCaption: 'Serving all 36 States & Union Territories · English · हिंदी · मराठी',
      yourState: 'Your State / UT',
      yourDistrict: 'Your District',
      geminiMissingBanner:
        'Live AI features require GEMINI_API_KEY on the server. Sample demonstrations, calculators, weather alerts, and the 17-topic Knowledge Hub work right now.',
      quickTools: 'Essential Farm Tools',
      weatherTitle: 'Local Weather & Alerts',
      mapLink: '7-Day Map',
      temp: 'Temp',
      humidity: 'Humidity',
      rain3d: '3d Rain',
      wind: 'Wind',
      noWeatherAlerts:
        'No active extreme rainfall, heat, or strong-wind alerts from Open-Meteo for the next 72 hours.',
      sourceLabel: 'Source',
      updatedLabel: 'Updated',
      marketTitle: 'Crop Price Trends & Outlook',
      marketSummaryTitle: 'Historical Trends & Selling Guidance',
      marketSummaryDesc:
        'Explore verified historical mandi movements, seasonal patterns, indicative price outlook, and net realization calculators—never fake live prices.',
      marketRecordsStored: 'Verified historical records',
      marketPrimaryBtn: 'Open Market Outlook',
      buyerDirBtn: 'Buyer Directory',
      knowledgeTitle: 'Practical Knowledge Hub',
      knowledgeCountSuffix: '(17 Topics)',
      knowledgeAttrib:
        'References summarized and attributed to FAO, ICRISAT, CGIAR, USDA, CABI, ICAR, and District KVKs.',
      researchTitle: 'Recent Research Requests',
      researchPlaceholder: 'Reference ID (e.g. FSR-2026-...)',
      researchNotFound: 'Request ID not found.',
      shortcuts: {
        diagnoseTitle: 'AI Plant Doctor',
        diagnoseDesc: 'Upload leaf photos for 2-option diagnosis & ICAR guidance.',
        askTitle: 'Ask FarmSetu AI',
        askDesc: 'Multilingual Q&A with organic & scientific pathways.',
        soilTitle: 'Soil & Water Lab',
        soilDesc: 'Parse PDF/photo lab reports vs ICAR & CSSRI norms.',
        profitTitle: 'Farm Profit Calculator',
        profitDesc: 'Estimate investment, break-even price, net profit & costs.',
      },
    },
    market: {
      eyebrow: 'Historical Analysis & Selling Intelligence',
      title: 'Crop Price Trends & Market Outlook',
      subtitle:
        'Understand historical crop price movements, seasonal patterns and indicative market opportunities.',
      disclaimerTitle: 'Important Market Disclaimer',
      disclaimerText:
        'FarmSetu market trends and outlooks are indicative and intended for agricultural planning and research. Historical figures are based on available market records. Future price ranges are estimates and are not guaranteed selling prices or financial advice. Actual prices may differ due to quality, demand, supply, location, weather and market conditions. Farmers should independently verify selling opportunities before making decisions.',
      refreshDataBtn: 'Refresh Data',
      sourceStripTitle: 'Market Data Sources & Sync Timestamps',
      sourceAutoSyncNote:
        'Active daily sync uses official AGMARKNET (data.gov.in resource 9ef84268-d588-465a-a308-a864a43d0070) public access plus optional CEDA Ashoka historical archives and admin imports. Zero fabricated prices are shown.',
      sourceAutoSyncConnected:
        'Connected to full official market API sync alongside admin-verified historical archives.',
      sourceRecordsLabel: 'Daily records',
      sourceLastUpdatedLabel: 'Last sync',
      notUpdatedYet: 'Pending first sync',
      tsLastSync: 'Last Sync',
      tsSourcePublished: 'Source Published',
      tsLatestObservation: 'Latest Observation',
      granularityDaily: 'Daily',
      granularityMonthly: 'Monthly',
      granularityAuto: 'Auto',
      coverageLabel: 'Coverage Period',
      sourcesLabel: 'Source',
      sourceHealthTitle: 'Configured Market Data Sources',
      sourceModeFull: 'Full API Access',
      sourceModeSample: 'Public Sample Access (10 rows/req)',
      sourceModeAuthRequired: 'API Key Required (HTTP 401)',
      sourceModeManual: 'Manual Verified Import',
      tabs: {
        trends: 'Price Trends',
        outlook: 'Indicative Outlook',
        compare: 'Compare & Net Realization',
        selling: 'Selling Intelligence',
      },
      filters: {
        crop: 'Crop',
        state: 'State',
        district: 'District',
        mandi: 'Mandi',
        searchPlaceholder: 'Search crop (e.g. Onion, Soybean, Cotton)...',
        rangeLabel: 'Timeframe',
        chartModeLine: 'Line',
        chartModeCandle: 'Range (OHLC)',
        apply: 'Apply',
      },
      stats: {
        avgPrice: 'Historical Avg',
        minPrice: 'Historical Min',
        maxPrice: 'Historical Max',
        movement: 'Price Movement',
        momChange: 'MoM Change',
        yoyChange: 'YoY Change',
        volatility: 'Volatility',
        tradingDates: 'Observation Dates',
        perQtl: '₹/quintal',
        trendUpward: 'Upward',
        trendDownward: 'Downward',
        trendSideways: 'Sideways',
        trendInsufficient: 'Insufficient',
      },
      chart: {
        title: 'Historical Crop Price Chart',
        noDataTitle: 'Verified historical records unavailable for this selection',
        noDataBody:
          'FarmSetu never generates fictional historical prices. Verified AGMARKNET/APMC records appear here as daily sync accumulates history or once imported by an administrator. Meanwhile, use the Crop Market Comparison calculator and Selling Intelligence guide for planning.',
        candleNote: 'Vertical bars show daily verified Min–Max spread with modal price markers.',
        lineNote: 'Solid green line connects verified historical modal prices (₹/quintal). Projected range (when supported) appears separately in dashed amber.',
        seasonalTitle: 'Monthly Seasonal Pattern (Verified Records)',
        seasonalNeedMore: 'Seasonal bars appear when verified records span at least 2 calendar months.',
        tapHint: 'Tap or hover any point on the chart to inspect date details.',
        historicalSeriesLabel: 'Historical Modal Price',
        projectedBandLabel: 'Indicative Outlook Band',
      },
      legend: {
        verified: 'A. Verified Historical Market Records',
        indicative: 'B. Indicative Estimates (Calculated from History)',
        unavailable: 'C. Unavailable Information',
      },
      outlook: {
        title: 'Indicative Market Outlook',
        subtitle:
          'Calculated transparently from verified historical records using descriptive statistics. Never a guaranteed future price.',
        historicalRange: 'Historical Price Range (Min–Max)',
        estimatedRange: 'Estimated Indicative Range (IQR + trend)',
        recentMovement: 'Recent Price Movement',
        seasonalDemand: 'Seasonal Demand Pattern',
        opportunities: 'Possible Market Opportunities',
        factors: 'Factors Influencing Prices',
        confidence: 'Data Confidence Level',
        methodology: 'Calculation Methodology',
        forecastPeriodLabel: 'Forecast Period',
        dataCoverageLabel: 'Historical Coverage',
        methodUsedLabel: 'Method Used',
        assumptionsLabel: 'Key Assumptions',
        marketRisksLabel: 'Market Risks',
        confidenceHigh: 'High (30+ periods / 6+ months)',
        confidenceModerate: 'Moderate (12–29 periods)',
        confidenceLow: 'Low (5–11 periods)',
        confidenceUnavailable: 'Unavailable (<5 dates)',
        insufficientTitle: 'Insufficient data for a reliable outlook.',
        insufficientBody:
          'At least 5 distinct verified observation dates are required to compute an indicative price range without guessing. FarmSetu accumulates daily records automatically and never invents numerical forecasts.',
        notGuaranteedNote:
          'Estimated indicative ranges are historical references only—never confirmed current mandi rates or guaranteed profits.',
      },
      compare: {
        title: 'Crop & Mandi Market Comparison',
        subtitle:
          'Compare verified historical price ranges across crops, mandis, and districts alongside your actual selling expenses.',
        selectPrompt: 'Verified Crop / Mandi Comparison',
        noRecordsNote:
          'No verified historical comparison rows are loaded yet. Enter your own local mandi quotes in the Indicative Net Realization Calculator below to compare two selling options directly.',
        colCrop: 'Crop',
        colLocation: 'Mandi / District / State',
        colRange: 'Min–Max (₹/qtl)',
        colAvg: 'Avg Modal (₹/qtl)',
        colRecords: 'Records',
        colMovement: 'Movement',
        calcTitle: 'Indicative Net Realization Calculator',
        calcSubtitle:
          'Estimated net realization = Estimated selling revenue − transportation − handling − commission − other entered expenses.',
        qtyQtl: 'Quantity (qtl)',
        estPriceQtl: 'Expected Price (₹/qtl)',
        transport: 'Transportation (₹)',
        handling: 'Handling / Weighing (₹)',
        commissionPct: 'Commission (%)',
        otherExpenses: 'Other Expenses (Storage/Bags ₹)',
        grossRevenue: 'Estimated Selling Revenue',
        totalDeductions: 'Total Expenses',
        netRealization: 'Estimated Net Realization',
        netPerQtl: 'Net per Quintal',
        assumptionsNote:
          'Assumptions: Commission is calculated as a percentage of gross selling revenue. Transport, handling, and other expenses are flat entered totals for the batch. Verify exact APMC cess/hamali charges locally.',
      },
      selling: {
        title: 'Farmer Selling Intelligence',
        subtitle:
          'Practical seasonal selling context, storage notes, and informational indicators—not guaranteed financial advice.',
        typicalSeason: 'Typical Selling Season',
        peakPeriod: 'Historical High-Price Periods (Seasonal Context)',
        leanPeriod: 'Historical Low-Price Periods (Seasonal Context)',
        storage: 'Storage Considerations',
        demandSupply: 'Demand & Supply Factors',
        nearbyMarkets: 'Potential Market Channels',
        transportEst: 'Transport Planning Note',
        whyIndicator: 'Why this indicator appears',
        findBuyersBtn: 'Open Buyer Discovery',
        signalConsider: 'Consider selling',
        signalMonitor: 'Monitor market',
        signalCompare: 'Compare nearby markets',
        signalInsufficient: 'Verify local mandi rate',
        indicatorNote:
          'These labels are informational indicators based on historical price averages when available—not guaranteed selling recommendations.',
      },
      table: {
        title: 'Verified Historical Records Table',
        emptyTitle: 'No verified records match these filters.',
        emptyBody:
          'Use official portals below for today’s local mandi quotes, or ask your administrator to import verified historical AGMARKNET/CSV data.',
        colCommodity: 'Crop',
        colMandi: 'Mandi / District',
        colMin: 'Min (₹/qtl)',
        colModal: 'Modal (₹/qtl)',
        colMax: 'Max (₹/qtl)',
        colDate: 'Arrival Date',
        colSource: 'Source',
      },
      officialLinksTitle: 'Official Government Price & Market Portals',
    },
    cropAdvisor: {
      eyebrow: 'Advanced Crop Advisor & Diversification Engine',
      subtitle:
        'Explore 5–10 evidence-informed crop alternatives with suitability match, water/soil compatibility, illustrative INR estimates, and side-by-side comparison.',
      soilType: 'Soil Type',
      waterAvailability: 'Water Availability',
      waterRainfed: 'Rainfed only',
      waterLimited: 'Limited seasonal well/borewell',
      waterAssured: 'Assured canal / borewell',
      waterDrip: 'Drip irrigation installed',
      landSize: 'Land Size (Acres)',
      investmentCapacity: 'Investment Capacity',
      budgetLow: 'Low input (under INR 15,000/acre)',
      budgetModerate: 'Moderate input',
      budgetFlexible: 'Flexible / FPO-supported',
      sampleBtn: 'Load 6 Sample Alternatives',
      imageCaption:
        'Select up to 4 crops to compare investment, yield, water needs, and risk side by side.',
      recommendationsSuffix: 'Recommendations',
      illustrativeSample: 'Illustrative Sample',
      liveAiMatch: 'Live AI Match',
      sortLabel: 'Sort:',
      sortSuitability: 'Suitability Score',
      sortNetProfit: 'Est. Net Profit / Acre',
      sortInvestment: 'Lowest Investment',
      waterAll: 'All Water Levels',
      waterLow: 'Low Water',
      waterMod: 'Moderate Water',
      waterHigh: 'High Water',
      compareTitle: 'Side-by-Side Comparison',
      selectedSuffix: 'selected',
      clearSelection: 'Clear selection',
      factorCol: 'Factor',
      suitabilityRow: 'Suitability Match',
      durationRow: 'Duration',
      waterLevelRow: 'Water Level',
      investmentRow: 'Est. Investment / Acre',
      revenueRow: 'Est. Gross Revenue / Acre',
      netProfitRow: 'Est. Net Profit / Acre*',
      riskRow: 'Risk Level',
      compareFootnote:
        '*All revenue and net-profit figures are illustrative planning estimates only; actual mandi prices and yields vary seasonally.',
      compareBtn: 'Compare',
      matchLabel: 'Match',
      investmentLabel: 'Investment',
      estRevenueLabel: 'Est. Revenue',
      estNetLabel: 'Est. Net*',
      yieldPriceLabel: 'Expected Yield & Price:',
      soilClimateLabel: 'Soil & Climate:',
      seedsInputsLabel: 'Seeds & Inputs:',
      harvestStorageLabel: 'Harvest & Storage:',
      buyersLabel: 'Buyers / Markets:',
      valueAdditionLabel: 'Value Addition:',
      riskLabel: 'Risk',
      variableByMandi: 'Variable by mandi',
      errFailed: 'Could not discover crop opportunities.',
    },
    profitCalc: {
      title: 'Interactive Farm Profit Calculator',
      subtitle:
        'All numbers recalculate instantly. Preset values are illustrative planning benchmarks—replace with your actual local costs and quotes.',
      resetBtn: 'Reset',
      cropPreset: 'Crop Preset',
      landArea: 'Land Area',
      unit: 'Unit',
      unitAcre: 'Acre',
      unitHectare: 'Hectare (2.47 ac)',
      unitGuntha: 'Guntha (40 = 1 ac)',
      unitBigha: 'Std. Bigha (0.625 ac)',
      seedCost: 'Seed Cost (Total ₹)',
      fertilizerCost: 'Fertilizer / Inputs (₹)',
      labourCost: 'Labour Cost (Total ₹)',
      irrigationCost: 'Irrigation & Power (₹)',
      otherCost: 'Other Costs (Rent/Bags ₹)',
      cropLabel: 'Crop Label',
      yieldQtlAcre: 'Yield (qtl / acre)',
      sellingPriceQtl: 'Selling Price (₹ / qtl)',
      transportHandling: 'Transport & Handling (₹)',
      commissionPct: 'Mandi Fee / Comm. (%)',
      totalInvestment: 'Total Investment',
      grossRevenue: 'Gross Revenue',
      estNetProfit: 'Est. Net Profit',
      estNetLoss: 'Est. Net Loss',
      profitPerAcre: 'Profit / Acre',
      estProduction: 'Est. Production',
      acresUnit: 'acres',
      breakEvenPrice: 'Break-Even Price',
      costBreakdown: 'Cost Breakdown',
      breakdownLabour: 'Labour',
      breakdownFertilizer: 'Fertilizer & Inputs',
      breakdownSeed: 'Seed / Planting',
      breakdownIrrigation: 'Irrigation & Power',
      breakdownTransport: 'Transport & Mandi Fee',
      breakdownOther: 'Other Expenses',
      presets: {
        soybean: 'Soybean (Kharif)',
        cotton: 'Cotton (Bt/Desi)',
        wheat: 'Wheat (Rabi)',
        turmeric: 'Turmeric (Cured)',
        chana: 'Bengal Gram (Chana)',
        custom: 'Custom Crop',
      },
    },
    knowledgeHub: {
      eyebrow: 'Practical Agricultural Knowledge Hub',
      title: 'Trusted Guides, Organic Practices & Articles',
      tabLibrary: '17-Topic Hub',
      tabOrganic: 'Organic Guides (14)',
      tabBlogs: 'Farmer Blogs',
      searchPlaceholder: 'Search across all 17 categories (e.g. drip, soil, mushroom, storage)...',
      allCategoriesPrefix: 'All 17 Knowledge Categories',
      filterAria: 'Filter by category',
      attributionNote:
        'Original practical summaries attributed to reputable institutions (FAO, ICRISAT, CGIAR, USDA, CABI, ICAR, KVK, and Govt portals).',
      emptyState: 'No guides matched your search. Clear filters to browse all 17 categories.',
      verifiedLabel: 'Verified',
      estInvestment: 'Est. Investment',
      soilClimate: 'Soil & Climate',
      waterNeeds: 'Water Needs',
      stepsHeading: 'Step-by-Step Process',
      materialsHeading: 'Required Materials',
      indianSuitability: 'Indian Suitability',
      advantagesHeading: 'Advantages',
      disadvantagesHeading: 'Disadvantages & Common Mistakes',
      risksLabel: 'Risks to watch:',
      sourcesLabel: 'Sources:',
      categories: {
        'Crop cultivation': 'Crop cultivation',
        'Soil management': 'Soil management',
        'Water and irrigation': 'Water and irrigation',
        'Organic and natural farming': 'Organic and natural farming',
        'Pest and disease management': 'Pest and disease management',
        'Greenhouse and protected cultivation': 'Greenhouse and protected cultivation',
        'Hydroponics and aquaponics': 'Hydroponics and aquaponics',
        Agroforestry: 'Agroforestry',
        'Regenerative agriculture': 'Regenerative agriculture',
        'Medicinal and aromatic crops': 'Medicinal and aromatic crops',
        Horticulture: 'Horticulture',
        'Agricultural waste utilization': 'Agricultural waste utilization',
        'Post-harvest management': 'Post-harvest management',
        'Food processing and value addition': 'Food processing and value addition',
        'Export-oriented agriculture': 'Export-oriented agriculture',
        'Farm economics and business planning': 'Farm economics and business planning',
        'Modern agricultural technologies': 'Modern agricultural technologies',
      },
    },
    buyers: {
      eyebrow: 'Buyer Discovery & Market Linkages',
      title: 'Verified Buyers & Official Public Trade Directories',
      subtitle:
        'FarmSetu never fabricates private purchasing relationships or fake buyer phone numbers. Below are official government market portals alongside any administrator-verified buyer profiles.',
      searchPlaceholder: 'Search by crop (turmeric, soybean, mango), state, or organization...',
      allChannels: 'All Buyer Channels',
      typeProcessor: 'Processors',
      typeManufacturer: 'Food Manufacturers',
      typeExporter: 'Exporters',
      typeWholesaler: 'Wholesalers',
      typeBulk: 'Bulk Buyers / Mandis',
      typeFpo: 'FPO Federations',
      emptyVerifiedNote:
        'No individual private buyer listings have been verified by administrators yet. Use the official national trade directories below to find licensed APMC buyers, exporters, and FPO collectives safely.',
      verifiedBadge: 'Verified Profile',
      officialBadge: 'Official Portal',
      cropsLabel: 'Crops:',
      minQtyLabel: 'Min Quantity:',
      contactLabel: 'Contact / Enquiry:',
      lastVerifiedLabel: 'Last verified:',
    },
    researchModal: {
      title: 'Explore in Detail — Deep Research Request',
      subtitle:
        'Generate a structured research briefing grounded in ICAR, KVK, FAO, and ICRISAT references. Save your reference ID to reopen this report later.',
      nameLabel: 'Farmer Name (optional)',
      contactLabel: 'Email or Mobile (optional, never shown publicly)',
      topicLabel: 'Topic Area',
      subjectLabel: 'Crop / Subject',
      subjectPlaceholder: 'e.g. Turmeric intercrop, Drip fertigation, Onion storage',
      questionLabel: 'Detailed Question',
      questionPlaceholder: 'Describe your land, irrigation, budget, or specific agricultural question...',
      attachLabel: 'Optional photo or lab PDF (max 10 MB)',
      consentLabel:
        'I consent to FarmSetu processing this question and optional attachment solely to prepare my agricultural research briefing. I understand this is AI-assisted research and not a human expert consultation.',
      submitBtn: 'Generate Research Briefing',
      submitting: 'Preparing structured briefing...',
      doneTitle: 'Research Briefing Completed',
      refLabel: 'Reference ID',
      disclaimer:
        'This briefing synthesizes agricultural reference knowledge automatically and does not guarantee yields, market prices, or replace an in-person KVK agronomist.',
      errFileSize: 'Attachment must be smaller than 10 MB.',
      errFileType: 'Only JPEG, PNG, or PDF files are supported.',
      errSubject: 'Please enter a crop or subject.',
      errQuestion: 'Please describe your research question in at least 15 characters.',
      errConsent: 'Please tick the explicit consent checkbox to continue.',
      errSubmit: 'Could not process research request.',
      execSummary: 'Executive Summary',
      keyFindings: 'Key Scientific Findings',
      practicalOptions: 'Practical Options Compared',
      estCost: 'Est. Cost:',
      suitability: 'Suitability:',
      risks: 'Risks:',
      economics: 'Economics & Assumptions',
      dataGaps: 'Data Gaps & Uncertainties',
      references: 'References',
      topics: {
        cropPlanning: 'Crop Planning & Diversification',
        diseasePest: 'Disease, Pest & Soil Health',
        marketBuyers: 'Market Trends & Buyer Discovery',
        processing: 'Processing & Value Addition',
        protected: 'Greenhouse / Hydroponics / Modern Tech',
        organic: 'Organic & Regenerative Farming',
      },
    },
    weatherMap: {
      eyebrow: 'Regional Agro-Climate Weather',
      selectedDistrict: 'Selected Agro-Climatic District',
      switchDistrict: 'Switch District Focus',
      liveWeatherTitle: 'Field Weather (Open-Meteo)',
      updating: 'Updating...',
      liveFeed: 'Live feed',
      advisory: 'Advisory',
      rain3dLabel: '3d rain',
      windLabel: 'Wind',
      irrigationAdvisory: 'Irrigation Advisory',
      alertsTitle: 'Threshold Weather Alerts',
      forecast7dTitle: '7-Day Forecast',
      sourceUpdated: 'Source & Updated',
    },
    errors: {
      readReportFailed: 'Unable to read report file.',
      samplePhotoFailed: 'Sample photo could not be loaded. Please upload a photo from your device.',
      analysisCancelled: 'Analysis cancelled. Your uploaded photographs are preserved.',
      streamUnavailable: 'Browser streaming reader unavailable.',
      incompleteDiagnosis: 'Incomplete diagnosis received. Please click Retry Analysis.',
      analysisFailed: 'Unable to complete analysis.',
      feedbackSaveFailed: 'Unable to save feedback.',
      reportTooLarge: 'Report file exceeds 10 MB limit.',
      reportAnalyzeFailed: 'Could not analyse report.',
      askFailed: 'Unable to process your question.',
      networkRetry: 'Network error. Please retry.',
      dbIssuePrefix: 'Database permission or connection issue',
    },
    admin: {
      portalTitle: 'FarmSetu Admin Portal',
      restrictedBadge: 'Authorized Personnel Only',
      loginSubtitle: 'Sign in with your administrator Firebase account to manage FarmSetu.',
      emailLabel: 'Administrator Email',
      passwordLabel: 'Password',
      signInBtn: 'Sign In Securely',
      signingIn: 'Verifying credentials...',
      forgotPassword: 'Forgot password?',
      resetBtn: 'Send Password Reset Email',
      backToLogin: 'Back to Sign In',
      returnToSite: 'Back to Public Site',
      signOut: 'Sign Out',
      setupGuideBtn: 'First-time Super Admin setup',
      tabs: {
        overview: 'Overview Dashboard',
        ops: 'Sync, Research & Buyers',
        blogs: 'Blogs & Articles CMS',
        consultations: 'Farmer Consultations',
        insights: 'Consent & Aggregated Insights',
        knowledge: 'Knowledge Base',
        ai: 'AI Performance & Cost',
        admins: 'Administrators',
        settings: 'System Settings',
        audit: 'Audit Logs',
      },
      ops: {
        title: 'Data Sync, Market Imports, Research & Buyers',
        subtitle:
          'Super Admin console for Open-Meteo sync, verified historical market record import, optional AGMARKNET sync, Deep Research logs, and buyer verification.',
        weatherSyncTitle: 'Weather Sync (Open-Meteo)',
        syncWeatherBtn: 'Sync Weather Now',
        syncing: 'Syncing...',
        cachedDistricts: 'Cached Districts',
        fetchesFailures: 'Fetches / Failures',
        marketSyncTitle: 'Market Data & Optional AGMARKNET Sync',
        syncMarketBtn: 'Run Optional Sync',
        apiKeyLabel: 'Optional API Key Configured',
        yes: 'Yes',
        optionalMissing: 'No (Optional — verified CSV/JSON import works without it)',
        storedRecords: 'Stored Verified Records',
        importTitle: 'Import Verified Historical Mandi Records (JSON)',
        importSubtitle:
          'Paste verified historical rows downloaded from AGMARKNET / data.gov.in to populate historical charts and outlook without requiring an API key.',
        importBtn: 'Validate & Import Records',
        importSuccess: 'Imported verified records.',
        importHint: 'Format: array of objects with state, district, mandi, commodity, arrivalDate (YYYY-MM-DD), minPriceInr, maxPriceInr, modalPriceInr.',
        researchLogTitle: 'Deep Research Requests',
        researchEmpty: 'No deep research requests submitted in the current session yet.',
        buyersTitle: 'Buyer Directory Verification (Firestore)',
        addBuyerBtn: 'Add Buyer Profile',
        buyersEmpty: 'No custom buyer profiles stored in Firestore yet.',
        approveBtn: 'Approve',
        verifiedBtn: 'Verified',
        errorsTitle: 'Recent Sync & Application Errors',
        noErrors: 'No runtime errors recorded.',
        manualSyncDone: 'Manual sync finished.',
        orgPlaceholder: 'Verified organization name *',
        cropsPlaceholder: 'Crops bought (comma-separated) *',
        websitePlaceholder: 'Official website URL',
        enquiryPlaceholder: 'Public enquiry email / desk',
        reqPlaceholder: 'Procurement requirements & grading norms *',
      },
    },
  },
  hi: {
    common: {
      brand: 'FarmSetu',
      freeNoLogin: 'निःशुल्क · बिना लॉगिन उपयोग',
      syncedAt: 'सिंक समय',
      offlineBanner:
        'आप ऑफ़लाइन हैं। सहेजी गई मौसम जानकारी व गाइड दिखाए जा रहे हैं—इंटरनेट जुड़ते ही डेटा अपने आप अपडेट होगा।',
      footerLine1: 'भारतीय किसानों के लिए निःशुल्क, गैर-लाभकारी कृषि मार्गदर्शन।',
      footerLine2: 'कोई नकली भाव नहीं · कोई अनिवार्य पंजीकरण नहीं · गोपनीयता-प्रथम',
      languageLabel: 'भाषा',
      stateUt: 'राज्य / केंद्र शासित प्रदेश',
      district: 'जिला',
      allStates: 'सभी राज्य',
      allDistricts: 'सभी जिले',
      allMandis: 'सभी मंडियां',
      refresh: 'ताजा करें',
      search: 'खोजें',
      clear: 'साफ करें',
      cancel: 'रद्द करें',
      close: 'बंद करें',
      done: 'पूर्ण',
      save: 'सहेजें',
      find: 'खोजें',
      loading: 'लोड हो रहा है...',
      retry: 'पुनः प्रयास करें',
      delete: 'हटाएं',
      exploreInDetail: 'विस्तार से जानें',
      openModule: 'विभाग खोलें',
      browseAll: 'सभी देखें',
      officialSite: 'आधिकारिक पोर्टल',
      removeFile: 'फ़ाइल हटाएं',
      errorTitle: 'इस हिस्से में कोई अस्थायी समस्या आई',
      errorRetryBtn: 'पुनः प्रयास करें',
      loadingAdmin: 'FarmSetu एडमिन पोर्टल लोड हो रहा है...',
      verified: 'सत्यापित',
      pending: 'लंबित',
      noData: 'उपलब्ध नहीं',
    },
    nav: {
      home: 'होम',
      cropAdvisor: 'फसल सलाह',
      market: 'बाजार',
      knowledge: 'ज्ञान',
      more: 'अन्य',
      mainAria: 'मुख्य नेविगेशन',
      mobileAria: 'मोबाइल नेविगेशन',
      tools: {
        diagnose: { label: 'AI फसल डॉक्टर', desc: 'फोटो से फसल रोग की जांच' },
        'ask-ai': { label: 'FarmSetu AI से पूछें', desc: 'अपनी भाषा में खेती के सवाल' },
        'soil-water': { label: 'मिट्टी व पानी लैब', desc: 'PDF/फोटो लैब रिपोर्ट विश्लेषण' },
        'profit-calc': { label: 'लाभ व खेती कैलकुलेटर', desc: 'खर्च, बीज, पानी व भूमि गणना' },
        weather: { label: 'मौसम व चेतावनी मानचित्र', desc: '7-दिन पूर्वानुमान व कृषि क्षेत्र' },
        buyers: { label: 'खरीदार खोज', desc: 'सत्यापित खरीदार व सरकारी पोर्टल' },
        research: { label: 'गहन शोध अनुरोध', desc: 'विस्तृत शोध रिपोर्ट तैयार करें' },
        'crop-guidance': { label: 'फसल मार्गदर्शन व तकनीक', desc: 'कम लागत के उपयोगी कृषि उपाय' },
        about: { label: 'परिचय व गोपनीयता', desc: 'सहमति नियंत्रण व सहेजी रसीदें' },
      },
    },
    dashboard: {
      eyebrow: 'निःशुल्क AI कृषि बुद्धिमत्ता · संपूर्ण भारत',
      headline: 'सही फसल, लागत और बाजार जानकारी के साथ समझदार खेती करें।',
      subhead:
        'क्या उगाएं, कैसे देखभाल करें, कितनी लागत लगेगी, कहाँ बेचें और भरोसेमंद शोध—बिना अनिवार्य पंजीकरण के पूरी तरह मुफ्त।',
      ctaCropAdvisor: 'फसल सलाहकार',
      ctaPlantDoctor: 'AI फसल डॉक्टर',
      heroCaption: 'सभी 36 राज्यों व केंद्र शासित प्रदेशों में सेवा · English · हिंदी · मराठी',
      yourState: 'आपका राज्य / केंद्र शासित प्रदेश',
      yourDistrict: 'आपका जिला',
      geminiMissingBanner:
        'लाइव AI सुविधाओं के लिए सर्वर पर GEMINI_API_KEY आवश्यक है। अभी आप नमूना डेमो, कैलकुलेटर, मौसम चेतावनी और 17-विषय ज्ञान केंद्र का उपयोग कर सकते हैं।',
      quickTools: 'प्रमुख कृषि उपकरण',
      weatherTitle: 'स्थानीय मौसम व चेतावनी',
      mapLink: '7-दिन मानचित्र',
      temp: 'तापमान',
      humidity: 'नमी',
      rain3d: '3-दिन वर्षा',
      wind: 'हवा',
      noWeatherAlerts:
        'अगले 72 घंटों के लिए Open-Meteo से भारी बारिश, लू या तेज हवा की कोई चेतावनी नहीं है।',
      sourceLabel: 'स्रोत',
      updatedLabel: 'अपडेट समय',
      marketTitle: 'फसल भाव रुझान और बाजार दृष्टिकोण',
      marketSummaryTitle: 'ऐतिहासिक रुझान और बिक्री मार्गदर्शन',
      marketSummaryDesc:
        'सत्यापित ऐतिहासिक मंडी भाव, मौसमी उतार-चढ़ाव, संकेतात्मक मूल्य अनुमान और शुद्ध प्राप्ति कैलकुलेटर देखें—कोई नकली लाइव भाव नहीं।',
      marketRecordsStored: 'सत्यापित ऐतिहासिक रिकॉर्ड',
      marketPrimaryBtn: 'बाजार दृष्टिकोण खोलें',
      buyerDirBtn: 'खरीदार सूची',
      knowledgeTitle: 'व्यावहारिक ज्ञान केंद्र',
      knowledgeCountSuffix: '(17 विषय)',
      knowledgeAttrib:
        'FAO, ICRISAT, CGIAR, USDA, CABI, ICAR और जिला KVK स्रोतों पर आधारित सरल सारांश।',
      researchTitle: 'हाल के शोध अनुरोध',
      researchPlaceholder: 'रेफ़रेंस ID (उदा. FSR-2026-...)',
      researchNotFound: 'यह रेफ़रेंस ID नहीं मिला।',
      shortcuts: {
        diagnoseTitle: 'AI फसल डॉक्टर',
        diagnoseDesc: 'पत्ती की फोटो से दो-विकल्प रोग जांच व ICAR सलाह पाएं।',
        askTitle: 'FarmSetu AI से पूछें',
        askDesc: 'जैविक व वैज्ञानिक समाधानों सहित बहुभाषी प्रश्नोत्तर।',
        soilTitle: 'मिट्टी व पानी लैब',
        soilDesc: 'ICAR व CSSRI मानकों से लैब रिपोर्ट की जांच करें।',
        profitTitle: 'खेती लाभ कैलकुलेटर',
        profitDesc: 'लागत, ब्रेक-ईवन भाव, शुद्ध लाभ और खर्च अनुपात जानें।',
      },
    },
    market: {
      eyebrow: 'ऐतिहासिक विश्लेषण एवं बिक्री मार्गदर्शन',
      title: 'फसल भाव रुझान और बाजार दृष्टिकोण',
      subtitle:
        'फसलों के ऐतिहासिक मूल्य उतार-चढ़ाव, मौसमी पैटर्न और संकेतात्मक बाजार अवसरों को समझें।',
      disclaimerTitle: 'महत्वपूर्ण बाजार अस्वीकरण',
      disclaimerText:
        'फार्मसेतु के बाजार रुझान और दृष्टिकोण संकेतात्मक हैं तथा कृषि योजना और अनुसंधान के लिए हैं। ऐतिहासिक आंकड़े उपलब्ध बाजार रिकॉर्ड पर आधारित हैं। भविष्य की मूल्य सीमाएं केवल अनुमान हैं और ये सुनिश्चित बिक्री मूल्य या वित्तीय सलाह नहीं हैं। गुणवत्ता, मांग, आपूर्ति, स्थान, मौसम और बाजार परिस्थितियों के कारण वास्तविक भाव भिन्न हो सकते हैं। बिक्री का निर्णय लेने से पहले किसान स्वतंत्र रूप से अवसरों की पुष्टि करें।',
      refreshDataBtn: 'डेटा ताजा करें',
      sourceStripTitle: 'बाजार डेटा स्रोत एवं सिंक समय',
      sourceAutoSyncNote:
        'दैनिक सिंक आधिकारिक AGMARKNET (data.gov.in संसाधन 9ef84268-d588-465a-a308-a864a43d0070) सार्वजनिक पहुंच तथा वैकल्पिक CEDA अशोक ऐतिहासिक अभिलेखागार व व्यवस्थापक आयात से चलता है। कोई काल्पनिक भाव नहीं दिखाया जाता।',
      sourceAutoSyncConnected:
        'पूर्ण आधिकारिक बाजार API सिंक और व्यवस्थापक द्वारा सत्यापित ऐतिहासिक रिकॉर्ड दोनों जुड़े हैं।',
      sourceRecordsLabel: 'दैनिक रिकॉर्ड',
      sourceLastUpdatedLabel: 'अंतिम सिंक',
      notUpdatedYet: 'पहला सिंक बाकी',
      tsLastSync: 'अंतिम सिंक',
      tsSourcePublished: 'स्रोत प्रकाशन',
      tsLatestObservation: 'नवीनतम मंडी तिथि',
      granularityDaily: 'दैनिक',
      granularityMonthly: 'मासिक',
      granularityAuto: 'ऑटो',
      coverageLabel: 'डेटा अवधि',
      sourcesLabel: 'स्रोत',
      sourceHealthTitle: 'कॉन्फ़िगर किए गए बाजार डेटा स्रोत',
      sourceModeFull: 'पूर्ण API पहुंच',
      sourceModeSample: 'सार्वजनिक नमूना पहुंच (10 रिकॉर्ड/अनुरोध)',
      sourceModeAuthRequired: 'API कुंजी आवश्यक (HTTP 401)',
      sourceModeManual: 'मैनुअल सत्यापित आयात',
      tabs: {
        trends: 'भाव रुझान',
        outlook: 'संकेतात्मक दृष्टिकोण',
        compare: 'तुलना व शुद्ध प्राप्ति',
        selling: 'बिक्री मार्गदर्शन',
      },
      filters: {
        crop: 'फसल',
        state: 'राज्य',
        district: 'जिला',
        mandi: 'मंडी',
        searchPlaceholder: 'फसल खोजें (उदा. प्याज, सोयाबीन, कपास)...',
        rangeLabel: 'समयावधि',
        chartModeLine: 'लाइन चार्ट',
        chartModeCandle: 'रेंज (OHLC)',
        apply: 'लागू करें',
      },
      stats: {
        avgPrice: 'ऐतिहासिक औसत',
        minPrice: 'न्यूनतम भाव',
        maxPrice: 'अधिकतम भाव',
        movement: 'भाव परिवर्तन',
        momChange: 'मासिक बदलाव (MoM)',
        yoyChange: 'वार्षिक बदलाव (YoY)',
        volatility: 'अस्थिरता',
        tradingDates: 'दर्ज तिथियां',
        perQtl: '₹/क्विंटल',
        trendUpward: 'ऊर्ध्वगामी',
        trendDownward: 'नीचे की ओर',
        trendSideways: 'स्थिर',
        trendInsufficient: 'अपर्याप्त',
      },
      chart: {
        title: 'ऐतिहासिक फसल भाव चार्ट',
        noDataTitle: 'इस चयन के लिए सत्यापित ऐतिहासिक रिकॉर्ड उपलब्ध नहीं हैं',
        noDataBody:
          'FarmSetu कभी भी काल्पनिक या नकली ऐतिहासिक भाव नहीं बनाता। दैनिक सिंक से डेटा संचित होने या व्यवस्थापक द्वारा सत्यापित AGMARKNET/APMC रिकॉर्ड जोड़ने पर चार्ट यहाँ दिखेगा। तब तक तुलना कैलकुलेटर और बिक्री मार्गदर्शन का उपयोग करें।',
        candleNote: 'ऊर्ध्वाधर पट्टियां दिन का सत्यापित न्यूनतम–अधिकतम अंतर और मोडल भाव दिखाती हैं।',
        lineNote: 'हरी रेखा सत्यापित ऐतिहासिक मोडल भाव (₹/क्विंटल) जोड़ती है। संभावित सीमा (जब पर्याप्त डेटा हो) अलग से डैश्ड एम्बर रंग में दिखती है।',
        seasonalTitle: 'मासिक मौसमी पैटर्न (सत्यापित रिकॉर्ड)',
        seasonalNeedMore: 'कम से कम 2 महीनों के सत्यापित रिकॉर्ड होने पर मौसमी तुलना दिखती है।',
        tapHint: 'किसी तारीख का विवरण देखने के लिए चार्ट के बिंदु पर टैप या होवर करें।',
        historicalSeriesLabel: 'ऐतिहासिक मोडल भाव',
        projectedBandLabel: 'संकेतात्मक अनुमान सीमा',
      },
      legend: {
        verified: 'A. सत्यापित ऐतिहासिक मंडी रिकॉर्ड',
        indicative: 'B. ऐतिहासिक डेटा से गणना किए गए संकेतात्मक अनुमान',
        unavailable: 'C. अनुपलब्ध जानकारी',
      },
      outlook: {
        title: 'संकेतात्मक बाजार दृष्टिकोण',
        subtitle:
          'केवल सत्यापित ऐतिहासिक रिकॉर्ड से पारदर्शी सांख्यिकीय गणना। यह भविष्य के पक्के भाव का वादा नहीं है।',
        historicalRange: 'ऐतिहासिक भाव सीमा (न्यूनतम–अधिकतम)',
        estimatedRange: 'अनुमानित संकेतात्मक सीमा (IQR + रुझान)',
        recentMovement: 'हालिया भाव चाल',
        seasonalDemand: 'मौसमी मांग पैटर्न',
        opportunities: 'संभावित बाजार अवसर',
        factors: 'भाव को प्रभावित करने वाले कारक',
        confidence: 'डेटा विश्वसनीयता स्तर',
        methodology: 'गणना की विधि',
        forecastPeriodLabel: 'अनुमान अवधि',
        dataCoverageLabel: 'ऐतिहासिक अवधि',
        methodUsedLabel: 'प्रयुक्त विधि',
        assumptionsLabel: 'मुख्य मान्यताएं',
        marketRisksLabel: 'बाजार जोखिम',
        confidenceHigh: 'उच्च (30+ अवधि / 6+ माह)',
        confidenceModerate: 'मध्यम (12–29 अवधि)',
        confidenceLow: 'कम (5–11 अवधि)',
        confidenceUnavailable: 'उपलब्ध नहीं (<5 तिथियां)',
        insufficientTitle: 'विश्वसनीय दृष्टिकोण के लिए अपर्याप्त डेटा।',
        insufficientBody:
          'अंदाज़े से बचने के लिए संकेतात्मक सीमा निकालने हेतु कम से कम 5 अलग-अलग सत्यापित तारीखों का डेटा आवश्यक है। दैनिक सिंक स्वतः इतिहास संचित करता है।',
        notGuaranteedNote:
          'संकेतात्मक सीमाएं केवल ऐतिहासिक संदर्भ हैं—ये आज के पक्के मंडी भाव या सुनिश्चित मुनाफे की गारंटी नहीं हैं।',
      },
      compare: {
        title: 'फसल और मंडी बाजार तुलना',
        subtitle:
          'फसलों, मंडियों व जिलों के सत्यापित ऐतिहासिक भाव की तुलना अपने परिवहन व बिक्री खर्च के साथ करें।',
        selectPrompt: 'सत्यापित फसल / मंडी तुलना',
        noRecordsNote:
          'अभी सत्यापित ऐतिहासिक तुलना डेटा लोड नहीं हुआ है। नीचे दिए गए शुद्ध प्राप्ति कैलकुलेटर में अपने स्थानीय मंडी भाव डालकर बिक्री विकल्पों की सीधी तुलना करें।',
        colCrop: 'फसल',
        colLocation: 'मंडी / जिला / राज्य',
        colRange: 'न्यूनतम–अधिकतम (₹/क्विं)',
        colAvg: 'औसत मोडल (₹/क्विं)',
        colRecords: 'रिकॉर्ड',
        colMovement: 'परिवर्तन',
        calcTitle: 'संकेतात्मक शुद्ध प्राप्ति कैलकुलेटर',
        calcSubtitle:
          'अनुमानित शुद्ध प्राप्ति = अनुमानित बिक्री आय − परिवहन − हमाली/तुलवाई − आढ़त/कमीशन − अन्य दर्ज खर्च।',
        qtyQtl: 'मात्रा (क्विंटल)',
        estPriceQtl: 'अपेक्षित भाव (₹/क्विंटल)',
        transport: 'परिवहन खर्च (₹)',
        handling: 'हमाली / तुलवाई (₹)',
        commissionPct: 'कमीशन / आढ़त (%)',
        otherExpenses: 'अन्य खर्च (भंडारण/बोरी ₹)',
        grossRevenue: 'अनुमानित बिक्री आय',
        totalDeductions: 'कुल खर्च',
        netRealization: 'अनुमानित शुद्ध प्राप्ति',
        netPerQtl: 'शुद्ध प्रति क्विंटल',
        assumptionsNote:
          'मान्यताएं: कमीशन कुल बिक्री आय के प्रतिशत में जोड़ा जाता है। परिवहन, हमाली और अन्य खर्च पूरे बैच के कुल खर्च हैं। स्थानीय APMC शुल्क की पुष्टि अवश्य करें।',
      },
      selling: {
        title: 'किसान बिक्री मार्गदर्शन',
        subtitle:
          'मौसमी बिक्री समय, भंडारण जानकारी और संकेतात्मक लेबल—ये केवल जानकारी के लिए हैं, वित्तीय सलाह नहीं।',
        typicalSeason: 'सामान्य बिक्री मौसम',
        peakPeriod: 'ऐतिहासिक ऊंचे भाव का समय (मौसमी संदर्भ)',
        leanPeriod: 'ऐतिहासिक कम भाव का समय (मौसमी संदर्भ)',
        storage: 'भंडारण संबंधी बातें',
        demandSupply: 'मांग और आपूर्ति के कारक',
        nearbyMarkets: 'संभावित बाजार माध्यम',
        transportEst: 'परिवहन योजना नोट',
        whyIndicator: 'यह संकेत क्यों दिख रहा है',
        findBuyersBtn: 'खरीदार खोज खोलें',
        signalConsider: 'बिक्री पर विचार करें',
        signalMonitor: 'बाजार पर नजर रखें',
        signalCompare: 'नजदीकी मंडियों की तुलना करें',
        signalInsufficient: 'स्थानीय मंडी भाव जांचें',
        indicatorNote:
          'ये लेबल उपलब्ध ऐतिहासिक औसत पर आधारित सूचनात्मक संकेत हैं—बिक्री की गारंटीशुदा सलाह नहीं।',
      },
      table: {
        title: 'सत्यापित ऐतिहासिक रिकॉर्ड तालिका',
        emptyTitle: 'इन फ़िल्टर से मेल खाते कोई सत्यापित रिकॉर्ड नहीं मिले।',
        emptyBody:
          'आज के स्थानीय भाव के लिए नीचे सरकारी पोर्टल देखें या व्यवस्थापक से सत्यापित ऐतिहासिक डेटा जोड़ने को कहें।',
        colCommodity: 'फसल',
        colMandi: 'मंडी / जिला',
        colMin: 'न्यूनतम (₹/क्विं)',
        colModal: 'मोडल (₹/क्विं)',
        colMax: 'अधिकतम (₹/क्विं)',
        colDate: 'आवक तिथि',
        colSource: 'स्रोत',
      },
      officialLinksTitle: 'आधिकारिक सरकारी भाव एवं बाजार पोर्टल',
    },
    cropAdvisor: {
      eyebrow: 'उन्नत फसल सलाहकार एवं विविधीकरण इंजन',
      subtitle:
        'अपनी मिट्टी, पानी व बजट के अनुसार 5–10 वैकल्पिक फसलों की उपयुक्तता, ₹ लागत-आय अनुमान और तुलनात्मक तालिका देखें।',
      soilType: 'मिट्टी का प्रकार',
      waterAvailability: 'पानी की उपलब्धता',
      waterRainfed: 'केवल वर्षा आधारित',
      waterLimited: 'सीमित कुआं / बोरवेल सिंचाई',
      waterAssured: 'सुनिश्चित नहर / बोरवेल',
      waterDrip: 'ड्रिप सिंचाई उपलब्ध',
      landSize: 'भूमि क्षेत्र (एकड़)',
      investmentCapacity: 'निवेश क्षमता',
      budgetLow: 'कम लागत (₹15,000/एकड़ से कम)',
      budgetModerate: 'मध्यम लागत',
      budgetFlexible: 'लचीला / FPO समर्थित',
      sampleBtn: '6 उदाहरण विकल्प देखें',
      imageCaption: 'निवेश, उपज, पानी और जोखिम की सीधी तुलना के लिए 4 तक फसलें चुनें।',
      recommendationsSuffix: 'सिफारिशें',
      illustrativeSample: 'उदाहरण नमूना',
      liveAiMatch: 'लाइव AI मिलान',
      sortLabel: 'क्रम:',
      sortSuitability: 'उपयुक्तता स्कोर',
      sortNetProfit: 'अनुमानित शुद्ध लाभ / एकड़',
      sortInvestment: 'सबसे कम निवेश',
      waterAll: 'सभी जल स्तर',
      waterLow: 'कम पानी',
      waterMod: 'मध्यम पानी',
      waterHigh: 'अधिक पानी',
      compareTitle: 'तुलनात्मक सारणी',
      selectedSuffix: 'चयनित',
      clearSelection: 'चयन हटाएं',
      factorCol: 'पहलू',
      suitabilityRow: 'उपयुक्तता स्कोर',
      durationRow: 'अवधि',
      waterLevelRow: 'पानी की जरूरत',
      investmentRow: 'अनुमानित निवेश / एकड़',
      revenueRow: 'अनुमानित सकल आय / एकड़',
      netProfitRow: 'अनुमानित शुद्ध लाभ / एकड़*',
      riskRow: 'जोखिम स्तर',
      compareFootnote:
        '*सभी आय व लाभ के आंकड़े केवल योजना के लिए उदाहरण अनुमान हैं; वास्तविक मंडी भाव और उपज मौसमी रूप से बदलते हैं।',
      compareBtn: 'तुलना करें',
      matchLabel: 'मेल',
      investmentLabel: 'निवेश',
      estRevenueLabel: 'अनुमानित आय',
      estNetLabel: 'शुद्ध अनुमान*',
      yieldPriceLabel: 'अपेक्षित उपज व भाव:',
      soilClimateLabel: 'मिट्टी व जलवायु:',
      seedsInputsLabel: 'बीज व इनपुट:',
      harvestStorageLabel: 'कटाई व भंडारण:',
      buyersLabel: 'खरीदार / बाजार:',
      valueAdditionLabel: 'मूल्य संवर्धन:',
      riskLabel: 'जोखिम',
      variableByMandi: 'मंडी अनुसार बदलता है',
      errFailed: 'फसल अवसर प्राप्त नहीं हो सके।',
    },
    profitCalc: {
      title: 'इंटरैक्टिव खेती लाभ कैलकुलेटर',
      subtitle:
        'सभी आंकड़े तुरंत अपडेट होते हैं। पूर्व-भरे मान केवल संदर्भ हैं—उन्हें अपनी वास्तविक स्थानीय लागत व भाव से बदलें।',
      resetBtn: 'रीसेट करें',
      cropPreset: 'फसल उदाहरण',
      landArea: 'खेत का रकबा',
      unit: 'इकाई',
      unitAcre: 'एकड़',
      unitHectare: 'हेक्टेयर (2.47 एकड़)',
      unitGuntha: 'गुंठा (40 = 1 एकड़)',
      unitBigha: 'मानक बीघा (0.625 एकड़)',
      seedCost: 'बीज खर्च (कुल ₹)',
      fertilizerCost: 'खाद / इनपुट (₹)',
      labourCost: 'मजदूरी खर्च (कुल ₹)',
      irrigationCost: 'सिंचाई व बिजली (₹)',
      otherCost: 'अन्य खर्च (किराया/बोरी ₹)',
      cropLabel: 'फसल का नाम',
      yieldQtlAcre: 'उपज (क्विंटल / एकड़)',
      sellingPriceQtl: 'बिक्री भाव (₹ / क्विंटल)',
      transportHandling: 'परिवहन व हमाली (₹)',
      commissionPct: 'मंडी शुल्क / कमीशन (%)',
      totalInvestment: 'कुल निवेश',
      grossRevenue: 'सकल आय',
      estNetProfit: 'अनुमानित शुद्ध लाभ',
      estNetLoss: 'अनुमानित घाटा',
      profitPerAcre: 'लाभ / एकड़',
      estProduction: 'अनुमानित उत्पादन',
      acresUnit: 'एकड़',
      breakEvenPrice: 'लागत-बराबर (ब्रेक-ईवन) भाव',
      costBreakdown: 'खर्च का बंटवारा',
      breakdownLabour: 'मजदूरी',
      breakdownFertilizer: 'खाद व इनपुट',
      breakdownSeed: 'बीज / बुवाई',
      breakdownIrrigation: 'सिंचाई व बिजली',
      breakdownTransport: 'परिवहन व मंडी शुल्क',
      breakdownOther: 'अन्य खर्च',
      presets: {
        soybean: 'सोयाबीन (खरीफ)',
        cotton: 'कपास (बीटी/देसी)',
        wheat: 'गेहूं (रबी)',
        turmeric: 'हल्दी (पकी हुई)',
        chana: 'चना',
        custom: 'अन्य फसल',
      },
    },
    knowledgeHub: {
      eyebrow: 'व्यावहारिक कृषि ज्ञान केंद्र',
      title: 'विश्वसनीय गाइड, जैविक खेती एवं लेख',
      tabLibrary: '17-विषय केंद्र',
      tabOrganic: 'जैविक गाइड (14)',
      tabBlogs: 'किसान ब्लॉग',
      searchPlaceholder: 'सभी 17 विषयों में खोजें (उदा. ड्रिप, मिट्टी, मशरूम, भंडारण)...',
      allCategoriesPrefix: 'सभी 17 ज्ञान श्रेणियां',
      filterAria: 'श्रेणी अनुसार छांटें',
      attributionNote:
        'FAO, ICRISAT, CGIAR, USDA, CABI, ICAR, KVK और सरकारी पोर्टलों को श्रेय देते हुए तैयार सरल सारांश।',
      emptyState: 'आपकी खोज से कोई गाइड मेल नहीं खाया। सभी 17 श्रेणियां देखने के लिए फ़िल्टर हटाएं।',
      verifiedLabel: 'सत्यापित',
      estInvestment: 'अनुमानित निवेश',
      soilClimate: 'मिट्टी व जलवायु',
      waterNeeds: 'पानी की जरूरत',
      stepsHeading: 'चरण-दर-चरण विधि',
      materialsHeading: 'आवश्यक सामग्री',
      indianSuitability: 'भारत के लिए उपयुक्तता',
      advantagesHeading: 'लाभ',
      disadvantagesHeading: 'सीमाएं व सामान्य गलतियां',
      risksLabel: 'ध्यान रखने योग्य जोखिम:',
      sourcesLabel: 'स्रोत:',
      categories: {
        'Crop cultivation': 'फसल खेती',
        'Soil management': 'मिट्टी प्रबंधन',
        'Water and irrigation': 'पानी व सिंचाई',
        'Organic and natural farming': 'जैविक व प्राकृतिक खेती',
        'Pest and disease management': 'कीट व रोग प्रबंधन',
        'Greenhouse and protected cultivation': 'ग्रीनहाउस व संरक्षित खेती',
        'Hydroponics and aquaponics': 'हाइड्रोपोनिक्स व एक्वापोनिक्स',
        Agroforestry: 'कृषि वानिकी',
        'Regenerative agriculture': 'पुनर्जननशील खेती',
        'Medicinal and aromatic crops': 'औषधीय व सुगंधित फसलें',
        Horticulture: 'बागवानी',
        'Agricultural waste utilization': 'कृषि अपशिष्ट उपयोग',
        'Post-harvest management': 'कटाई के बाद प्रबंधन',
        'Food processing and value addition': 'खाद्य प्रसंस्करण व मूल्य संवर्धन',
        'Export-oriented agriculture': 'निर्यात-आधारित खेती',
        'Farm economics and business planning': 'कृषि अर्थशास्त्र व व्यवसाय योजना',
        'Modern agricultural technologies': 'आधुनिक कृषि तकनीक',
      },
    },
    buyers: {
      eyebrow: 'खरीदार खोज और बाजार संपर्क',
      title: 'सत्यापित खरीदार और आधिकारिक सार्वजनिक निर्देशिका',
      subtitle:
        'FarmSetu कभी नकली खरीदार या झूठे फ़ोन नंबर नहीं दिखाता। नीचे आधिकारिक सरकारी बाजार पोर्टल और व्यवस्थापक द्वारा सत्यापित प्रोफ़ाइल दिए गए हैं।',
      searchPlaceholder: 'फसल (हल्दी, सोयाबीन, आम), राज्य या संस्था खोजें...',
      allChannels: 'सभी खरीदार माध्यम',
      typeProcessor: 'प्रोसेसर',
      typeManufacturer: 'खाद्य निर्माता',
      typeExporter: 'निर्यातक',
      typeWholesaler: 'थोक व्यापारी',
      typeBulk: 'थोक खरीदार / मंडी',
      typeFpo: 'FPO संघ',
      emptyVerifiedNote:
        'अभी कोई व्यक्तिगत निजी खरीदार सूची व्यवस्थापक द्वारा सत्यापित नहीं है। सुरक्षित रूप से लाइसेंस प्राप्त APMC खरीदारों व निर्यातकों के लिए नीचे आधिकारिक पोर्टल देखें।',
      verifiedBadge: 'सत्यापित प्रोफ़ाइल',
      officialBadge: 'आधिकारिक पोर्टल',
      cropsLabel: 'फसलें:',
      minQtyLabel: 'न्यूनतम मात्रा:',
      contactLabel: 'संपर्क / पूछताछ:',
      lastVerifiedLabel: 'अंतिम सत्यापन:',
    },
    researchModal: {
      title: 'विस्तार से जानें — गहन कृषि शोध अनुरोध',
      subtitle:
        'ICAR, KVK, FAO और ICRISAT संदर्भों पर आधारित विस्तृत शोध रिपोर्ट तैयार करें। बाद में खोलने के लिए अपना रेफ़रेंस ID सहेजें।',
      nameLabel: 'किसान का नाम (वैकल्पिक)',
      contactLabel: 'ईमेल या मोबाइल (वैकल्पिक, सार्वजनिक नहीं होगा)',
      topicLabel: 'विषय क्षेत्र',
      subjectLabel: 'फसल / मुख्य विषय',
      subjectPlaceholder: 'उदा. हल्दी अंतरफसल, ड्रिप फर्टीगेशन, प्याज भंडारण',
      questionLabel: 'विस्तृत प्रश्न',
      questionPlaceholder: 'अपनी जमीन, सिंचाई, बजट या कृषि प्रश्न का विवरण लिखें...',
      attachLabel: 'वैकल्पिक फोटो या लैब PDF (अधिकतम 10 MB)',
      consentLabel:
        'मैं सहमति देता/देती हूँ कि FarmSetu इस प्रश्न का उपयोग मेरी कृषि शोध रिपोर्ट तैयार करने के लिए करे। यह AI-सहायता प्राप्त शोध है, मानवीय विशेषज्ञ परामर्श नहीं।',
      submitBtn: 'शोध रिपोर्ट तैयार करें',
      submitting: 'रिपोर्ट तैयार हो रही है...',
      doneTitle: 'शोध रिपोर्ट तैयार हो गई',
      refLabel: 'रेफ़रेंस ID',
      disclaimer:
        'यह रिपोर्ट वैज्ञानिक कृषि संदर्भों का सारांश है। यह उपज या बाजारभाव की गारंटी नहीं देती और KVK विशेषज्ञ का विकल्प नहीं है।',
      errFileSize: 'संलग्न फ़ाइल 10 MB से छोटी होनी चाहिए।',
      errFileType: 'केवल JPEG, PNG या PDF फ़ाइल समर्थित हैं।',
      errSubject: 'कृपया फसल या विषय लिखें।',
      errQuestion: 'कृपया अपना शोध प्रश्न कम से कम 15 अक्षरों में लिखें।',
      errConsent: 'आगे बढ़ने के लिए कृपया स्पष्ट सहमति बॉक्स पर टिक करें।',
      errSubmit: 'शोध अनुरोध पूरा नहीं हो सका।',
      execSummary: 'मुख्य सारांश',
      keyFindings: 'प्रमुख वैज्ञानिक निष्कर्ष',
      practicalOptions: 'व्यावहारिक विकल्पों की तुलना',
      estCost: 'अनुमानित खर्च:',
      suitability: 'उपयुक्तता:',
      risks: 'जोखिम:',
      economics: 'अर्थशास्त्र व मान्यताएं',
      dataGaps: 'डेटा की सीमाएं व अनिश्चितताएं',
      references: 'संदर्भ',
      topics: {
        cropPlanning: 'फसल योजना व विविधीकरण',
        diseasePest: 'रोग, कीट व मिट्टी स्वास्थ्य',
        marketBuyers: 'बाजार रुझान व खरीदार खोज',
        processing: 'प्रसंस्करण व मूल्य संवर्धन',
        protected: 'ग्रीनहाउस / हाइड्रोपोनिक्स / आधुनिक तकनीक',
        organic: 'जैविक व पुनर्जननशील खेती',
      },
    },
    weatherMap: {
      eyebrow: 'क्षेत्रीय कृषि-जलवायु मौसम',
      selectedDistrict: 'चयनित कृषि-जलवायु जिला',
      switchDistrict: 'जिला बदलें',
      liveWeatherTitle: 'खेत का मौसम (Open-Meteo)',
      updating: 'अपडेट हो रहा है...',
      liveFeed: 'ताजा डेटा',
      advisory: 'सलाह',
      rain3dLabel: '3-दिन वर्षा',
      windLabel: 'हवा',
      irrigationAdvisory: 'सिंचाई सलाह',
      alertsTitle: 'मौसम चेतावनियां',
      forecast7dTitle: '7-दिन का पूर्वानुमान',
      sourceUpdated: 'स्रोत व अपडेट समय',
    },
    errors: {
      readReportFailed: 'रिपोर्ट फ़ाइल पढ़ी नहीं जा सकी।',
      samplePhotoFailed: 'उदाहरण फोटो लोड नहीं हुई। कृपया अपने फ़ोन से फोटो चुनें।',
      analysisCancelled: 'जांच रद्द की गई। आपकी अपलोड की गई फोटो सुरक्षित हैं।',
      streamUnavailable: 'ब्राउज़र स्ट्रीमिंग सुविधा उपलब्ध नहीं है।',
      incompleteDiagnosis: 'अधूरी जांच प्राप्त हुई। कृपया पुनः प्रयास करें।',
      analysisFailed: 'विश्लेषण पूरा नहीं हो सका।',
      feedbackSaveFailed: 'प्रतिक्रिया सहेजी नहीं जा सकी।',
      reportTooLarge: 'रिपोर्ट फ़ाइल 10 MB की सीमा से बड़ी है।',
      reportAnalyzeFailed: 'रिपोर्ट का विश्लेषण नहीं हो सका।',
      askFailed: 'आपका सवाल संसाधित नहीं हो सका।',
      networkRetry: 'नेटवर्क त्रुटि। कृपया पुनः प्रयास करें।',
      dbIssuePrefix: 'डेटाबेस अनुमति या कनेक्शन समस्या',
    },
    admin: {
      portalTitle: 'FarmSetu एडमिन पोर्टल',
      restrictedBadge: 'केवल अधिकृत प्रशासकों के लिए',
      loginSubtitle: 'FarmSetu प्रबंधन हेतु अपने प्रशासक Firebase खाते से साइन इन करें।',
      emailLabel: 'प्रशासक ईमेल',
      passwordLabel: 'पासवर्ड',
      signInBtn: 'सुरक्षित साइन इन करें',
      signingIn: 'पहचान की पुष्टि हो रही है...',
      forgotPassword: 'पासवर्ड भूल गए?',
      resetBtn: 'रीसेट ईमेल भेजें',
      backToLogin: 'लॉगिन पर वापस जाएं',
      returnToSite: 'मुख्य वेबसाइट पर जाएं',
      signOut: 'लॉग आउट',
      setupGuideBtn: 'प्रथम सुपर एडमिन सेटअप',
      tabs: {
        overview: 'अवलोकन डैशबोर्ड',
        ops: 'सिंक, बाजार व खरीदार',
        blogs: 'ब्लॉग व लेख प्रबंधन',
        consultations: 'किसान परामर्श',
        insights: 'सहमति व सामूहिक निष्कर्ष',
        knowledge: 'ज्ञान आधार',
        ai: 'AI प्रदर्शन व लागत',
        admins: 'प्रशासक',
        settings: 'सिस्टम सेटिंग्स',
        audit: 'ऑडिट लॉग',
      },
      ops: {
        title: 'डेटा सिंक, बाजार आयात, शोध और खरीदार',
        subtitle:
          'Open-Meteo मौसम सिंक, सत्यापित ऐतिहासिक मंडी रिकॉर्ड आयात, वैकल्पिक AGMARKNET सिंक, शोध लॉग और खरीदार सत्यापन के लिए सुपर एडमिन पैनल।',
        weatherSyncTitle: 'मौसम सिंक (Open-Meteo)',
        syncWeatherBtn: 'मौसम अभी सिंक करें',
        syncing: 'सिंक हो रहा है...',
        cachedDistricts: 'कैश किए गए जिले',
        fetchesFailures: 'प्रयास / विफल',
        marketSyncTitle: 'बाजार डेटा व वैकल्पिक AGMARKNET सिंक',
        syncMarketBtn: 'वैकल्पिक सिंक चलाएं',
        apiKeyLabel: 'वैकल्पिक API कुंजी जुड़ी है',
        yes: 'हाँ',
        optionalMissing: 'नहीं (वैकल्पिक — बिना कुंजी के सत्यापित JSON आयात काम करता है)',
        storedRecords: 'सहेजे गए सत्यापित रिकॉर्ड',
        importTitle: 'सत्यापित ऐतिहासिक मंडी रिकॉर्ड आयात करें (JSON)',
        importSubtitle:
          'बिना API कुंजी के चार्ट और दृष्टिकोण दिखाने हेतु AGMARKNET / data.gov.in से डाउनलोड किए गए सत्यापित ऐतिहासिक रिकॉर्ड यहाँ पेस्ट करें।',
        importBtn: 'सत्यापित कर आयात करें',
        importSuccess: 'सत्यापित रिकॉर्ड आयात किए गए।',
        importHint: 'प्रारूप: state, district, mandi, commodity, arrivalDate (YYYY-MM-DD), minPriceInr, maxPriceInr, modalPriceInr वाली सूची।',
        researchLogTitle: 'गहन शोध अनुरोध',
        researchEmpty: 'इस सत्र में अभी कोई गहन शोध अनुरोध नहीं आया है।',
        buyersTitle: 'खरीदार निर्देशिका सत्यापन (Firestore)',
        addBuyerBtn: 'खरीदार जोड़ें',
        buyersEmpty: 'Firestore में अभी कोई निजी खरीदार प्रोफ़ाइल नहीं है।',
        approveBtn: 'स्वीकृत करें',
        verifiedBtn: 'सत्यापित',
        errorsTitle: 'हाल की सिंक व ऐप त्रुटियां',
        noErrors: 'कोई त्रुटि दर्ज नहीं हुई।',
        manualSyncDone: 'मैनुअल सिंक पूरा हुआ।',
        orgPlaceholder: 'सत्यापित संस्था का नाम *',
        cropsPlaceholder: 'खरीदी जाने वाली फसलें (अल्पविराम से अलग) *',
        websitePlaceholder: 'आधिकारिक वेबसाइट लिंक',
        enquiryPlaceholder: 'सार्वजनिक संपर्क ईमेल / डेस्क',
        reqPlaceholder: 'खरीद नियम व ग्रेडिंग मानक *',
      },
    },
  },
  mr: {
    common: {
      brand: 'FarmSetu',
      freeNoLogin: 'मोफत · लॉगिन आवश्यक नाही',
      syncedAt: 'अद्ययावत वेळ',
      offlineBanner:
        'तुम्ही ऑफलाइन आहात. जतन केलेली हवामान माहिती व मार्गदर्शिका दाखवत आहोत—इंटरनेट जोडल्यावर डेटा आपोआप अद्ययावत होईल.',
      footerLine1: 'भारतीय शेतकऱ्यांसाठी मोफत, नफा-निरपेक्ष कृषी मार्गदर्शन.',
      footerLine2: 'खोटे भाव नाहीत · सक्तीची नोंदणी नाही · गोपनीयता-प्रथम',
      languageLabel: 'भाषा',
      stateUt: 'राज्य / केंद्रशासित प्रदेश',
      district: 'जिल्हा',
      allStates: 'सर्व राज्ये',
      allDistricts: 'सर्व जिल्हे',
      allMandis: 'सर्व बाजार समित्या',
      refresh: 'ताजे करा',
      search: 'शोधा',
      clear: 'साफ करा',
      cancel: 'रद्द करा',
      close: 'बंद करा',
      done: 'पूर्ण',
      save: 'जतन करा',
      find: 'शोधा',
      loading: 'लोड होत आहे...',
      retry: 'पुन्हा प्रयत्न करा',
      delete: 'काढा',
      exploreInDetail: 'सविस्तर पहा',
      openModule: 'विभाग उघडा',
      browseAll: 'सर्व पहा',
      officialSite: 'अधिकृत संकेतस्थळ',
      removeFile: 'फाइल काढा',
      errorTitle: 'या विभागात तात्पुरती अडचण आली',
      errorRetryBtn: 'पुन्हा प्रयत्न करा',
      loadingAdmin: 'FarmSetu अ‍ॅडमिन पोर्टल लोड होत आहे...',
      verified: 'पडताळलेले',
      pending: 'प्रलंबित',
      noData: 'उपलब्ध नाही',
    },
    nav: {
      home: 'होम',
      cropAdvisor: 'पीक सल्ला',
      market: 'बाजार',
      knowledge: 'ज्ञान',
      more: 'इतर',
      mainAria: 'मुख्य मेनू',
      mobileAria: 'मोबाईल मेनू',
      tools: {
        diagnose: { label: 'AI पीक डॉक्टर', desc: 'फोटोवरून पीक रोग तपासणी' },
        'ask-ai': { label: 'FarmSetu AI ला विचारा', desc: 'मराठीत शेतीविषयक प्रश्नोत्तरे' },
        'soil-water': { label: 'माती व पाणी लॅब', desc: 'PDF/फोटो अहवाल विश्लेषण' },
        'profit-calc': { label: 'नफा व शेती कॅल्क्युलेटर', desc: 'खर्च, बियाणे, पाणी व जमीन गणित' },
        weather: { label: 'हवामान व इशारे नकाशा', desc: '७-दिवसांचा अंदाज व कृषी विभाग' },
        buyers: { label: 'खरेदीदार शोध', desc: 'पडताळलेले खरेदीदार व शासकीय पोर्टल' },
        research: { label: 'सविस्तर संशोधन विनंती', desc: 'सविस्तर कृषी अहवाल तयार करा' },
        'crop-guidance': { label: 'पीक मार्गदर्शन व तंत्रज्ञान', desc: 'कमी खर्चातील स्मार्ट शेती कल्पना' },
        about: { label: 'माहिती व गोपनीयता', desc: 'संमती नियंत्रण व जतन केलेल्या पावत्या' },
      },
    },
    dashboard: {
      eyebrow: 'मोफत AI कृषी बुद्धिमत्ता · संपूर्ण भारत',
      headline: 'योग्य पीक, खर्च आणि बाजार माहितीसह हुशार शेती करा.',
      subhead:
        'काय पिकवावे, काळजी कशी घ्यावी, किती खर्च येईल, कुठे विकावे आणि विश्वसनीय कृषी माहिती—नोंदणीशिवाय पूर्णपणे मोफत.',
      ctaCropAdvisor: 'पीक सल्लागार',
      ctaPlantDoctor: 'AI पीक डॉक्टर',
      heroCaption: 'सर्व ३६ राज्ये व केंद्रशासित प्रदेशांत सेवा · English · हिंदी · मराठी',
      yourState: 'तुमचे राज्य / केंद्रशासित प्रदेश',
      yourDistrict: 'तुमचा जिल्हा',
      geminiMissingBanner:
        'थेट AI सुविधांसाठी सर्व्हरवर GEMINI_API_KEY आवश्यक आहे. सध्या तुम्ही नमुना प्रात्यक्षिके, कॅल्क्युलेटर, हवामान इशारे आणि १७-विषय ज्ञान केंद्र वापरू शकता.',
      quickTools: 'महत्त्वाची शेती साधने',
      weatherTitle: 'स्थानिक हवामान व इशारे',
      mapLink: '७-दिवस नकाशा',
      temp: 'तापमान',
      humidity: 'आर्द्रता',
      rain3d: '३-दिवस पाऊस',
      wind: 'वारा',
      noWeatherAlerts:
        'पुढील ७२ तासांसाठी Open-Meteo कडून अतिवृष्टी, उष्णतेची लाट किंवा जोरदार वाऱ्याचा कोणताही इशारा नाही.',
      sourceLabel: 'स्रोत',
      updatedLabel: 'अद्ययावत',
      marketTitle: 'पीक भाव कल आणि बाजार अंदाज',
      marketSummaryTitle: 'ऐतिहासिक कल आणि विक्री मार्गदर्शन',
      marketSummaryDesc:
        'पडताळलेले ऐतिहासिक बाजारभाव कल, हंगामी चढ-उतार, संकेतात्मक किंमत अंदाज आणि निव्वळ प्राप्ती कॅल्क्युलेटर पहा—खोटे थेट भाव कधीही दाखवले जात नाहीत.',
      marketRecordsStored: 'पडताळलेल्या ऐतिहासिक नोंदी',
      marketPrimaryBtn: 'बाजार अंदाज उघडा',
      buyerDirBtn: 'खरेदीदार यादी',
      knowledgeTitle: 'व्यावहारिक ज्ञान केंद्र',
      knowledgeCountSuffix: '(१७ विषय)',
      knowledgeAttrib:
        'FAO, ICRISAT, CGIAR, USDA, CABI, ICAR आणि जिल्हा KVK संदर्भांवर आधारित सोपे सारांश.',
      researchTitle: 'अलीकडील संशोधन विनंत्या',
      researchPlaceholder: 'रेफरन्स ID (उदा. FSR-2026-...)',
      researchNotFound: 'हा रेफरन्स ID सापडला नाही.',
      shortcuts: {
        diagnoseTitle: 'AI पीक डॉक्टर',
        diagnoseDesc: 'पानांच्या फोटोवरून दोन-पर्यायी रोग तपासणी व ICAR सल्ला घ्या.',
        askTitle: 'FarmSetu AI ला विचारा',
        askDesc: 'सेंद्रिय व वैज्ञानिक उपायांसह बहुभाषिक प्रश्नोत्तरे.',
        soilTitle: 'माती व पाणी लॅब',
        soilDesc: 'ICAR व CSSRI मानकांशी लॅब अहवालाची तुलना करा.',
        profitTitle: 'शेती नफा कॅल्क्युलेटर',
        profitDesc: 'गुंतवणूक, ब्रेक-इव्हन भाव, निव्वळ नफा व खर्चाचे गणित करा.',
      },
    },
    market: {
      eyebrow: 'ऐतिहासिक विश्लेषण आणि विक्री मार्गदर्शन',
      title: 'पीक भाव कल आणि बाजार अंदाज',
      subtitle:
        'पिकांच्या ऐतिहासिक बाजारभावातील चढ-उतार, हंगामी कल आणि संकेतात्मक बाजार संधी समजून घ्या.',
      disclaimerTitle: 'महत्त्वाची बाजार सूचना',
      disclaimerText:
        'फार्मसेतूचे बाजार कल आणि अंदाज हे संकेतात्मक असून कृषी नियोजन व संशोधनासाठी आहेत. ऐतिहासिक आकडेवारी उपलब्ध बाजार नोंदींवर आधारित आहे. भविष्यातील भाव श्रेणी हे फक्त अंदाज असून ते हमी विक्री दर किंवा आर्थिक सल्ला नाहीत. गुणवत्ता, मागणी, पुरवठा, ठिकाण, हवामान आणि बाजार परिस्थितीनुसार प्रत्यक्ष दर बदलू शकतात. विक्रीचा निर्णय घेण्यापूर्वी शेतकऱ्यांनी स्वतंत्रपणे संधींची पडताळणी करावी.',
      refreshDataBtn: 'माहिती ताजी करा',
      sourceStripTitle: 'बाजार डेटा स्रोत आणि सिंक वेळा',
      sourceAutoSyncNote:
        'दैनंदिन सिंक अधिकृत AGMARKNET (data.gov.in संसाधन 9ef84268-d588-465a-a308-a864a43d0070) सार्वजनिक प्रवेश तसेच पर्यायी CEDA अशोका ऐतिहासिक नोंदी व अ‍ॅडमिन आयातीद्वारे चालतो. खोटे भाव दाखवले जात नाहीत.',
      sourceAutoSyncConnected:
        'पूर्ण अधिकृत बाजार API सिंक आणि अ‍ॅडमिनने पडताळलेल्या ऐतिहासिक नोंदी दोन्ही जोडल्या आहेत.',
      sourceRecordsLabel: 'दैनंदिन नोंदी',
      sourceLastUpdatedLabel: 'शेवटचा सिंक',
      notUpdatedYet: 'पहिला सिंक प्रलंबित',
      tsLastSync: 'शेवटचा सिंक',
      tsSourcePublished: 'स्रोत प्रकाशन',
      tsLatestObservation: 'ताजी बाजार तारीख',
      granularityDaily: 'दैनंदिन',
      granularityMonthly: 'मासिक',
      granularityAuto: 'ऑटो',
      coverageLabel: 'डेटा कालावधी',
      sourcesLabel: 'स्रोत',
      sourceHealthTitle: 'जोडलेले बाजार डेटा स्रोत',
      sourceModeFull: 'पूर्ण API प्रवेश',
      sourceModeSample: 'सार्वजनिक नमुना प्रवेश (10 नोंदी/विनंती)',
      sourceModeAuthRequired: 'API की आवश्यक (HTTP 401)',
      sourceModeManual: 'मॅन्युअल पडताळलेली आयात',
      tabs: {
        trends: 'भाव कल',
        outlook: 'संकेतात्मक अंदाज',
        compare: 'तुलना व निव्वळ प्राप्ती',
        selling: 'विक्री मार्गदर्शन',
      },
      filters: {
        crop: 'पीक',
        state: 'राज्य',
        district: 'जिल्हा',
        mandi: 'बाजार समिती',
        searchPlaceholder: 'पीक शोधा (उदा. कांदा, सोयाबीन, कापूस)...',
        rangeLabel: 'कालावधी',
        chartModeLine: 'रेषा आलेख',
        chartModeCandle: 'श्रेणी (OHLC)',
        apply: 'लागू करा',
      },
      stats: {
        avgPrice: 'ऐतिहासिक सरासरी',
        minPrice: 'किमान भाव',
        maxPrice: 'कमाल भाव',
        movement: 'भावातील बदल',
        momChange: 'मासिक बदल (MoM)',
        yoyChange: 'वार्षिक बदल (YoY)',
        volatility: 'अस्थिरता',
        tradingDates: 'नोंद तारखा',
        perQtl: '₹/क्विंटल',
        trendUpward: 'वाढता कल',
        trendDownward: 'घटता कल',
        trendSideways: 'स्थिर',
        trendInsufficient: 'अपुरा डेटा',
      },
      chart: {
        title: 'ऐतिहासिक पीक भाव आलेख',
        noDataTitle: 'या निवडीसाठी पडताळलेल्या ऐतिहासिक नोंदी उपलब्ध नाहीत',
        noDataBody:
          'FarmSetu कधीही काल्पनिक किंवा खोटे ऐतिहासिक भाव तयार करत नाही. दैनंदिन सिंकमधून माहिती जमा झाल्यावर किंवा अ‍ॅडमिनने पडताळलेल्या AGMARKNET/APMC नोंदी जोडल्यावर आलेख येथे दिसेल. तोपर्यंत तुलना कॅल्क्युलेटर आणि विक्री मार्गदर्शनाचा वापर करा.',
        candleNote: 'उभ्या पट्ट्या दिवसाचा पडताळलेला किमान–कमाल फरक आणि मोडल भाव दर्शवतात.',
        lineNote: 'हिरवी रेषा पडताळलेले ऐतिहासिक मोडल भाव (₹/क्विंटल) जोडते. अंदाजित श्रेणी (पुरेशा डेटावर) स्वतंत्र डॅश्ड पिवळ्या रंगात दिसते.',
        seasonalTitle: 'मासिक हंगामी कल (पडताळलेल्या नोंदी)',
        seasonalNeedMore: 'किमान २ महिन्यांच्या पडताळलेल्या नोंदी उपलब्ध झाल्यावर हंगामी तुलना दिसेल.',
        tapHint: 'तारखेचा तपशील पाहण्यासाठी आलेखावरील बिंदूवर टॅप किंवा होव्हर करा.',
        historicalSeriesLabel: 'ऐतिहासिक मोडल भाव',
        projectedBandLabel: 'संकेतात्मक अंदाज श्रेणी',
      },
      legend: {
        verified: 'A. पडताळलेल्या ऐतिहासिक बाजार नोंदी',
        indicative: 'B. ऐतिहासिक माहितीवरून काढलेले संकेतात्मक अंदाज',
        unavailable: 'C. उपलब्ध नसलेली माहिती',
      },
      outlook: {
        title: 'संकेतात्मक बाजार अंदाज',
        subtitle:
          'केवळ पडताळलेल्या ऐतिहासिक नोंदींवरून पारदर्शक सांख्यिकीय गणना. हा भविष्यातील खात्रीशीर भाव नाही.',
        historicalRange: 'ऐतिहासिक भाव श्रेणी (किमान–कमाल)',
        estimatedRange: 'अंदाजित संकेतात्मक श्रेणी (IQR + कल)',
        recentMovement: 'अलीकडील भाव हालचाल',
        seasonalDemand: 'हंगामी मागणीचा कल',
        opportunities: 'संभाव्य बाजार संधी',
        factors: 'भावावर परिणाम करणारे घटक',
        confidence: 'डेटा विश्वासार्हता पातळी',
        methodology: 'गणना पद्धत',
        forecastPeriodLabel: 'अंदाज कालावधी',
        dataCoverageLabel: 'ऐतिहासिक कालावधी',
        methodUsedLabel: 'वापरलेली पद्धत',
        assumptionsLabel: 'मुख्य गृहीतके',
        marketRisksLabel: 'बाजार जोखीम',
        confidenceHigh: 'उच्च (३०+ कालावधी / ६+ महिने)',
        confidenceModerate: 'मध्यम (१२–२९ कालावधी)',
        confidenceLow: 'कमी (५–११ कालावधी)',
        confidenceUnavailable: 'उपलब्ध नाही (<५ तारखा)',
        insufficientTitle: 'विश्वासार्ह अंदाजासाठी अपुरा डेटा आहे.',
        insufficientBody:
          'अंदाज लावणे टाळण्यासाठी संकेतात्मक श्रेणी काढायला किमान ५ वेगवेगळ्या पडताळलेल्या तारखांची माहिती आवश्यक आहे. दैनंदिन सिंक आपोआप इतिहास साठवतो.',
        notGuaranteedNote:
          'संकेतात्मक श्रेणी फक्त ऐतिहासिक संदर्भासाठी आहेत—ते आजचे खात्रीशीर बाजारभाव किंवा नफ्याची हमी नाहीत.',
      },
      compare: {
        title: 'पीक व बाजार समिती तुलना',
        subtitle:
          'पिके, बाजार समित्या आणि जिल्ह्यांतील ऐतिहासिक भावांची तुलना तुमच्या प्रत्यक्ष विक्री खर्चासह करा.',
        selectPrompt: 'पडताळलेली पीक / बाजार तुलना',
        noRecordsNote:
          'अद्याप पडताळलेली ऐतिहासिक तुलना माहिती जोडलेली नाही. खालील निव्वळ प्राप्ती कॅल्क्युलेटरमध्ये तुमचे स्थानिक भाव टाकून विक्री पर्यायांची थेट तुलना करा.',
        colCrop: 'पीक',
        colLocation: 'बाजार समिती / जिल्हा / राज्य',
        colRange: 'किमान–कमाल (₹/क्विं)',
        colAvg: 'सरासरी मोडल (₹/क्विं)',
        colRecords: 'नोंदी',
        colMovement: 'बदल',
        calcTitle: 'संकेतात्मक निव्वळ प्राप्ती कॅल्क्युलेटर',
        calcSubtitle:
          'अंदाजित निव्वळ प्राप्ती = अंदाजित विक्री उत्पन्न − वाहतूक − हमाली/वजन − आडत/कमिशन − इतर नोंद खर्च.',
        qtyQtl: 'प्रमाण (क्विंटल)',
        estPriceQtl: 'अपेक्षित भाव (₹/क्विंटल)',
        transport: 'वाहतूक खर्च (₹)',
        handling: 'हमाली / वजन खर्च (₹)',
        commissionPct: 'कमिशन / आडत (%)',
        otherExpenses: 'इतर खर्च (साठवणूक/पोती ₹)',
        grossRevenue: 'अंदाजित विक्री उत्पन्न',
        totalDeductions: 'एकूण खर्च',
        netRealization: 'अंदाजित निव्वळ प्राप्ती',
        netPerQtl: 'निव्वळ प्रति क्विंटल',
        assumptionsNote:
          'गृहीतके: कमिशन एकूण विक्री उत्पन्नाच्या टक्केवारीत मोजले जाते. वाहतूक, हमाली आणि इतर खर्च संपूर्ण लॉटसाठी आहेत. स्थानिक APMC शुल्काची खात्री करून घ्या.',
      },
      selling: {
        title: 'शेतकरी विक्री मार्गदर्शन',
        subtitle:
          'हंगामी विक्री कालावधी, साठवणूक सूचना आणि संकेतात्मक लेबल—हे केवळ माहितीसाठी आहेत, आर्थिक सल्ला नाहीत.',
        typicalSeason: 'सामान्य विक्री हंगाम',
        peakPeriod: 'ऐतिहासिक उच्च भावाचा काळ (हंगामी संदर्भ)',
        leanPeriod: 'ऐतिहासिक कमी भावाचा काळ (हंगामी संदर्भ)',
        storage: 'साठवणुकीबाबत काळजी',
        demandSupply: 'मागणी व पुरवठ्याचे घटक',
        nearbyMarkets: 'संभाव्य बाजार मार्ग',
        transportEst: 'वाहतूक नियोजन सूचना',
        whyIndicator: 'हा संकेत का दिसतो आहे',
        findBuyersBtn: 'खरेदीदार शोध उघडा',
        signalConsider: 'विक्रीचा विचार करा',
        signalMonitor: 'बाजारावर लक्ष ठेवा',
        signalCompare: 'जवळच्या बाजारांची तुलना करा',
        signalInsufficient: 'स्थानिक बाजारभाव तपासा',
        indicatorNote:
          'हे लेबल उपलब्ध ऐतिहासिक सरासरीवर आधारित माहितीदर्शक संकेत आहेत—खात्रीशीर विक्री सल्ला नाहीत.',
      },
      table: {
        title: 'पडताळलेल्या ऐतिहासिक नोंदींचा तक्ता',
        emptyTitle: 'या फिल्टरशी जुळणाऱ्या पडताळलेल्या नोंदी आढळल्या नाहीत.',
        emptyBody:
          'आजच्या स्थानिक भावासाठी खालील शासकीय पोर्टल पहा किंवा अ‍ॅडमिनकडून पडताळलेला ऐतिहासिक डेटा अपलोड करून घ्या.',
        colCommodity: 'पीक',
        colMandi: 'बाजार समिती / जिल्हा',
        colMin: 'किमान (₹/क्विं)',
        colModal: 'मोडल (₹/क्विं)',
        colMax: 'कमाल (₹/क्विं)',
        colDate: 'आवक तारीख',
        colSource: 'स्रोत',
      },
      officialLinksTitle: 'अधिकृत शासकीय भाव व बाजार पोर्टल',
    },
    cropAdvisor: {
      eyebrow: 'प्रगत पीक सल्लागार आणि विविधीकरण इंजिन',
      subtitle:
        'तुमची माती, पाणी व गुंतवणुकीनुसार ५–१० पर्यायी पिकांची उपयुक्तता, ₹ खर्च-नफा अंदाज आणि समोरासमोर तुलना पहा.',
      soilType: 'मातीचा प्रकार',
      waterAvailability: 'पाण्याची उपलब्धता',
      waterRainfed: 'केवळ पावसावर आधारित',
      waterLimited: 'मर्यादित विहीर / बोअरवेल सिंचन',
      waterAssured: 'खात्रीशीर कालवा / बोअरवेल',
      waterDrip: 'ठिबक सिंचन उपलब्ध',
      landSize: 'जमीन क्षेत्र (एकर)',
      investmentCapacity: 'गुंतवणूक क्षमता',
      budgetLow: 'कमी खर्च (₹१५,०००/एकर पेक्षा कमी)',
      budgetModerate: 'मध्यम खर्च',
      budgetFlexible: 'लवचिक / FPO समर्थित',
      sampleBtn: '६ नमुना पर्याय पहा',
      imageCaption: 'गुंतवणूक, उत्पादन, पाणी आणि जोखमीची थेट तुलना करण्यासाठी ४ पर्यंत पिके निवडा.',
      recommendationsSuffix: 'शिफारसी',
      illustrativeSample: 'उदाहरण नमुना',
      liveAiMatch: 'थेट AI जुळणी',
      sortLabel: 'क्रम:',
      sortSuitability: 'योग्यता गुण',
      sortNetProfit: 'अंदाजित निव्वळ नफा / एकर',
      sortInvestment: 'सर्वात कमी गुंतवणूक',
      waterAll: 'सर्व पाणी पातळी',
      waterLow: 'कमी पाणी',
      waterMod: 'मध्यम पाणी',
      waterHigh: 'जास्त पाणी',
      compareTitle: 'समोरासमोर तुलना',
      selectedSuffix: 'निवडलेले',
      clearSelection: 'निवड काढा',
      factorCol: 'घटक',
      suitabilityRow: 'योग्यता गुण',
      durationRow: 'कालावधी',
      waterLevelRow: 'पाण्याची गरज',
      investmentRow: 'अंदाजित गुंतवणूक / एकर',
      revenueRow: 'अंदाजित एकूण उत्पन्न / एकर',
      netProfitRow: 'अंदाजित निव्वळ नफा / एकर*',
      riskRow: 'जोखीम पातळी',
      compareFootnote:
        '*सर्व उत्पन्न व नफ्याचे आकडे केवळ नियोजनासाठी अंदाजित आहेत; प्रत्यक्ष बाजारभाव व उत्पादन हंगामानुसार बदलतात.',
      compareBtn: 'तुलना करा',
      matchLabel: 'जुळणी',
      investmentLabel: 'गुंतवणूक',
      estRevenueLabel: 'अंदाजित उत्पन्न',
      estNetLabel: 'निव्वळ अंदाज*',
      yieldPriceLabel: 'अपेक्षित उत्पादन व भाव:',
      soilClimateLabel: 'माती व हवामान:',
      seedsInputsLabel: 'बियाणे व निविष्ठा:',
      harvestStorageLabel: 'काढणी व साठवणूक:',
      buyersLabel: 'खरेदीदार / बाजारपेठ:',
      valueAdditionLabel: 'मूल्यवर्धन:',
      riskLabel: 'जोखीम',
      variableByMandi: 'बाजार समितीनुसार बदलते',
      errFailed: 'पीक संधी मिळवता आल्या नाहीत.',
    },
    profitCalc: {
      title: 'इंटरअ‍ॅक्टिव्ह शेती नफा कॅल्क्युलेटर',
      subtitle:
        'सर्व आकडे लगेच बदलतात. पूर्व-भरलेले मान फक्त संदर्भासाठी आहेत—त्यांच्या जागी तुमचा स्थानिक खर्च व भाव टाका.',
      resetBtn: 'रीसेट करा',
      cropPreset: 'पीक नमुना',
      landArea: 'जमिनीचे क्षेत्रफळ',
      unit: 'एकक',
      unitAcre: 'एकर',
      unitHectare: 'हेक्टर (२.४७ एकर)',
      unitGuntha: 'गुंठा (४० = १ एकर)',
      unitBigha: 'मानक बिघा (०.६२५ एकर)',
      seedCost: 'बियाणे खर्च (एकूण ₹)',
      fertilizerCost: 'खते / निविष्ठा (₹)',
      labourCost: 'मजुरी खर्च (एकूण ₹)',
      irrigationCost: 'सिंचन व वीज (₹)',
      otherCost: 'इतर खर्च (भाडे/पोती ₹)',
      cropLabel: 'पिकाचे नाव',
      yieldQtlAcre: 'उत्पादन (क्विंटल / एकर)',
      sellingPriceQtl: 'विक्री दर (₹ / क्विंटल)',
      transportHandling: 'वाहतूक व हमाली (₹)',
      commissionPct: 'बाजार शुल्क / कमिशन (%)',
      totalInvestment: 'एकूण गुंतवणूक',
      grossRevenue: 'एकूण उत्पन्न',
      estNetProfit: 'अंदाजित निव्वळ नफा',
      estNetLoss: 'अंदाजित तोटा',
      profitPerAcre: 'नफा / एकर',
      estProduction: 'अंदाजित उत्पादन',
      acresUnit: 'एकर',
      breakEvenPrice: 'ब्रेक-इव्हन (ना-नफा ना-तोटा) भाव',
      costBreakdown: 'खर्चाचे विभाजन',
      breakdownLabour: 'मजुरी',
      breakdownFertilizer: 'खते व निविष्ठा',
      breakdownSeed: 'बियाणे / पेरणी',
      breakdownIrrigation: 'सिंचन व वीज',
      breakdownTransport: 'वाहतूक व बाजार शुल्क',
      breakdownOther: 'इतर खर्च',
      presets: {
        soybean: 'सोयाबीन (खरीप)',
        cotton: 'कापूस (बीटी/देशी)',
        wheat: 'गहू (रब्बी)',
        turmeric: 'हळद (वाळवलेली)',
        chana: 'हरभरा',
        custom: 'इतर पीक',
      },
    },
    knowledgeHub: {
      eyebrow: 'व्यावहारिक कृषी ज्ञान केंद्र',
      title: 'विश्वासार्ह मार्गदर्शिका, सेंद्रिय शेती आणि लेख',
      tabLibrary: '१७-विषय केंद्र',
      tabOrganic: 'सेंद्रिय मार्गदर्शिका (१४)',
      tabBlogs: 'शेतकरी ब्लॉग',
      searchPlaceholder: 'सर्व १७ विषयांमध्ये शोधा (उदा. ठिबक, माती, मशरूम, साठवणूक)...',
      allCategoriesPrefix: 'सर्व १७ ज्ञान विभाग',
      filterAria: 'विभागानुसार निवडा',
      attributionNote:
        'FAO, ICRISAT, CGIAR, USDA, CABI, ICAR, KVK आणि शासकीय पोर्टलांचा संदर्भ देऊन तयार केलेले मूळ सोपे सारांश.',
      emptyState: 'तुमच्या शोधाशी कोणतीही मार्गदर्शिका जुळली नाही. सर्व १७ विभाग पाहण्यासाठी फिल्टर काढा.',
      verifiedLabel: 'पडताळलेले',
      estInvestment: 'अंदाजित गुंतवणूक',
      soilClimate: 'माती व हवामान',
      waterNeeds: 'पाण्याची गरज',
      stepsHeading: 'टप्प्याटप्प्याने प्रक्रिया',
      materialsHeading: 'आवश्यक साहित्य',
      indianSuitability: 'भारतासाठी उपयुक्तता',
      advantagesHeading: 'फायदे',
      disadvantagesHeading: 'तोटे व सामान्य चुका',
      risksLabel: 'लक्षात घेण्यासारखे धोके:',
      sourcesLabel: 'स्रोत:',
      categories: {
        'Crop cultivation': 'पीक लागवड',
        'Soil management': 'माती व्यवस्थापन',
        'Water and irrigation': 'पाणी व सिंचन',
        'Organic and natural farming': 'सेंद्रिय व नैसर्गिक शेती',
        'Pest and disease management': 'कीड व रोग व्यवस्थापन',
        'Greenhouse and protected cultivation': 'हरितगृह व संरक्षित शेती',
        'Hydroponics and aquaponics': 'हायड्रोपोनिक्स व अ‍ॅक्वापोनिक्स',
        Agroforestry: 'कृषी वनीकरण',
        'Regenerative agriculture': 'पुनर्जननशील शेती',
        'Medicinal and aromatic crops': 'औषधी व सुगंधी पिके',
        Horticulture: 'फलोत्पादन व भाजीपाला',
        'Agricultural waste utilization': 'कृषी कचरा व्यवस्थापन',
        'Post-harvest management': 'काढणीपश्चात व्यवस्थापन',
        'Food processing and value addition': 'अन्न प्रक्रिया व मूल्यवर्धन',
        'Export-oriented agriculture': 'निर्यातक्षम शेती',
        'Farm economics and business planning': 'शेती अर्थशास्त्र व व्यवसाय नियोजन',
        'Modern agricultural technologies': 'आधुनिक कृषी तंत्रज्ञान',
      },
    },
    buyers: {
      eyebrow: 'खरेदीदार शोध आणि बाजारपेठ जोडणी',
      title: 'पडताळलेले खरेदीदार व अधिकृत सार्वजनिक निर्देशिका',
      subtitle:
        'FarmSetu कधीही खोटे खरेदीदार किंवा बनावट फोन नंबर दाखवत नाही. खाली अधिकृत शासकीय बाजार पोर्टल आणि अ‍ॅडमिनने पडताळलेली प्रोफाइल्स दिली आहेत.',
      searchPlaceholder: 'पीक (हळद, सोयाबीन, आंबा), राज्य किंवा संस्था शोधा...',
      allChannels: 'सर्व खरेदीदार मार्ग',
      typeProcessor: 'प्रक्रियादार',
      typeManufacturer: 'अन्न उत्पादक',
      typeExporter: 'निर्यातदार',
      typeWholesaler: 'घाऊक व्यापारी',
      typeBulk: 'मोठे खरेदीदार / बाजार समिती',
      typeFpo: 'FPO महासंघ',
      emptyVerifiedNote:
        'अद्याप कोणतीही खाजगी खरेदीदार नोंद अ‍ॅडमिनने पडताळलेली नाही. सुरक्षितपणे परवानाधारक APMC खरेदीदार व निर्यातदार शोधण्यासाठी खालील अधिकृत पोर्टल वापरा.',
      verifiedBadge: 'पडताळलेले प्रोफाइल',
      officialBadge: 'अधिकृत पोर्टल',
      cropsLabel: 'पिके:',
      minQtyLabel: 'किमान प्रमाण:',
      contactLabel: 'संपर्क / चौकशी:',
      lastVerifiedLabel: 'शेवटची पडताळणी:',
    },
    researchModal: {
      title: 'सविस्तर संशोधन विनंती',
      subtitle:
        'ICAR, KVK, FAO आणि ICRISAT संदर्भांवर आधारित सविस्तर कृषी अहवाल तयार करा. हा अहवाल नंतर पाहण्यासाठी तुमचा रेफरन्स ID जतन करा.',
      nameLabel: 'शेतकऱ्याचे नाव (ऐच्छिक)',
      contactLabel: 'ईमेल किंवा मोबाईल (ऐच्छिक, गोपनीय राहील)',
      topicLabel: 'विषय विभाग',
      subjectLabel: 'पीक / मुख्य विषय',
      subjectPlaceholder: 'उदा. हळद आंतरपीक, ठिबक विद्राव्य खते, कांदा साठवणूक',
      questionLabel: 'सविस्तर प्रश्न',
      questionPlaceholder: 'तुमची जमीन, सिंचन, बजेट किंवा शेतीविषयक प्रश्न लिहा...',
      attachLabel: 'ऐच्छिक फोटो किंवा तपासणी अहवाल PDF (कमाल १० MB)',
      consentLabel:
        'मी संमती देतो/देते की FarmSetu हा प्रश्न केवळ माझा कृषी संशोधन अहवाल तयार करण्यासाठी वापरेल. हा AI-आधारित अहवाल असून प्रत्यक्ष तज्ज्ञ सल्ल्याचा पर्याय नाही.',
      submitBtn: 'सविस्तर अहवाल तयार करा',
      submitting: 'अहवाल तयार होत आहे...',
      doneTitle: 'संशोधन अहवाल तयार झाला',
      refLabel: 'रेफरन्स ID',
      disclaimer:
        'हा अहवाल कृषी संदर्भांवर आधारित असून उत्पादन किंवा बाजारभावाची हमी देत नाही. आवश्यक असल्यास जवळच्या KVK शी संपर्क साधा.',
      errFileSize: 'जोडलेली फाइल १० MB पेक्षा लहान असावी.',
      errFileType: 'फक्त JPEG, PNG किंवा PDF फाइल्स चालतात.',
      errSubject: 'कृपया पीक किंवा विषय लिहा.',
      errQuestion: 'कृपया तुमचा प्रश्न किमान १५ अक्षरांत लिहा.',
      errConsent: 'पुढे जाण्यासाठी कृपया संमती चौकटीत खूण करा.',
      errSubmit: 'संशोधन विनंती पूर्ण करता आली नाही.',
      execSummary: 'मुख्य सारांश',
      keyFindings: 'महत्त्वाचे वैज्ञानिक निष्कर्ष',
      practicalOptions: 'व्यावहारिक पर्यायांची तुलना',
      estCost: 'अंदाजित खर्च:',
      suitability: 'उपयुक्तता:',
      risks: 'धोके:',
      economics: 'अर्थशास्त्र व गृहीतके',
      dataGaps: 'माहितीच्या मर्यादा व अनिश्चितता',
      references: 'संदर्भ',
      topics: {
        cropPlanning: 'पीक नियोजन व विविधीकरण',
        diseasePest: 'रोग, कीड व माती आरोग्य',
        marketBuyers: 'बाजार कल व खरेदीदार शोध',
        processing: 'प्रक्रिया व मूल्यवर्धन',
        protected: 'हरितगृह / हायड्रोपोनिक्स / आधुनिक तंत्रज्ञान',
        organic: 'सेंद्रिय व पुनर्जननशील शेती',
      },
    },
    weatherMap: {
      eyebrow: 'प्रादेशिक कृषी-हवामान संदर्भ',
      selectedDistrict: 'निवडलेला कृषी-हवामान जिल्हा',
      switchDistrict: 'जिल्हा बदला',
      liveWeatherTitle: 'शेताचे हवामान (Open-Meteo)',
      updating: 'अद्ययावत होत आहे...',
      liveFeed: 'ताजी माहिती',
      advisory: 'सल्ला',
      rain3dLabel: '३-दिवस पाऊस',
      windLabel: 'वारा',
      irrigationAdvisory: 'सिंचन सल्ला',
      alertsTitle: 'हवामान इशारे',
      forecast7dTitle: '७-दिवसांचा अंदाज',
      sourceUpdated: 'स्रोत व अद्ययावत वेळ',
    },
    errors: {
      readReportFailed: 'अहवाल फाइल वाचता आली नाही.',
      samplePhotoFailed: 'नमुना फोटो लोड झाला नाही. कृपया तुमच्या फोनमधून फोटो निवडा.',
      analysisCancelled: 'तपासणी रद्द केली. तुमचे अपलोड केलेले फोटो सुरक्षित आहेत.',
      streamUnavailable: 'ब्राउझर स्ट्रीमिंग सुविधा उपलब्ध नाही.',
      incompleteDiagnosis: 'अपूर्ण तपासणी मिळाली. कृपया पुन्हा प्रयत्न करा.',
      analysisFailed: 'विश्लेषण पूर्ण होऊ शकले नाही.',
      feedbackSaveFailed: 'अभिप्राय जतन करता आला नाही.',
      reportTooLarge: 'अहवाल फाइल १० MB मर्यादेपेक्षा मोठी आहे.',
      reportAnalyzeFailed: 'अहवालाचे विश्लेषण होऊ शकले नाही.',
      askFailed: 'तुमचा प्रश्न सोडवता आला नाही.',
      networkRetry: 'इंटरनेट त्रुटी. कृपया पुन्हा प्रयत्न करा.',
      dbIssuePrefix: 'डेटाबेस परवानगी किंवा संपर्क अडचण',
    },
    admin: {
      portalTitle: 'FarmSetu अ‍ॅडमिन पोर्टल',
      restrictedBadge: 'केवळ अधिकृत प्रशासकांसाठी',
      loginSubtitle: 'FarmSetu व्यवस्थापनासाठी तुमच्या प्रशासक Firebase खात्याने साइन इन करा.',
      emailLabel: 'प्रशासक ईमेल',
      passwordLabel: 'पासवर्ड',
      signInBtn: 'सुरक्षित साइन इन करा',
      signingIn: 'ओळख तपासत आहे...',
      forgotPassword: 'पासवर्ड विसरलात?',
      resetBtn: 'पासवर्ड रीसेट ईमेल पाठवा',
      backToLogin: 'लॉगिनकडे परत जा',
      returnToSite: 'मुख्य वेबसाइटवर जा',
      signOut: 'लॉग आउट',
      setupGuideBtn: 'प्रथम सुपर अ‍ॅडमिन सेटअप',
      tabs: {
        overview: 'आढावा डॅशबोर्ड',
        ops: 'सिंक, बाजार व खरेदीदार',
        blogs: 'ब्लॉग व लेख व्यवस्थापन',
        consultations: 'शेतकरी सल्ला नोंदी',
        insights: 'संमती व एकत्रित माहिती',
        knowledge: 'ज्ञान भांडार',
        ai: 'AI कार्यप्रदर्शन व खर्च',
        admins: 'प्रशासक',
        settings: 'सिस्टम सेटिंग्ज',
        audit: 'ऑडिट नोंदी',
      },
      ops: {
        title: 'डेटा सिंक, बाजार आयात, संशोधन आणि खरेदीदार',
        subtitle:
          'Open-Meteo हवामान सिंक, पडताळलेल्या ऐतिहासिक बाजार नोंदी आयात, पर्यायी AGMARKNET सिंक, संशोधन नोंदी व खरेदीदार पडताळणीसाठी सुपर अ‍ॅडमिन पॅनल.',
        weatherSyncTitle: 'हवामान सिंक (Open-Meteo)',
        syncWeatherBtn: 'हवामान सिंक करा',
        syncing: 'सिंक सुरू आहे...',
        cachedDistricts: 'जतन जिल्हे',
        fetchesFailures: 'प्रयत्न / अयशस्वी',
        marketSyncTitle: 'बाजार माहिती व पर्यायी AGMARKNET सिंक',
        syncMarketBtn: 'पर्यायी सिंक चालवा',
        apiKeyLabel: 'पर्यायी API की जोडलेली आहे',
        yes: 'होय',
        optionalMissing: 'नाही (पर्यायी — की शिवाय पडताळलेला JSON आयात चालतो)',
        storedRecords: 'जतन केलेल्या पडताळलेल्या नोंदी',
        importTitle: 'पडताळलेल्या ऐतिहासिक बाजार नोंदी आयात करा (JSON)',
        importSubtitle:
          'API की शिवाय आलेख व अंदाज दाखवण्यासाठी AGMARKNET / data.gov.in वरून डाउनलोड केलेल्या पडताळलेल्या नोंदी येथे पेस्ट करा.',
        importBtn: 'पडताळून आयात करा',
        importSuccess: 'पडताळलेल्या नोंदी आयात झाल्या.',
        importHint: 'नमुना: state, district, mandi, commodity, arrivalDate (YYYY-MM-DD), minPriceInr, maxPriceInr, modalPriceInr असलेली यादी.',
        researchLogTitle: 'सविस्तर संशोधन विनंत्या',
        researchEmpty: 'या सत्रात अद्याप कोणतीही संशोधन विनंती आलेली नाही.',
        buyersTitle: 'खरेदीदार निर्देशिका पडताळणी (Firestore)',
        addBuyerBtn: 'खरेदीदार जोडा',
        buyersEmpty: 'Firestore मध्ये अद्याप कोणतेही खाजगी खरेदीदार प्रोफाइल नाही.',
        approveBtn: 'मंजूर करा',
        verifiedBtn: 'पडताळलेले',
        errorsTitle: 'अलीकडील सिंक व अ‍ॅप त्रुटी',
        noErrors: 'कोणत्याही त्रुटी नोंदल्या गेल्या नाहीत.',
        manualSyncDone: 'मॅन्युअल सिंक पूर्ण झाले.',
        orgPlaceholder: 'पडताळलेल्या संस्थेचे नाव *',
        cropsPlaceholder: 'खरेदी केलेली पिके (स्वल्पविरामाने वेगळी) *',
        websitePlaceholder: 'अधिकृत वेबसाइट लिंक',
        enquiryPlaceholder: 'सार्वजनिक संपर्क ईमेल / डेस्क',
        reqPlaceholder: 'खरेदी अटी व प्रतवारी मानके *',
      },
    },
  },
};
