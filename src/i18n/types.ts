import type { SectorId } from '../types/stadium';

export type LanguageCode = 'en' | 'zh' | 'hi' | 'es' | 'fr' | 'ar' | 'ru';

export interface LanguageMeta {
  code: LanguageCode;
  short: string;
  nativeName: string;
  dir: 'ltr' | 'rtl';
}

export const LANGUAGES: LanguageMeta[] = [
  { code: 'en', short: 'EN', nativeName: 'English', dir: 'ltr' },
  { code: 'zh', short: 'ZH', nativeName: '中文', dir: 'ltr' },
  { code: 'hi', short: 'HI', nativeName: 'हिन्दी', dir: 'ltr' },
  { code: 'es', short: 'ES', nativeName: 'Español', dir: 'ltr' },
  { code: 'fr', short: 'FR', nativeName: 'Français', dir: 'ltr' },
  { code: 'ar', short: 'AR', nativeName: 'العربية', dir: 'rtl' },
  { code: 'ru', short: 'RU', nativeName: 'Русский', dir: 'ltr' },
];

export type PresetId = 'classic-english' | 'modern-european' | 'olympic';

export interface PresetTranslation {
  label: string;
  subtitle: string;
  archSummary: string;
  bowlType: string;
  distanceToPitch: string;
  rakeAngle: string;
}

export interface TranslationDictionary {
  header: {
    seatsSuffix: string;
    arenaTopView: string;
    buyerShort: string;
    buyerFull: string;
    adminShort: string;
    adminFull: string;
    languageLabel: string;
  };
  bookingBanner: {
    confirmed: (
      sectionNumber: number,
      row: number,
      seatNumber: number,
      seatId: string,
      total: string
    ) => string;
    dismiss: string;
  };
  sectors: {
    short: Record<SectorId, string>;
    full: Record<SectorId, string>;
    canvas: Record<SectorId, string>;
  };
  portal: {
    fromPrice: (price: string) => string;
    tierLabel: (tier: number) => string;
    legendVip: string;
    legendPremium: string;
    legendStandard: string;
    legendEndline: string;
    legendOccupied: string;
    legendSelected: string;
    legendRoof: string;
    mapInteractionHint: string;
    selectedSeatHeading: string;
    selectSeatPrompt: string;
    sectionTitle: (sectionNumber: number) => string;
    categoryVip: string;
    categoryPremium: string;
    categoryStandard: string;
    categoryEndline: string;
    tierWord: string;
    rowWord: string;
    seatWord: string;
    rowStep: string;
    rowMinusOne: string;
    rowPlusOne: string;
    frontRowRail: string;
    topRow: string;
    coveredByRoof: string;
    openSky: string;
    barrierHeight: string;
    clearView: string;
    ticketFaceValue: string;
    serviceFee: string;
    totalUsd: string;
    viewSeat3D: string;
    topViewBtn: string;
    emptyInspectorHint: string;
    mobileRowSeat: (sectionNumber: number, row: number, seatNumber: number) => string;
    mobileSelectPrompt: string;
    mobileTapSector: string;
    mobileBowlShort: string;
    mobileOpen3D: string;
  };
  map2d: {
    zoomIn: string;
    zoomInAria: string;
    zoomOut: string;
    zoomOutAria: string;
    showFullBowl: string;
    reset: string;
    quickHint: string;
    taken: string;
    tooltipRowSeatPrice: (row: number, seatNumber: number, priceOrTaken: string) => string;
    tooltipDoubleClick3D: (covered: boolean) => string;
  };
  admin: {
    asideAria: string;
    title: string;
    subtitle: string;
    resetPresetTitle: string;
    closeAria: string;
    presetsHeading: string;
    distanceShort: string;
    rakeShort: string;
    bowlShape: string;
    rectShort: string;
    ovalShort: string;
    standTiers: string;
    rowsPerTier: string;
    seatsPerRow: string;
    rakeAngle: string;
    roofTitle: string;
    coverage: string;
    capacity: string;
    underRoof: string;
    downloadJson: string;
    copyJsonTitle: string;
    copied: string;
    copy: string;
    importJson: string;
    importedNotice: string;
    importFallbackError: string;
  };
  presets: Record<PresetId, PresetTranslation>;
  store: {
    invalidJsonObject: string;
    invalidShape: string;
    missingNumericParams: string;
    importedVenue: string;
    jsonParseError: string;
  };
  viewer3d: {
    dialogAria: string;
    skeletonLoading: string;
    topHudLocation: (sectionNumber: number, row: number, seatNumber: number) => string;
    topHudSectorTier: (sectorFull: string, tier: number) => string;
    hoverTopSeat: (
      sectionNumber: number,
      row: number,
      seatNumber: number,
      price: string
    ) => string;
    hoverTopNoSeat: (sectionNumber: number) => string;
    hoverMoveToSeat: (
      sectionNumber: number,
      row: number,
      seatNumber: number,
      price: string
    ) => string;
    distanceBlocked: (meters: number) => string;
    toSeatFirstPerson: string;
    firstPersonShort: string;
    topViewFull: string;
    topViewShort: string;
    closeAria: string;
    dockHintTop: string;
    dockHintSeat: string;
    sitting: string;
    standing: string;
    day: string;
    night: string;
    rain: string;
    qualityAria: string;
    graphicsLabel: string;
    qualityAuto: string;
    qualityLow: string;
    qualityHigh: string;
    zoomLabel: string;
    zoomAria: string;
    selectSeatCta: (total: string) => string;
    checkoutTitle: string;
    checkoutSubtitle: string;
    seatCode: string;
    locationLabel: string;
    locationValue: (
      sectionNumber: number,
      tier: number,
      row: number,
      seatNumber: number
    ) => string;
    rainProtection: string;
    ticketLabel: string;
    totalDue: string;
    continue3D: string;
    backToMap: string;
    scoreboardHome: string;
    scoreboardAway: string;
  };
  landing: {
    nav: {
      capabilities: string;
      presets: string;
      architecture: string;
      openWorkspace: string;
      overviewLink: string;
      backToSiteTitle: string;
    };
    hero: {
      badge: string;
      title: string;
      subtitle: string;
      primaryCta: string;
      secondaryCta: string;
      previewCaption: string;
      previewSeatInfo: (sec: number, row: number, seat: number, total: string) => string;
      inspectIn3D: string;
    };
    metrics: Array<{ value: string; label: string }>;
    capabilities: {
      heading: string;
      lead: string;
      items: Array<{ title: string; description: string }>;
    };
    presetsSection: {
      heading: string;
      lead: string;
      openPresetCta: string;
    };
    workflow: {
      heading: string;
      lead: string;
      steps: Array<{ step: string; title: string; description: string }>;
      stackLabel: string;
    };
    cta: {
      heading: string;
      subtitle: string;
      button: string;
    };
    footer: {
      summary: string;
      launchLink: string;
    };
  };
}
