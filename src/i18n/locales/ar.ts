import type { TranslationDictionary } from '../types';

export const ar: TranslationDictionary = {
  header: {
    seatsSuffix: 'مقعد',
    arenaTopView: 'عرض علوي ثلاثي الأبعاد',
    buyerShort: 'التذاكر',
    buyerFull: 'المشتري',
    adminShort: 'الإدارة',
    adminFull: 'المصمم (الإدارة)',
    languageLabel: 'لغة الواجهة',
  },
  bookingBanner: {
    confirmed: (sec, row, seat, id, total) =>
      `تم تأكيد الحجز: قطاع ${sec}، صف ${row}، مقعد ${seat} (${id}) — الإجمالي ${total}`,
    dismiss: 'إخفاء',
  },
  sectors: {
    short: {
      NORTH: 'الشمال',
      SOUTH: 'الجنوب',
      EAST: 'الشرق',
      WEST: 'الغرب',
    },
    full: {
      NORTH: 'المدرج الشمالي (الوسط)',
      SOUTH: 'المدرج الجنوبي (الوسط)',
      EAST: 'المدرج الشرقي (خلف المرمى)',
      WEST: 'المدرج الغربي (خلف المرمى)',
    },
    canvas: {
      NORTH: 'الشمال',
      SOUTH: 'الجنوب',
      EAST: 'الشرق',
      WEST: 'الغرب',
    },
  },
  portal: {
    fromPrice: (price) => `من ${price}`,
    tierLabel: (tier) => `الطابق ${tier}`,
    legendVip: 'VIP ($220+)',
    legendPremium: 'ممتاز ($130+)',
    legendStandard: 'قياسي ($75+)',
    legendEndline: 'خلف المرمى ($45+)',
    legendOccupied: 'محجوز',
    legendSelected: 'محدد',
    legendRoof: 'مظلة السقف',
    mapInteractionHint: 'نقرة — اختيار · نقرتان — 3D',
    selectedSeatHeading: 'المقعد المحدد',
    selectSeatPrompt: 'اختر مقعداً',
    sectionTitle: (sec) => `قطاع ${sec}`,
    categoryVip: 'مقصورة VIP',
    categoryPremium: 'فئة ممتازة',
    categoryStandard: 'فئة قياسية',
    categoryEndline: 'خلف المرمى',
    tierWord: 'الطابق',
    rowWord: 'الصف',
    seatWord: 'المقعد',
    rowStep: 'التنقل بالصفوف',
    rowMinusOne: '-1 صف',
    rowPlusOne: '+1 صف',
    frontRowRail: 'الصف 1 (حاجز)',
    topRow: 'أعلى صف',
    coveredByRoof: 'تحت السقف',
    openSky: 'مكشوف',
    barrierHeight: 'حاجز 1.05م',
    clearView: 'رؤية واضحة',
    ticketFaceValue: 'سعر التذكرة',
    serviceFee: 'رسوم الخدمة (8%)',
    totalUsd: 'الإجمالي (USD)',
    viewSeat3D: 'معاينة المنظور ثلاثي الأبعاد',
    topViewBtn: 'نظرة علوية للملعب',
    emptyInspectorHint: 'اختر مقعداً على المخطط لعرض السعر والمعاينة ثلاثية الأبعاد.',
    mobileRowSeat: (sec, row, seat) => `قطاع ${sec} · صف ${row}، مقعد ${seat}`,
    mobileSelectPrompt: 'اختر مقعداً على الخريطة',
    mobileTapSector: 'اضغط على قطاع في الخريطة ثنائية الأبعاد',
    mobileBowlShort: 'الملعب',
    mobileOpen3D: 'عرض 3D',
  },
  map2d: {
    zoomIn: 'تكبير',
    zoomInAria: 'تكبير الخريطة',
    zoomOut: 'تصغير',
    zoomOutAria: 'تصغير الخريطة',
    showFullBowl: 'عرض الملعب كاملاً',
    reset: 'إعادة ضبط',
    quickHint: 'عجلة الفأرة — تكبير • سحب — تحريك • نقرتان — 3D',
    taken: 'محجوز',
    tooltipRowSeatPrice: (row, seat, priceOrTaken) =>
      `صف ${row} • مقعد ${seat} • ${priceOrTaken}`,
    tooltipDoubleClick3D: (covered) =>
      `${covered ? 'تحت السقف' : 'مكشوف'} • نقرتان لعرض 3D`,
  },
  admin: {
    asideAria: 'مصمم الملعب',
    title: 'هندسة الملعب',
    subtitle: 'توليد بارامتري',
    resetPresetTitle: 'استعادة الإعداد الافتراضي',
    closeAria: 'إغلاق المصمم',
    presetsHeading: 'النماذج القياسية',
    distanceShort: 'مسافة:',
    rakeShort: 'ميل:',
    bowlShape: 'شكل المدرج',
    rectShort: 'مستطيل',
    ovalShort: 'بيضاوي +15م',
    standTiers: 'الطوابق',
    rowsPerTier: 'الصفوف لكل طابق',
    seatsPerRow: 'المقاعد لكل صف',
    rakeAngle: 'زاوية الميل',
    roofTitle: 'السقف / المظلة',
    coverage: 'التغطية',
    capacity: 'السعة',
    underRoof: 'مغطى بالسقف',
    downloadJson: 'تنزيل JSON',
    copyJsonTitle: 'نسخ JSON إلى الحافظة',
    copied: 'تم النسخ',
    copy: 'نسخ',
    importJson: 'استيراد إعداد JSON',
    importedNotice: 'تم استيراد الإعداد',
    importFallbackError: 'خطأ في الاستيراد',
  },
  presets: {
    'classic-english': {
      label: 'ملعب إنجليزي كلاسيكي',
      subtitle: 'أولد ترافورد / أنفيلد',
      archSummary:
        'مدرج مستطيل قريب جداً من أرضية الملعب بزاوية حادة 34°، طابق ثانٍ معلق ومظلة تغطي حتى 70% من المقاعد.',
      bowlType: 'مستطيل · طابقان',
      distanceToPitch: '5.5/7.5م',
      rakeAngle: '34°',
    },
    'modern-european': {
      label: 'ساحة أوروبية حديثة',
      subtitle: 'أليانز أرينا / برنابيو',
      archSummary:
        'تصميم مدمج بزوايا ناعمة ومدرجات مرتفعة مع حزام متصل لمقصورات VIP وسقف محمول بجمالونات معدنية.',
      bowlType: 'أوروبي · طابقان',
      distanceToPitch: '6.0/8.0م',
      rakeAngle: '35°',
    },
    olympic: {
      label: 'ملعب أولمبي',
      subtitle: 'الملعب الأولمبي / ستاد دو فرانس',
      archSummary:
        'مدرج بيضاوي واسع يضم مضمار ألعاب قوى بـ 8 حارات (+15م)، ميل 26° ومظلة فوق الطابق العلوي.',
      bowlType: 'بيضاوي · +15م',
      distanceToPitch: '15/25.5م',
      rakeAngle: '26°',
    },
  },
  store: {
    invalidJsonObject: 'كائن JSON غير صالح',
    invalidShape: 'يجب أن يكون الحقل shape إما "rectangular" أو "oval"',
    missingNumericParams: 'المعاملات الرقمية المطلوبة للمدرجات مفقودة',
    importedVenue: 'ملعب مستورد',
    jsonParseError: 'خطأ في تحليل JSON',
  },
  viewer3d: {
    dialogAria: 'معاينة المنظور ثلاثي الأبعاد من المقعد',
    skeletonLoading: 'جارٍ تجهيز الملعب ثلاثي الأبعاد والإضاءة...',
    topHudLocation: (sec, row, seat) => `قطاع ${sec} • صف ${row} • مقعد ${seat}`,
    topHudSectorTier: (sectorFull, tier) => `${sectorFull} · الطابق ${tier}`,
    hoverTopSeat: (sec, row, seat, price) =>
      `قطاع ${sec} • صف ${row}، مقعد ${seat} (${price}) — انقر للدخول إلى 3D`,
    hoverTopNoSeat: (sec) => `قطاع ${sec} — اختر مقعداً متاحاً`,
    hoverMoveToSeat: (sec, row, seat, price) =>
      `الانتقال إلى: قطاع ${sec}، صف ${row}، مقعد ${seat} (${price})`,
    distanceBlocked: (meters) =>
      `المقعد على بُعد ${meters} م — انقر ضمن مسافة ≤ 15 م أو استخدم «العرض العلوي»`,
    toSeatFirstPerson: 'إلى المقعد (منظور شخصي)',
    firstPersonShort: 'منظور شخصي',
    topViewFull: 'العرض العلوي',
    topViewShort: 'علوي',
    closeAria: 'إغلاق العرض ثلاثي الأبعاد',
    dockHintTop: 'اسحب لتدوير الملعب • التمرير للتكبير • انقر على مقعد للمنظور الشخصي',
    dockHintSeat: 'اسحب لرؤية 360° • انقر على مقعد مجاور للانتقال',
    sitting: 'جلوس',
    standing: 'وقوف',
    day: 'نهار',
    night: 'ليل',
    rain: 'مطر',
    qualityAria: 'جودة الرسوميات',
    graphicsLabel: 'الرسوميات',
    qualityAuto: 'تلقائي',
    qualityLow: 'منخفض (60 FPS)',
    qualityHigh: 'عالي',
    zoomLabel: 'التقريب',
    zoomAria: 'تقريب الكاميرا',
    selectSeatCta: (total) => `اختيار المقعد مقابل ${total}`,
    checkoutTitle: 'تم حجز المقعد',
    checkoutSubtitle: 'TierMap • الدفع بالدولار USD',
    seatCode: 'رمز المقعد',
    locationLabel: 'الموقع',
    locationValue: (sec, tier, row, seat) =>
      `قطاع ${sec} · طابق ${tier} · صف ${row} · مقعد ${seat}`,
    rainProtection: 'الحماية من المطر',
    ticketLabel: 'التذكرة',
    totalDue: 'المبلغ المستحق',
    continue3D: 'متابعة في 3D',
    backToMap: 'العودة إلى المخطط',
    scoreboardHome: 'المضيف',
    scoreboardAway: 'الضيف',
  },
  landing: {
    nav: {
      capabilities: 'المزايا',
      presets: 'النماذج',
      architecture: 'آلية العمل',
      openWorkspace: 'فتح المصمم',
      overviewLink: 'نظرة عامة',
      backToSiteTitle: 'العودة إلى صفحة TierMap الرئيسية',
    },
    hero: {
      badge: 'محرك ملاعب بارامتري 2D / 3D',
      title: 'نمذجة مدرجات الملاعب ومعاينة الرؤية ثلاثية الأبعاد من كل مقعد',
      subtitle:
        'أنشئ مدرجات مستطيلة أو بيضاوية مغلقة، واستكشف القطاعات على مخطط ثنائي الأبعاد تفاعلي، وتحقق من وضوح الملعب فعلياً بالمنظور الشخصي 3D قبل الحجز.',
      primaryCta: 'تشغيل المصمم',
      secondaryCta: 'عرض علوي ثلاثي الأبعاد',
      previewCaption: 'معاينة 2D تفاعلية · انقر على أي مقعد',
      previewSeatInfo: (sec, row, seat, total) =>
        `قطاع ${sec} · صف ${row}، مقعد ${seat} · ${total}`,
      inspectIn3D: 'عرض 3D',
    },
    metrics: [
      { value: '60,000', label: 'الحد الأقصى للمقاعد بتقنية InstancedMesh وفرز القطاعات' },
      { value: '105 × 68 m', label: 'ملعب FIFA قياسي + مضمار ألعاب قوى 8 حارات اختياري' },
      { value: '25° – 40°', label: 'زاوية ميل بارامترية ومدى تغطية السقف' },
      { value: '7', label: 'لغات واجهة مع دعم كامل لاتجاه RTL' },
    ],
    capabilities: {
      heading: 'القدرات الهندسية ونظام التذاكر',
      lead: 'بيئة موحدة تجمع بين التعديل المعماري للملاعب ومعاينة المقاعد بدقة للمستخدمين.',
      items: [
        {
          title: 'هندسة مدرجات مغلقة متصلة',
          description:
            'مدرجات مستطيلة أو بيضاوية بدون فجوات في الزوايا، عبر طابق أو طابقين مع قطاعات مرقمة وسلالم وحواجز وحزام مقصورات VIP.',
        },
        {
          title: 'منظور شخصي 3D من المقعد',
          description:
            'التبديل بين وضعية الجلوس والوقوف، وتكبير الكاميرا من 1.0x إلى 2.5x، وفحص الحاجز الزجاجي 1.05م في الصف الأول والتنقل ضمن 15م.',
        },
        {
          title: 'أداء ثلاثي أبعاد عالي السرعة',
          description:
            'تقسيم المقاعد إلى دفعات حسب القطاع (حتى 2,500 مقعد لكل InstancedMesh) مع إخفاء الأجزاء خارج الكاميرا ورسم عند الطلب.',
        },
        {
          title: 'أجواء النهار والليل والمطر',
          description:
            'معالجة ألوان ACES Filmic، وإضاءة شمسية نهاراً، وكشافات سقف ليلية مع توهج، وضباب ومطر مع حالة الحماية تحت السقف.',
        },
        {
          title: 'مخطط 2D تفاعلي وحساب USD',
          description:
            'خريطة Canvas 2D قابلة للتكبير والسحب مع تنقل سريع بالصفوف وفئات أسعار ملونة وتفاصيل السعر بالدولار مع رسوم خدمة 8%.',
        },
        {
          title: 'تصدير واستيراد مخططات JSON',
          description:
            'عدّل الصفوف والمقاعد والميل ونسبة التغطية مباشرة، وانسخ أو نزّل ملف JSON مُتحقق منه وأعد تحميل أي تصميم بسهولة.',
        },
      ],
    },
    presetsSection: {
      heading: 'نماذج ملاعب مرجعية',
      lead: 'ابدأ من نموذج معماري معاير وافتحه مباشرة داخل مساحة العمل أو خصّص كل معامل بحرية.',
      openPresetCta: 'فتح في المصمم',
    },
    workflow: {
      heading: 'من الهندسة البارامترية إلى حجز المقعد',
      lead: 'نموذج بيانات موحد يشغّل المصمم الهندسي ومخطط 2D وكاميرا WebGL ثلاثية الأبعاد.',
      steps: [
        {
          step: '01',
          title: 'حدد هندسة الملعب',
          description:
            'اختر الشكل المستطيل أو البيضاوي، طابقاً أو طابقين، وعدد الصفوف وزاوية الميل وعمق المظلة.',
        },
        {
          step: '02',
          title: 'اختر القطاع على المخطط',
          description:
            'تنقّل بين مدرجات الشمال والجنوب والشرق والغرب وقرّب الخريطة وقارن فئات الأسعار.',
        },
        {
          step: '03',
          title: 'تحقق من الرؤية في 3D',
          description:
            'افتح النظرة العلوية للملعب أو انتقل فوراً لمستوى عين الجالس في أوضاع النهار والليل والمطر.',
        },
        {
          step: '04',
          title: 'احجز أو صدّر JSON',
          description:
            'أكمل حجز مقعد تجريبي بالدولار أو نزّل إعدادات الملعب الكاملة كملف JSON قابل لإعادة الاستخدام.',
        },
      ],
      stackLabel: 'التقنيات الأساسية',
    },
    cta: {
      heading: 'جاهز لمعاينة الملعب ثلاثي الأبعاد؟',
      subtitle:
        'افتح مساحة عمل TierMap للتبديل بين النماذج القياسية وتعديل المدرجات واختبار الرؤية من أي صف.',
      button: 'الدخول إلى TierMap',
    },
    footer: {
      summary: 'مصمم ملاعب بارامتري 2D / 3D ومعاينة الرؤية من المقاعد.',
      launchLink: 'تشغيل التطبيق',
    },
  },
};
