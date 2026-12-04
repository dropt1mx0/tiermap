import type { TranslationDictionary } from '../types';

export const es: TranslationDictionary = {
  header: {
    seatsSuffix: 'asientos',
    arenaTopView: 'Vista 3D superior',
    buyerShort: 'Entradas',
    buyerFull: 'Comprador',
    adminShort: 'Admin',
    adminFull: 'Constructor (Admin)',
    languageLabel: 'Idioma de la interfaz',
  },
  bookingBanner: {
    confirmed: (sec, row, seat, id, total) =>
      `Reserva confirmada: Sector ${sec}, Fila ${row}, Asiento ${seat} (${id}) — total ${total}`,
    dismiss: 'Ocultar',
  },
  sectors: {
    short: {
      NORTH: 'Norte',
      SOUTH: 'Sur',
      EAST: 'Este',
      WEST: 'Oeste',
    },
    full: {
      NORTH: 'Grada Norte (Central)',
      SOUTH: 'Grada Sur (Central)',
      EAST: 'Grada Este (Fondo)',
      WEST: 'Grada Oeste (Fondo)',
    },
    canvas: {
      NORTH: 'NORTE',
      SOUTH: 'SUR',
      EAST: 'ESTE',
      WEST: 'OESTE',
    },
  },
  portal: {
    fromPrice: (price) => `desde ${price}`,
    tierLabel: (tier) => `Nivel ${tier}`,
    legendVip: 'VIP ($220+)',
    legendPremium: 'Premium ($130+)',
    legendStandard: 'Estándar ($75+)',
    legendEndline: 'Fondo ($45+)',
    legendOccupied: 'Ocupado',
    legendSelected: 'Seleccionado',
    legendRoof: 'Cubierta',
    mapInteractionHint: 'Clic — elegir · Doble clic — 3D',
    selectedSeatHeading: 'Asiento seleccionado',
    selectSeatPrompt: 'Elige un asiento',
    sectionTitle: (sec) => `Sector ${sec}`,
    categoryVip: 'Palco VIP',
    categoryPremium: 'Premium',
    categoryStandard: 'Estándar',
    categoryEndline: 'Fondo',
    tierWord: 'Nivel',
    rowWord: 'Fila',
    seatWord: 'Asiento',
    rowStep: 'Cambio de fila',
    rowMinusOne: '-1 fila',
    rowPlusOne: '+1 fila',
    frontRowRail: 'Fila 1 (barandilla)',
    topRow: 'Última fila',
    coveredByRoof: 'Bajo techo',
    openSky: 'Cielo abierto',
    barrierHeight: 'Barrera 1.05m',
    clearView: 'Vista despejada',
    ticketFaceValue: 'Precio de entrada',
    serviceFee: 'Cargo de servicio (8%)',
    totalUsd: 'Total (USD)',
    viewSeat3D: 'Ver desde el asiento en 3D',
    topViewBtn: 'Vista superior del estadio',
    emptyInspectorHint:
      'Selecciona un asiento en el plano para ver el precio y la vista 3D.',
    mobileRowSeat: (sec, row, seat) => `Sec. ${sec} · Fila ${row}, Asiento ${seat}`,
    mobileSelectPrompt: 'Elige un asiento en el mapa',
    mobileTapSector: 'Toca un sector en el plano 2D',
    mobileBowlShort: 'Estadio',
    mobileOpen3D: 'Abrir vista 3D',
  },
  map2d: {
    zoomIn: 'Acercar',
    zoomInAria: 'Acercar el mapa',
    zoomOut: 'Alejar',
    zoomOutAria: 'Alejar el mapa',
    showFullBowl: 'Mostrar todo el estadio',
    reset: 'Restablecer',
    quickHint: 'Rueda — zoom • Arrastrar — mover • Doble clic — 3D',
    taken: 'Ocupado',
    tooltipRowSeatPrice: (row, seat, priceOrTaken) =>
      `Fila ${row} • Asiento ${seat} • ${priceOrTaken}`,
    tooltipDoubleClick3D: (covered) =>
      `${covered ? 'Bajo techo' : 'Cielo abierto'} • Doble clic para 3D`,
  },
  admin: {
    asideAria: 'Constructor del estadio',
    title: 'Arquitectura del estadio',
    subtitle: 'Generación paramétrica',
    resetPresetTitle: 'Restablecer predeterminado',
    closeAria: 'Cerrar constructor',
    presetsHeading: 'Estadios predefinidos',
    distanceShort: 'Dist.:',
    rakeShort: 'Pendiente:',
    bowlShape: 'Forma de grada',
    rectShort: 'Rect.',
    ovalShort: 'Óvalo +15m',
    standTiers: 'Niveles',
    rowsPerTier: 'Filas por nivel',
    seatsPerRow: 'Asientos por fila',
    rakeAngle: 'Ángulo de grada',
    roofTitle: 'Cubierta / Techo',
    coverage: 'Cobertura',
    capacity: 'Aforo',
    underRoof: 'Bajo techo',
    downloadJson: 'Descargar JSON',
    copyJsonTitle: 'Copiar JSON al portapapeles',
    copied: 'Listo',
    copy: 'Copiar',
    importJson: 'Importar config. JSON',
    importedNotice: 'Configuración importada',
    importFallbackError: 'Error de importación',
  },
  presets: {
    'classic-english': {
      label: 'Estadio Inglés Clásico',
      subtitle: 'Old Trafford / Anfield',
      archSummary:
        'Grada rectangular junto al césped, pendiente pronunciada de 34°, 2.º nivel volado y cubierta hasta el 70% de los asientos.',
      bowlType: 'Rect. · 2 niv.',
      distanceToPitch: '5.5/7.5m',
      rakeAngle: '34°',
    },
    'modern-european': {
      label: 'Estadio Europeo Moderno',
      subtitle: 'Allianz Arena / Bernabéu',
      archSummary:
        'Estadio compacto de esquinas suaves, gradas altas, anillo continuo de palcos VIP y techo de celosía metálica.',
      bowlType: 'Euro · 2 niv.',
      distanceToPitch: '6.0/8.0m',
      rakeAngle: '35°',
    },
    olympic: {
      label: 'Estadio Olímpico',
      subtitle: 'Olímpico / Stade de France',
      archSummary:
        'Amplio estadio ovalado con pista de atletismo de 8 calles (+15m), pendiente de 26° y visera sobre el nivel superior.',
      bowlType: 'Óvalo · pista +15m',
      distanceToPitch: '15/25.5m',
      rakeAngle: '26°',
    },
  },
  store: {
    invalidJsonObject: 'Objeto JSON no válido',
    invalidShape: 'El campo shape debe ser "rectangular" u "oval"',
    missingNumericParams: 'Faltan parámetros numéricos obligatorios de la grada',
    importedVenue: 'Estadio importado',
    jsonParseError: 'Error al analizar JSON',
  },
  viewer3d: {
    dialogAria: 'Vista 3D desde el asiento',
    skeletonLoading: 'Preparando estadio 3D e iluminación...',
    topHudLocation: (sec, row, seat) => `Sector ${sec} • Fila ${row} • Asiento ${seat}`,
    topHudSectorTier: (sectorFull, tier) => `${sectorFull} · Nivel ${tier}`,
    hoverTopSeat: (sec, row, seat, price) =>
      `Sector ${sec} • Fila ${row}, Asiento ${seat} (${price}) — clic para entrar en 3D`,
    hoverTopNoSeat: (sec) => `Sector ${sec} — elige un asiento disponible`,
    hoverMoveToSeat: (sec, row, seat, price) =>
      `Ir a: Sector ${sec}, Fila ${row}, Asiento ${seat} (${price})`,
    distanceBlocked: (meters) =>
      `Asiento a ${meters} m — haz clic dentro de ≤ 15 m o usa «Vista superior»`,
    toSeatFirstPerson: 'Al asiento (1.ª persona)',
    firstPersonShort: '1.ª pers.',
    topViewFull: 'Vista superior',
    topViewShort: 'Superior',
    closeAria: 'Cerrar vista 3D',
    dockHintTop:
      'Arrastra para rotar • Rueda — zoom • Clic en asiento — 1.ª persona',
    dockHintSeat:
      'Arrastra para vista 360° • Haz clic en otro asiento cercano',
    sitting: 'Sentado',
    standing: 'De pie',
    day: 'Día',
    night: 'Noche',
    rain: 'Lluvia',
    qualityAria: 'Calidad gráfica',
    graphicsLabel: 'Gráficos',
    qualityAuto: 'Auto',
    qualityLow: 'Baja (60 FPS)',
    qualityHigh: 'Alta',
    zoomLabel: 'Zoom',
    zoomAria: 'Zoom de cámara',
    selectSeatCta: (total) => `Elegir asiento por ${total}`,
    checkoutTitle: 'Asiento reservado',
    checkoutSubtitle: 'TierMap • Facturación en USD',
    seatCode: 'Código',
    locationLabel: 'Ubicación',
    locationValue: (sec, tier, row, seat) =>
      `Sector ${sec} · Nivel ${tier} · Fila ${row} · Asiento ${seat}`,
    rainProtection: 'Protección lluvia',
    ticketLabel: 'Entrada',
    totalDue: 'Total a pagar',
    continue3D: 'Seguir en 3D',
    backToMap: 'Volver al plano',
    scoreboardHome: 'LOCAL',
    scoreboardAway: 'VISIT.',
  },
  landing: {
    nav: {
      capabilities: 'Capacidades',
      presets: 'Modelos',
      architecture: 'Flujo',
      openWorkspace: 'Abrir configurador',
      overviewLink: 'Inicio',
      backToSiteTitle: 'Volver a la portada de TierMap',
    },
    hero: {
      badge: 'Motor paramétrico de estadios 2D / 3D',
      title: 'Modelado de gradas y vista 3D en primera persona desde cada asiento',
      subtitle:
        'Genera estadios rectangulares u ovalados cerrados, explora sectores en un plano 2D interactivo y comprueba la visibilidad real del campo en 3D.',
      primaryCta: 'Abrir configurador',
      secondaryCta: 'Vista 3D superior',
      previewCaption: 'Vista previa 2D interactiva · Haz clic en un asiento',
      previewSeatInfo: (sec, row, seat, total) =>
        `Sec. ${sec} · Fila ${row}, Asiento ${seat} · ${total}`,
      inspectIn3D: 'Ver en 3D',
    },
    metrics: [
      { value: '60,000', label: 'Asientos instanciados con frustum culling por sector' },
      { value: '105 × 68 m', label: 'Campo reglamentario FIFA + pista de 8 calles opcional' },
      { value: '25° – 40°', label: 'Ángulo de pendiente paramétrico y cubierta superior' },
      { value: '7', label: 'Idiomas de interfaz con soporte RTL' },
    ],
    capabilities: {
      heading: 'Capacidades de ingeniería y venta de entradas',
      lead: 'Un solo entorno que combina la edición paramétrica del estadio con la inspección inmersiva de asientos.',
      items: [
        {
          title: 'Geometría de grada cerrada',
          description:
            'Gradas continuas rectangulares u ovaladas sin huecos en las esquinas, en 1 o 2 niveles con sectores numerados, pasillos, barandillas y banda VIP.',
        },
        {
          title: 'Vista 3D desde el asiento',
          description:
            'Alterna altura sentado o de pie, ajusta el zoom de 1.0x a 2.5x, verifica barandillas de 1.05 m en primera fila y muévete a asientos cercanos (≤ 15 m).',
        },
        {
          title: 'Rendimiento 3D por sectores',
          description:
            'Divide los asientos en lotes de hasta 2.500 por InstancedMesh con esferas delimitadoras ajustadas, culling y renderizado bajo demanda.',
        },
        {
          title: 'Clima e iluminación realista',
          description:
            'Mapeo tonal ACES Filmic, luz solar diurna, focos nocturnos con bloom y niebla de lluvia con indicador de protección bajo techo.',
        },
        {
          title: 'Plano 2D interactivo y cálculo USD',
          description:
            'Canvas 2D con zoom y paneo, saltos por fila, categorías de precio por color y desglose en USD con 8 % de cargo de servicio.',
        },
        {
          title: 'Importación y exportación JSON',
          description:
            'Ajusta filas, asientos, inclinación y techo en vivo, copia o descarga el esquema JSON validado y carga configuraciones personalizadas.',
        },
      ],
    },
    presetsSection: {
      heading: 'Estadios de referencia predefinidos',
      lead: 'Empieza desde un perfil arquitectónico calibrado y ábrelo directamente en el espacio de trabajo.',
      openPresetCta: 'Abrir en editor',
    },
    workflow: {
      heading: 'De la configuración paramétrica a la reserva',
      lead: 'Un único modelo de datos alimenta el constructor, el plano 2D y la cámara WebGL en 3D.',
      steps: [
        {
          step: '01',
          title: 'Define la arquitectura',
          description:
            'Elige forma rectangular u ovalada, 1 o 2 niveles, capacidad por fila, pendiente y cobertura de cubierta.',
        },
        {
          step: '02',
          title: 'Explora el plano 2D',
          description:
            'Navega por los sectores Norte, Sur, Este y Oeste, haz zoom y compara tarifas disponibles.',
        },
        {
          step: '03',
          title: 'Valida la vista en 3D',
          description:
            'Inspecciona el estadio desde arriba o desciende en primera persona bajo condiciones de Día, Noche o Lluvia.',
        },
        {
          step: '04',
          title: 'Reserva o exporta JSON',
          description:
            'Confirma una reserva simulada en USD o descarga la configuración completa del recinto en formato JSON.',
        },
      ],
      stackLabel: 'Stack técnico',
    },
    cta: {
      heading: '¿Listo para explorar el estadio en 3D?',
      subtitle:
        'Abre el configurador interactivo de TierMap para probar modelos, ajustar las gradas y comprobar la visibilidad.',
      button: 'Ir a TierMap',
    },
    footer: {
      summary: 'Configurador paramétrico 2D / 3D de estadios y vista previa desde cada asiento.',
      launchLink: 'Abrir app',
    },
  },
};
