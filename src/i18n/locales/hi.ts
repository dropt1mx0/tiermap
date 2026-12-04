import type { TranslationDictionary } from '../types';

export const hi: TranslationDictionary = {
  header: {
    seatsSuffix: 'सीटें',
    arenaTopView: '3D एरीना शीर्ष दृश्य',
    buyerShort: 'टिकट',
    buyerFull: 'खरीदार',
    adminShort: 'एडमिन',
    adminFull: 'निर्माता (एडमिन)',
    languageLabel: 'इंटरफ़ेस भाषा',
  },
  bookingBanner: {
    confirmed: (sec, row, seat, id, total) =>
      `बुकिंग की पुष्टि: सेक्शन ${sec}, पंक्ति ${row}, सीट ${seat} (${id}) — कुल ${total}`,
    dismiss: 'छुपाएं',
  },
  sectors: {
    short: {
      NORTH: 'उत्तर',
      SOUTH: 'दक्षिण',
      EAST: 'पूर्व',
      WEST: 'पश्चिम',
    },
    full: {
      NORTH: 'उत्तर स्टैंड (मध्य)',
      SOUTH: 'दक्षिण स्टैंड (मध्य)',
      EAST: 'पूर्व स्टैंड (गोल एंड)',
      WEST: 'पश्चिम स्टैंड (गोल एंड)',
    },
    canvas: {
      NORTH: 'उत्तर',
      SOUTH: 'दक्षिण',
      EAST: 'पूर्व',
      WEST: 'पश्चिम',
    },
  },
  portal: {
    fromPrice: (price) => `${price} से`,
    tierLabel: (tier) => `स्तर ${tier}`,
    legendVip: 'VIP ($220+)',
    legendPremium: 'प्रीमियम ($130+)',
    legendStandard: 'स्टैंडर्ड ($75+)',
    legendEndline: 'गोल एंड ($45+)',
    legendOccupied: 'आरक्षित',
    legendSelected: 'चयनित',
    legendRoof: 'छत कवर',
    mapInteractionHint: 'क्लिक — चुनें · डबल-क्लिक — 3D',
    selectedSeatHeading: 'चयनित सीट',
    selectSeatPrompt: 'सीट चुनें',
    sectionTitle: (sec) => `सेक्शन ${sec}`,
    categoryVip: 'VIP बॉक्स',
    categoryPremium: 'प्रीमियम',
    categoryStandard: 'स्टैंडर्ड',
    categoryEndline: 'गोल एंड',
    tierWord: 'स्तर',
    rowWord: 'पंक्ति',
    seatWord: 'सीट',
    rowStep: 'पंक्ति बदलें',
    rowMinusOne: '-1 पंक्ति',
    rowPlusOne: '+1 पंक्ति',
    frontRowRail: 'पंक्ति 1 (रेलिंग)',
    topRow: 'शीर्ष पंक्ति',
    coveredByRoof: 'छत के नीचे',
    openSky: 'खुला आकाश',
    barrierHeight: 'बैरियर 1.05m',
    clearView: 'स्पष्ट दृश्य',
    ticketFaceValue: 'टिकट मूल्य',
    serviceFee: 'सेवा शुल्क (8%)',
    totalUsd: 'कुल (USD)',
    viewSeat3D: 'सीट से 3D दृश्य देखें',
    topViewBtn: 'एरीना शीर्ष दृश्य',
    emptyInspectorHint: 'कीमत और 3D पूर्वावलोकन के लिए मैप पर सीट चुनें।',
    mobileRowSeat: (sec, row, seat) => `से. ${sec} · पंक्ति ${row}, सीट ${seat}`,
    mobileSelectPrompt: 'मैप पर सीट चुनें',
    mobileTapSector: '2D मैप पर किसी सेक्टर को टैप करें',
    mobileBowlShort: 'स्टेडियम',
    mobileOpen3D: '3D दृश्य खोलें',
  },
  map2d: {
    zoomIn: 'ज़ूम इन',
    zoomInAria: 'मैप ज़ूम इन करें',
    zoomOut: 'ज़ूम आउट',
    zoomOutAria: 'मैप ज़ूम आउट करें',
    showFullBowl: 'पूरा स्टेडियम दिखाएं',
    reset: 'रीसेट',
    quickHint: 'स्क्रॉल — ज़ूम • ड्रैग — घुमाएं • डबल-क्लिक — 3D',
    taken: 'आरक्षित',
    tooltipRowSeatPrice: (row, seat, priceOrTaken) =>
      `पंक्ति ${row} • सीट ${seat} • ${priceOrTaken}`,
    tooltipDoubleClick3D: (covered) =>
      `${covered ? 'छत के नीचे' : 'खुला आकाश'} • 3D के लिए डबल-क्लिक`,
  },
  admin: {
    asideAria: 'स्टेडियम निर्माता',
    title: 'स्टेडियम वास्तुकला',
    subtitle: 'पैरामेट्रिक निर्माण',
    resetPresetTitle: 'डिफ़ॉल्ट पर रीसेट करें',
    closeAria: 'निर्माता बंद करें',
    presetsHeading: 'स्टेडियम प्रीसेट',
    distanceShort: 'दूरी:',
    rakeShort: 'ढलान:',
    bowlShape: 'बाउल आकार',
    rectShort: 'आयताकार',
    ovalShort: 'ओवल +15m',
    standTiers: 'स्टैंड स्तर',
    rowsPerTier: 'प्रति स्तर पंक्तियाँ',
    seatsPerRow: 'प्रति पंक्ति सीटें',
    rakeAngle: 'स्टैंड कोण',
    roofTitle: 'छत / कैनोपी',
    coverage: 'कवरेज',
    capacity: 'क्षमता',
    underRoof: 'छत के नीचे',
    downloadJson: 'JSON डाउनलोड करें',
    copyJsonTitle: 'JSON क्लिपबोर्ड पर कॉपी करें',
    copied: 'कॉपी हुआ',
    copy: 'कॉपी',
    importJson: 'JSON कॉन्फ़िग आयात करें',
    importedNotice: 'कॉन्फ़िगरेशन आयात किया गया',
    importFallbackError: 'आयात त्रुटि',
  },
  presets: {
    'classic-english': {
      label: 'क्लासिक इंग्लिश बाउल',
      subtitle: 'ओल्ड ट्रैफ़र्ड / एनफ़ील्ड',
      archSummary:
        'पिच के बिल्कुल पास आयताकार फ़ुटबॉल बाउल, 34° तीव्र ढलान, ओवरहैंगिंग स्तर 2 और 70% सीटों तक गहरी छत।',
      bowlType: 'आयत · 2 स्तर',
      distanceToPitch: '5.5/7.5m',
      rakeAngle: '34°',
    },
    'modern-european': {
      label: 'मॉडर्न यूरोपियन एरीना',
      subtitle: 'अलियांज़ एरीना / बर्नब्यू',
      archSummary:
        'गोल कोनों वाला कॉम्पैक्ट एरीना, ऊँचे स्टैंड, निरंतर VIP स्काईबॉक्स बेल्ट और ट्रस-आधारित छत।',
      bowlType: 'यूरो · 2 स्तर',
      distanceToPitch: '6.0/8.0m',
      rakeAngle: '35°',
    },
    olympic: {
      label: 'ओलंपिक स्टेडियम',
      subtitle: 'ओलंपिक / स्टेड डी फ्रांस',
      archSummary:
        '8-लेन एथलेटिक्स ट्रैक (+15m) के साथ चौड़ा ओवल स्टेडियम, 26° ढलान और ऊपरी स्तर पर कैनोपी।',
      bowlType: 'ओवल · ट्रैक +15m',
      distanceToPitch: '15/25.5m',
      rakeAngle: '26°',
    },
  },
  store: {
    invalidJsonObject: 'अमान्य JSON ऑब्जेक्ट',
    invalidShape: 'shape फ़ील्ड "rectangular" या "oval" होना चाहिए',
    missingNumericParams: 'आवश्यक संख्यात्मक स्टैंड पैरामीटर गुम हैं',
    importedVenue: 'आयातित स्टेडियम',
    jsonParseError: 'JSON पार्स त्रुटि',
  },
  viewer3d: {
    dialogAria: '3D सीट दृश्य दर्शक',
    skeletonLoading: '3D एरीना और प्रकाश तैयार हो रहा है...',
    topHudLocation: (sec, row, seat) => `सेक्शन ${sec} • पंक्ति ${row} • सीट ${seat}`,
    topHudSectorTier: (sectorFull, tier) => `${sectorFull} · स्तर ${tier}`,
    hoverTopSeat: (sec, row, seat, price) =>
      `सेक्शन ${sec} • पंक्ति ${row}, सीट ${seat} (${price}) — 3D के लिए क्लिक करें`,
    hoverTopNoSeat: (sec) => `सेक्शन ${sec} — उपलब्ध सीट चुनें`,
    hoverMoveToSeat: (sec, row, seat, price) =>
      `यहाँ जाएं: सेक्शन ${sec}, पंक्ति ${row}, सीट ${seat} (${price})`,
    distanceBlocked: (meters) =>
      `सीट ${meters}m दूर है — ≤ 15m के भीतर क्लिक करें या «शीर्ष दृश्य» उपयोग करें`,
    toSeatFirstPerson: 'सीट पर (प्रथम व्यक्ति)',
    firstPersonShort: 'प्रथम व्य.',
    topViewFull: 'शीर्ष दृश्य',
    topViewShort: 'शीर्ष',
    closeAria: '3D व्यूअर बंद करें',
    dockHintTop: 'घुमाने के लिए ड्रैग • ज़ूम के लिए स्क्रॉल • 3D के लिए सीट क्लिक करें',
    dockHintSeat: '360° देखने के लिए ड्रैग • बदलने के लिए पास की सीट क्लिक करें',
    sitting: 'बैठे',
    standing: 'खड़े',
    day: 'दिन',
    night: 'रात',
    rain: 'बारिश',
    qualityAria: 'ग्राफ़िक्स गुणवत्ता',
    graphicsLabel: 'ग्राफ़िक्स',
    qualityAuto: 'ऑटो',
    qualityLow: 'कम (60 FPS)',
    qualityHigh: 'उच्च',
    zoomLabel: 'ज़ूम',
    zoomAria: 'कैमरा ज़ूम',
    selectSeatCta: (total) => `${total} में सीट चुनें`,
    checkoutTitle: 'सीट आरक्षित',
    checkoutSubtitle: 'TierMap • USD में भुगतान',
    seatCode: 'सीट कोड',
    locationLabel: 'स्थान',
    locationValue: (sec, tier, row, seat) =>
      `सेक्शन ${sec} · स्तर ${tier} · पंक्ति ${row} · सीट ${seat}`,
    rainProtection: 'बारिश सुरक्षा',
    ticketLabel: 'टिकट',
    totalDue: 'कुल देय',
    continue3D: '3D जारी रखें',
    backToMap: 'मैप पर लौटें',
    scoreboardHome: 'घरेलू',
    scoreboardAway: 'मेहमान',
  },
  landing: {
    nav: {
      capabilities: 'क्षमताएँ',
      presets: 'प्रीसेट',
      architecture: 'कार्यप्रवाह',
      openWorkspace: 'कॉन्फ़िगरेटर खोलें',
      overviewLink: 'अवलोकन',
      backToSiteTitle: 'TierMap मुख्य पृष्ठ पर लौटें',
    },
    hero: {
      badge: 'पैरामेट्रिक 2D / 3D स्टेडियम इंजन',
      title: 'स्टेडियम सीटिंग मॉडलिंग और हर सीट से प्रथम-व्यक्ति 3D दृश्य',
      subtitle:
        'बंद आयताकार या ओवल स्टेडियम बाउल तैयार करें, इंटरैक्टिव 2D मैप पर सेक्टर देखें और बुकिंग से पहले 3D में वास्तविक पिच दृश्यता जांचें।',
      primaryCta: 'कॉन्फ़िगरेटर खोलें',
      secondaryCta: '3D शीर्ष दृश्य खोलें',
      previewCaption: 'इंटरैक्टिव 2D पूर्वावलोकन · किसी सीट पर क्लिक करें',
      previewSeatInfo: (sec, row, seat, total) =>
        `से. ${sec} · पंक्ति ${row}, सीट ${seat} · ${total}`,
      inspectIn3D: '3D में देखें',
    },
    metrics: [
      { value: '60,000', label: 'सेक्टर फ्रस्टम कलिंग के साथ अधिकतम इंस्टैंस्ड सीटें' },
      { value: '105 × 68 m', label: 'FIFA मानक पिच + वैकल्पिक 8-लेन एथलेटिक्स ट्रैक' },
      { value: '25° – 40°', label: 'पैरामेट्रिक स्टैंड ढलान कोण और छत कैनोपी कवरेज' },
      { value: '7', label: 'RTL समर्थन सहित इंटरफ़ेस भाषाएँ' },
    ],
    capabilities: {
      heading: 'इंजीनियरिंग और टिकटिंग क्षमताएँ',
      lead: 'एक ही रनटाइम में पैरामेट्रिक स्टेडियम वास्तुकला संपादन और रीयल-टाइम सीट निरीक्षण।',
      items: [
        {
          title: 'बंद पैरामेट्रिक बाउल ज्यामिति',
          description:
            'बिना किसी कोने के अंतराल के सतत आयताकार और ओवल स्टैंड, 1–2 स्तर, क्रमांकित सेक्टर, सीढ़ियाँ, रेलिंग और VIP बेल्ट।',
        },
        {
          title: 'प्रथम-व्यक्ति 3D सीट दृश्य',
          description:
            'बैठे और खड़े होने की ऊँचाई बदलें, 1.0x–2.5x ज़ूम करें, पहली पंक्ति के 1.05 मीटर बैरियर की जांच करें और 15 मीटर के भीतर सीट बदलें।',
        },
        {
          title: 'सेक्टर-आधारित 3D प्रदर्शन',
          description:
            'सीटों को प्रति InstancedMesh अधिकतम 2,500 के बैच में विभाजित कर फ्रस्टम कलिंग, मर्ज्ड सीट मॉडल और ऑन-डिमांड रेंडरिंग।',
        },
        {
          title: 'दिन, रात और बारिश का वातावरण',
          description:
            'ACES Filmic टोन मैपिंग, दिन की धूप, रात में फ़्लडलाइट व ब्लूम प्रभाव और बारिश में कोहरे के साथ छत सुरक्षा स्थिति।',
        },
        {
          title: 'इंटरैक्टिव 2D मैप और USD बिलिंग',
          description:
            'ज़ूम और पैन के साथ Canvas 2D मैप, पंक्ति जंप शॉर्टकट, मूल्य श्रेणी रंग और 8% सेवा शुल्क के साथ USD विवरण।',
        },
        {
          title: 'JSON स्कीमा आयात और निर्यात',
          description:
            'पंक्तियाँ, सीटें, ढलान और छत कवरेज लाइव बदलें, मान्य JSON कॉपी या डाउनलोड करें और कस्टम स्टेडियम लोड करें।',
        },
      ],
    },
    presetsSection: {
      heading: 'संदर्भ स्टेडियम प्रीसेट',
      lead: 'संतुलित वास्तुशिल्प प्रोफ़ाइल से शुरुआत करें और सीधे वर्कस्पेस में खोलकर हर पैरामीटर बदलें।',
      openPresetCta: 'वर्कस्पेस में खोलें',
    },
    workflow: {
      heading: 'आर्किटेक्चर कॉन्फ़िग से सीट बुकिंग तक',
      lead: 'एक साझा डेटा मॉडल बिल्डर, 2D वेक्टर कैनवास और WebGL 3D कैमरे को संचालित करता है।',
      steps: [
        {
          step: '01',
          title: 'एरीना ज्यामिति तय करें',
          description:
            'आयताकार या ओवल आकार, 1–2 स्तर, पंक्तियों की संख्या, ढलान कोण और छत कवरेज चुनें।',
        },
        {
          step: '02',
          title: '2D मैप पर सेक्टर खोजें',
          description:
            'उत्तर, दक्षिण, पूर्व और पश्चिम स्टैंड फ़िल्टर करें, ज़ूम करें और टिकट मूल्य श्रेणियाँ तुलना करें।',
        },
        {
          step: '03',
          title: '3D में दृश्य सत्यापित करें',
          description:
            'एरीना का शीर्ष दृश्य देखें या दिन, रात व बारिश में सीधे चयनित सीट के आँख-स्तर दृश्य में जाएं।',
        },
        {
          step: '04',
          title: 'आरक्षित करें या JSON निर्यात करें',
          description:
            'USD में मॉक सीट आरक्षण पूरा करें या पुनः उपयोग के लिए पूरा JSON कॉन्फ़िग डाउनलोड करें।',
        },
      ],
      stackLabel: 'मुख्य तकनीकें',
    },
    cta: {
      heading: 'स्टेडियम को 3D में देखने के लिए तैयार हैं?',
      subtitle:
        'प्रीसेट बदलने, स्टैंड ज्यामिति समायोजित करने और किसी भी पंक्ति से दृश्य जांचने के लिए TierMap वर्कस्पेस खोलें।',
      button: 'TierMap खोलें',
    },
    footer: {
      summary: 'पैरामेट्रिक 2D / 3D स्टेडियम सीटिंग कॉन्फ़िगरेटर और दृश्य पूर्वावलोकन उपकरण।',
      launchLink: 'ऐप खोलें',
    },
  },
};
