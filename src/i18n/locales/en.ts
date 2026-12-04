import type { TranslationDictionary } from '../types';

export const en: TranslationDictionary = {
  header: {
    seatsSuffix: 'seats',
    arenaTopView: '3D Arena Top View',
    buyerShort: 'Tickets',
    buyerFull: 'Buyer',
    adminShort: 'Admin',
    adminFull: 'Builder (Admin)',
    languageLabel: 'Interface language',
  },
  bookingBanner: {
    confirmed: (sec, row, seat, id, total) =>
      `Booking confirmed: Section ${sec}, Row ${row}, Seat ${seat} (${id}) — total ${total}`,
    dismiss: 'Dismiss',
  },
  sectors: {
    short: {
      NORTH: 'North',
      SOUTH: 'South',
      EAST: 'East',
      WEST: 'West',
    },
    full: {
      NORTH: 'North Stand (Center)',
      SOUTH: 'South Stand (Center)',
      EAST: 'East Stand (Goal End)',
      WEST: 'West Stand (Goal End)',
    },
    canvas: {
      NORTH: 'NORTH',
      SOUTH: 'SOUTH',
      EAST: 'EAST',
      WEST: 'WEST',
    },
  },
  portal: {
    fromPrice: (price) => `from ${price}`,
    tierLabel: (tier) => `Tier ${tier}`,
    legendVip: 'VIP ($220+)',
    legendPremium: 'Premium ($130+)',
    legendStandard: 'Standard ($75+)',
    legendEndline: 'Goal End ($45+)',
    legendOccupied: 'Occupied',
    legendSelected: 'Selected',
    legendRoof: 'Roof canopy',
    mapInteractionHint: 'Click — select · Double-click — 3D',
    selectedSeatHeading: 'Selected Seat',
    selectSeatPrompt: 'Select a seat',
    sectionTitle: (sec) => `Section ${sec}`,
    categoryVip: 'VIP Box',
    categoryPremium: 'Premium',
    categoryStandard: 'Standard',
    categoryEndline: 'Goal End',
    tierWord: 'Tier',
    rowWord: 'Row',
    seatWord: 'Seat',
    rowStep: 'Row step',
    rowMinusOne: '-1 row',
    rowPlusOne: '+1 row',
    frontRowRail: 'Row 1 (rail)',
    topRow: 'Top row',
    coveredByRoof: 'Covered by roof',
    openSky: 'Open sky',
    barrierHeight: 'Barrier 1.05m',
    clearView: 'Clear view',
    ticketFaceValue: 'Ticket price',
    serviceFee: 'Service fee (8%)',
    totalUsd: 'Total (USD)',
    viewSeat3D: 'View from seat in 3D',
    topViewBtn: 'Arena top view',
    emptyInspectorHint: 'Select a seat on the map for pricing and 3D preview.',
    mobileRowSeat: (sec, row, seat) => `Sec. ${sec} · Row ${row}, Seat ${seat}`,
    mobileSelectPrompt: 'Select a seat on the map',
    mobileTapSector: 'Tap a sector on the 2D map',
    mobileBowlShort: 'Bowl',
    mobileOpen3D: 'Open 3D view',
  },
  map2d: {
    zoomIn: 'Zoom in',
    zoomInAria: 'Zoom in map',
    zoomOut: 'Zoom out',
    zoomOutAria: 'Zoom out map',
    showFullBowl: 'Show full bowl',
    reset: 'Reset',
    quickHint: 'Scroll — zoom • Drag — pan • Double-click — 3D',
    taken: 'Occupied',
    tooltipRowSeatPrice: (row, seat, priceOrTaken) =>
      `Row ${row} • Seat ${seat} • ${priceOrTaken}`,
    tooltipDoubleClick3D: (covered) =>
      `${covered ? 'Covered by roof' : 'Open sky'} • Double-click for 3D`,
  },
  admin: {
    asideAria: 'Arena builder',
    title: 'Venue Architecture',
    subtitle: 'Parametric generation',
    resetPresetTitle: 'Reset to default',
    closeAria: 'Close builder',
    presetsHeading: 'Venue Presets',
    distanceShort: 'Dist.:',
    rakeShort: 'Rake:',
    bowlShape: 'Bowl shape',
    rectShort: 'Rect.',
    ovalShort: 'Oval +15m',
    standTiers: 'Stand tiers',
    rowsPerTier: 'Rows per tier',
    seatsPerRow: 'Seats per row',
    rakeAngle: 'Rake angle',
    roofTitle: 'Roof / Canopy',
    coverage: 'Coverage',
    capacity: 'Capacity',
    underRoof: 'Under roof',
    downloadJson: 'Download JSON',
    copyJsonTitle: 'Copy JSON to clipboard',
    copied: 'Done',
    copy: 'Copy',
    importJson: 'Import JSON config',
    importedNotice: 'Configuration imported',
    importFallbackError: 'Import error',
  },
  presets: {
    'classic-english': {
      label: 'Classic English Bowl',
      subtitle: 'Old Trafford / Anfield',
      archSummary:
        'Rectangular pitch-hugging football bowl, steep 34° rake, overhanging Tier 2, and deep canopy covering up to 70% of seats.',
      bowlType: 'Rect. · 2 tiers',
      distanceToPitch: '5.5/7.5m',
      rakeAngle: '34°',
    },
    'modern-european': {
      label: 'Modern European Arena',
      subtitle: 'Allianz Arena / Bernabéu',
      archSummary:
        'Compact rounded-corner bowl with tall tiers, continuous VIP skybox band, and truss-supported canopy roof.',
      bowlType: 'Euro · 2 tiers',
      distanceToPitch: '6.0/8.0m',
      rakeAngle: '35°',
    },
    olympic: {
      label: 'Olympic Stadium',
      subtitle: 'Olympiastadion / Stade de France',
      archSummary:
        'Wide oval bowl with 8-lane athletics tracks (+15m), shallow 26° rake, and canopy shelter above the upper tier.',
      bowlType: 'Oval · +15m track',
      distanceToPitch: '15/25.5m',
      rakeAngle: '26°',
    },
  },
  store: {
    invalidJsonObject: 'Invalid JSON object',
    invalidShape: 'Field shape must be "rectangular" or "oval"',
    missingNumericParams: 'Missing required numeric stand parameters',
    importedVenue: 'Imported Arena',
    jsonParseError: 'JSON parse error',
  },
  viewer3d: {
    dialogAria: '3D seat sightline viewer',
    skeletonLoading: 'Preparing 3D arena and lighting...',
    topHudLocation: (sec, row, seat) => `Section ${sec} • Row ${row} • Seat ${seat}`,
    topHudSectorTier: (sectorFull, tier) => `${sectorFull} · Tier ${tier}`,
    hoverTopSeat: (sec, row, seat, price) =>
      `Section ${sec} • Row ${row}, Seat ${seat} (${price}) — click to enter 3D`,
    hoverTopNoSeat: (sec) => `Section ${sec} — select an available seat`,
    hoverMoveToSeat: (sec, row, seat, price) =>
      `Move to: Section ${sec}, Row ${row}, Seat ${seat} (${price})`,
    distanceBlocked: (meters) =>
      `Seat is ${meters}m away — click a seat within ≤ 15m or use "Arena top view"`,
    toSeatFirstPerson: 'To seat (1st person)',
    firstPersonShort: '1st person',
    topViewFull: 'Arena top view',
    topViewShort: 'Top view',
    closeAria: 'Close 3D viewer',
    dockHintTop:
      'Drag to orbit bowl • Scroll to zoom • Click a seat for 1st-person view',
    dockHintSeat:
      'Drag for 360° view • Click an adjacent seat to move',
    sitting: 'Sitting',
    standing: 'Standing',
    day: 'Day',
    night: 'Night',
    rain: 'Rain',
    qualityAria: 'Graphics quality',
    graphicsLabel: 'Graphics',
    qualityAuto: 'Auto',
    qualityLow: 'Low (60 FPS)',
    qualityHigh: 'High',
    zoomLabel: 'Zoom',
    zoomAria: 'Camera zoom',
    selectSeatCta: (total) => `Select seat for ${total}`,
    checkoutTitle: 'Seat reserved',
    checkoutSubtitle: 'TierMap • Billed in USD',
    seatCode: 'Seat code',
    locationLabel: 'Location',
    locationValue: (sec, tier, row, seat) =>
      `Section ${sec} · Tier ${tier} · Row ${row} · Seat ${seat}`,
    rainProtection: 'Rain protection',
    ticketLabel: 'Ticket',
    totalDue: 'Total due',
    continue3D: 'Continue 3D',
    backToMap: 'Back to map',
    scoreboardHome: 'HOME',
    scoreboardAway: 'AWAY',
  },
  landing: {
    nav: {
      capabilities: 'Capabilities',
      presets: 'Presets',
      architecture: 'Workflow',
      openWorkspace: 'Open Configurator',
      overviewLink: 'Overview',
      backToSiteTitle: 'Back to TierMap overview',
    },
    hero: {
      badge: 'Parametric 2D / 3D Venue Engine',
      title: 'Stadium seating modeling and 1st-person 3D sightlines',
      subtitle:
        'Generate closed rectangular or oval arena bowls, explore seats on an interactive 2D map, and inspect real pitch visibility in 3D before booking.',
      primaryCta: 'Launch Configurator',
      secondaryCta: 'Open 3D Arena View',
      previewCaption: 'Interactive 2D preview · Click any seat',
      previewSeatInfo: (sec, row, seat, total) =>
        `Sec. ${sec} · Row ${row}, Seat ${seat} · ${total}`,
      inspectIn3D: 'Inspect in 3D',
    },
    metrics: [
      { value: '60,000', label: 'Max instanced seats rendered with sector culling' },
      { value: '105 × 68 m', label: 'Regulation FIFA pitch + optional 8-lane track' },
      { value: '25° – 40°', label: 'Parametric rake angle & canopy roof overlap' },
      { value: '7', label: 'Interface languages with RTL support' },
    ],
    capabilities: {
      heading: 'Engineering & ticketing capabilities',
      lead: 'Built to combine parametric stadium architecture editing with consumer-ready seat inspection in a single runtime.',
      items: [
        {
          title: 'Closed parametric bowl geometry',
          description:
            'Generates continuous rounded rectangular and oval stands without corner gaps, across 1 or 2 tiers with numbered sections, staircases, railings, and VIP bands.',
        },
        {
          title: '1st-person 3D seat sightlines',
          description:
            'Switch between seated and standing eye levels, adjust camera zoom from 1.0x to 2.5x, verify 1.05 m barrier sightlines, and hop to nearby seats within 15 m.',
        },
        {
          title: 'Sector-batched 3D performance',
          description:
            'Splits seats into section batches (up to 2,500 seats per InstancedMesh) with tight bounding spheres, frustum culling, merged chair geometry, and on-demand frames.',
        },
        {
          title: 'Weather & lighting presets',
          description:
            'Inspect visibility under Day sunlight, Night floodlights with roof spotlights and bloom, or Rain with sky fog and canopy protection badges per seat.',
        },
        {
          title: 'Interactive 2D map & USD billing',
          description:
            'Zoomable Canvas 2D seat map with sector focus, row stepping shortcuts, availability heat colors, hover tooltips, and itemized USD total with 8% service fee.',
        },
        {
          title: 'JSON schema import & export',
          description:
            'Configure rows, seats per row, rake angle, and roof coverage live, then copy or download validated JSON configs and load custom arenas anytime.',
        },
      ],
    },
    presetsSection: {
      heading: 'Reference stadium presets',
      lead: 'Start with a calibrated architectural profile and launch it directly inside the workspace or customize every parameter.',
      openPresetCta: 'Open in workspace',
    },
    workflow: {
      heading: 'From architecture config to ticket checkout',
      lead: 'One unified data model powers the parametric builder, 2D vector canvas, and WebGL 3D camera.',
      steps: [
        {
          step: '01',
          title: 'Define arena geometry',
          description:
            'Select rectangular or oval shape, 1–2 tiers, row depth, stand rake angle, and canopy roof depth.',
        },
        {
          step: '02',
          title: 'Locate sections on 2D map',
          description:
            'Filter sectors North, South, East, West, zoom in, inspect ticket pricing categories, and jump rows.',
        },
        {
          step: '03',
          title: 'Verify sightlines in 3D',
          description:
            'Open top-down arena view or dive straight into a seat eye-level camera across Day, Night, and Rain.',
        },
        {
          step: '04',
          title: 'Reserve or export JSON',
          description:
            'Complete a mock USD seat reservation or download the parametric arena config as reusable JSON.',
        },
      ],
      stackLabel: 'Core stack',
    },
    cta: {
      heading: 'Ready to inspect a stadium in 3D?',
      subtitle:
        'Open the interactive configurator to switch presets, adjust bowl geometry, and test sightlines from any row.',
      button: 'Open TierMap Workspace',
    },
    footer: {
      summary: 'Parametric 2D / 3D stadium seating configurator and sightline previewer.',
      launchLink: 'Launch App',
    },
  },
};
