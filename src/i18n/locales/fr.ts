import type { TranslationDictionary } from '../types';

export const fr: TranslationDictionary = {
  header: {
    seatsSuffix: 'places',
    arenaTopView: 'Vue 3D aérienne',
    buyerShort: 'Billets',
    buyerFull: 'Acheteur',
    adminShort: 'Admin',
    adminFull: 'Configurateur (Admin)',
    languageLabel: 'Langue de l’interface',
  },
  bookingBanner: {
    confirmed: (sec, row, seat, id, total) =>
      `Réservation confirmée : Secteur ${sec}, Rang ${row}, Place ${seat} (${id}) — total ${total}`,
    dismiss: 'Masquer',
  },
  sectors: {
    short: {
      NORTH: 'Nord',
      SOUTH: 'Sud',
      EAST: 'Est',
      WEST: 'Ouest',
    },
    full: {
      NORTH: 'Tribune Nord (Centrale)',
      SOUTH: 'Tribune Sud (Centrale)',
      EAST: 'Tribune Est (Virage)',
      WEST: 'Tribune Ouest (Virage)',
    },
    canvas: {
      NORTH: 'NORD',
      SOUTH: 'SUD',
      EAST: 'EST',
      WEST: 'OUEST',
    },
  },
  portal: {
    fromPrice: (price) => `dès ${price}`,
    tierLabel: (tier) => `Niveau ${tier}`,
    legendVip: 'VIP ($220+)',
    legendPremium: 'Premium ($130+)',
    legendStandard: 'Standard ($75+)',
    legendEndline: 'Virage ($45+)',
    legendOccupied: 'Occupé',
    legendSelected: 'Sélectionné',
    legendRoof: 'Toiture',
    mapInteractionHint: 'Clic — choisir · Double-clic — 3D',
    selectedSeatHeading: 'Place sélectionnée',
    selectSeatPrompt: 'Choisir une place',
    sectionTitle: (sec) => `Secteur ${sec}`,
    categoryVip: 'Loge VIP',
    categoryPremium: 'Premium',
    categoryStandard: 'Standard',
    categoryEndline: 'Virage',
    tierWord: 'Niveau',
    rowWord: 'Rang',
    seatWord: 'Place',
    rowStep: 'Décalage de rang',
    rowMinusOne: '-1 rang',
    rowPlusOne: '+1 rang',
    frontRowRail: '1er rang (garde-corps)',
    topRow: 'Dernier rang',
    coveredByRoof: 'Couvert',
    openSky: 'Ciel ouvert',
    barrierHeight: 'Barrière 1,05 m',
    clearView: 'Vue dégagée',
    ticketFaceValue: 'Prix du billet',
    serviceFee: 'Frais de service (8%)',
    totalUsd: 'Total (USD)',
    viewSeat3D: 'Vue depuis la place en 3D',
    topViewBtn: 'Vue aérienne du stade',
    emptyInspectorHint:
      'Sélectionnez une place sur le plan pour le tarif et l’aperçu 3D.',
    mobileRowSeat: (sec, row, seat) => `Sec. ${sec} · Rang ${row}, Place ${seat}`,
    mobileSelectPrompt: 'Choisissez une place sur le plan',
    mobileTapSector: 'Touchez un secteur sur la carte 2D',
    mobileBowlShort: 'Stade',
    mobileOpen3D: 'Ouvrir vue 3D',
  },
  map2d: {
    zoomIn: 'Zoomer',
    zoomInAria: 'Zoomer sur le plan',
    zoomOut: 'Dézoomer',
    zoomOutAria: 'Dézoomer le plan',
    showFullBowl: 'Afficher tout le stade',
    reset: 'Réinit.',
    quickHint: 'Molette — zoom • Glisser — déplacer • Double-clic — 3D',
    taken: 'Occupé',
    tooltipRowSeatPrice: (row, seat, priceOrTaken) =>
      `Rang ${row} • Place ${seat} • ${priceOrTaken}`,
    tooltipDoubleClick3D: (covered) =>
      `${covered ? 'Couvert' : 'Ciel ouvert'} • Double-clic pour la 3D`,
  },
  admin: {
    asideAria: 'Configurateur du stade',
    title: 'Architecture du stade',
    subtitle: 'Génération paramétrique',
    resetPresetTitle: 'Réinitialiser par défaut',
    closeAria: 'Fermer le configurateur',
    presetsHeading: 'Modèles de stades',
    distanceShort: 'Dist. :',
    rakeShort: 'Pente :',
    bowlShape: 'Forme de l’enceinte',
    rectShort: 'Rect.',
    ovalShort: 'Ovale +15m',
    standTiers: 'Niveaux',
    rowsPerTier: 'Rangs par niveau',
    seatsPerRow: 'Places par rang',
    rakeAngle: 'Inclinaison',
    roofTitle: 'Toiture / Auvent',
    coverage: 'Couverture',
    capacity: 'Capacité',
    underRoof: 'Couverts',
    downloadJson: 'Télécharger JSON',
    copyJsonTitle: 'Copier le JSON',
    copied: 'Copié',
    copy: 'Copier',
    importJson: 'Importer une config JSON',
    importedNotice: 'Configuration importée',
    importFallbackError: 'Erreur d’importation',
  },
  presets: {
    'classic-english': {
      label: 'Stade Anglais Classique',
      subtitle: 'Old Trafford / Anfield',
      archSummary:
        'Enceinte rectangulaire au plus près du terrain, pente raide à 34°, 2e niveau en surplomb et auvent couvrant jusqu’à 70 % des places.',
      bowlType: 'Rect. · 2 niv.',
      distanceToPitch: '5.5/7.5m',
      rakeAngle: '34°',
    },
    'modern-european': {
      label: 'Arène Européenne Moderne',
      subtitle: 'Allianz Arena / Bernabéu',
      archSummary:
        'Enceinte compacte aux angles adoucis, hauts gradins, ceinture continue de loges VIP et toiture en charpente métallique.',
      bowlType: 'Euro · 2 niv.',
      distanceToPitch: '6.0/8.0m',
      rakeAngle: '35°',
    },
    olympic: {
      label: 'Stade Olympique',
      subtitle: 'Olympiastadion / Stade de France',
      archSummary:
        'Large enceinte ovale avec piste d’athlétisme à 8 couloirs (+15m), pente douce de 26° et toiture au-dessus du niveau supérieur.',
      bowlType: 'Ovale · piste +15m',
      distanceToPitch: '15/25.5m',
      rakeAngle: '26°',
    },
  },
  store: {
    invalidJsonObject: 'Objet JSON invalide',
    invalidShape: 'Le champ shape doit être « rectangular » ou « oval »',
    missingNumericParams: 'Paramètres numériques des tribunes manquants',
    importedVenue: 'Enceinte importée',
    jsonParseError: 'Erreur d’analyse JSON',
  },
  viewer3d: {
    dialogAria: 'Aperçu 3D depuis la place',
    skeletonLoading: 'Préparation du stade 3D et de l’éclairage...',
    topHudLocation: (sec, row, seat) => `Secteur ${sec} • Rang ${row} • Place ${seat}`,
    topHudSectorTier: (sectorFull, tier) => `${sectorFull} · Niveau ${tier}`,
    hoverTopSeat: (sec, row, seat, price) =>
      `Secteur ${sec} • Rang ${row}, Place ${seat} (${price}) — clic pour vue 3D`,
    hoverTopNoSeat: (sec) => `Secteur ${sec} — choisissez une place disponible`,
    hoverMoveToSeat: (sec, row, seat, price) =>
      `Aller à : Secteur ${sec}, Rang ${row}, Place ${seat} (${price})`,
    distanceBlocked: (meters) =>
      `Place à ${meters} m — cliquez dans un rayon ≤ 15 m ou utilisez « Vue aérienne »`,
    toSeatFirstPerson: 'À la place (1re pers.)',
    firstPersonShort: '1re pers.',
    topViewFull: 'Vue aérienne',
    topViewShort: 'Dessus',
    closeAria: 'Fermer la vue 3D',
    dockHintTop:
      'Glisser pour pivoter • Molette — zoom • Clic sur une place — 1re personne',
    dockHintSeat:
      'Glisser pour vue 360° • Cliquez sur une place voisine',
    sitting: 'Assis',
    standing: 'Debout',
    day: 'Jour',
    night: 'Nuit',
    rain: 'Pluie',
    qualityAria: 'Qualité graphique',
    graphicsLabel: 'Graphismes',
    qualityAuto: 'Auto',
    qualityLow: 'Basse (60 FPS)',
    qualityHigh: 'Haute',
    zoomLabel: 'Zoom',
    zoomAria: 'Zoom caméra',
    selectSeatCta: (total) => `Choisir la place à ${total}`,
    checkoutTitle: 'Place réservée',
    checkoutSubtitle: 'TierMap • Facturation en USD',
    seatCode: 'Code place',
    locationLabel: 'Emplacement',
    locationValue: (sec, tier, row, seat) =>
      `Secteur ${sec} · Niveau ${tier} · Rang ${row} · Place ${seat}`,
    rainProtection: 'Protection pluie',
    ticketLabel: 'Billet',
    totalDue: 'Total à régler',
    continue3D: 'Continuer en 3D',
    backToMap: 'Retour au plan',
    scoreboardHome: 'DOM.',
    scoreboardAway: 'EXT.',
  },
  landing: {
    nav: {
      capabilities: 'Fonctionnalités',
      presets: 'Modèles',
      architecture: 'Processus',
      openWorkspace: 'Ouvrir l’éditeur',
      overviewLink: 'Accueil',
      backToSiteTitle: 'Retour à l’accueil TierMap',
    },
    hero: {
      badge: 'Moteur paramétrique de stades 2D / 3D',
      title: 'Modélisation des tribunes et vue 3D à la 1re personne depuis chaque place',
      subtitle:
        'Générez des enceintes rectangulaires ou ovales fermées, parcourez les secteurs sur un plan 2D interactif et contrôlez la visibilité réelle du terrain en 3D.',
      primaryCta: 'Lancer le configurateur',
      secondaryCta: 'Vue 3D aérienne',
      previewCaption: 'Aperçu 2D interactif · Cliquez sur une place',
      previewSeatInfo: (sec, row, seat, total) =>
        `Sec. ${sec} · Rang ${row}, Place ${seat} · ${total}`,
      inspectIn3D: 'Voir en 3D',
    },
    metrics: [
      { value: '60,000', label: 'Sièges instanciés avec frustum culling par secteur' },
      { value: '105 × 68 m', label: 'Terrain FIFA réglementaire + piste 8 couloirs optionnelle' },
      { value: '25° – 40°', label: 'Inclinaison paramétrique et couverture de toiture' },
      { value: '7', label: 'Langues d’interface avec support RTL' },
    ],
    capabilities: {
      heading: 'Capacités d’ingénierie et de billetterie',
      lead: 'Un espace unifié combinant l’édition architecturale paramétrique et l’inspection réaliste des places.',
      items: [
        {
          title: 'Enceinte paramétrique continue',
          description:
            'Tribunes rectangulaires ou ovales sans rupture d’angle sur 1 ou 2 niveaux avec secteurs numérotés, escaliers, garde-corps et ceinture de loges VIP.',
        },
        {
          title: 'Vue 3D depuis la place',
          description:
            'Basculez entre position assise et debout, zoomez de 1,0x à 2,5x, vérifiez les barrières de 1,05 m au 1er rang et changez de siège dans un rayon de 15 m.',
        },
        {
          title: 'Performance 3D par secteur',
          description:
            'Découpage par lots de 2 500 places maximum par InstancedMesh avec sphères englobantes serrées, culling et rendu à la demande.',
        },
        {
          title: 'Ambiances Jour, Nuit et Pluie',
          description:
            'Tone mapping ACES Filmic, éclairage solaire, projecteurs nocturnes avec bloom, brouillard de pluie et statut d’abri sous toiture.',
        },
        {
          title: 'Plan 2D interactif et tarification USD',
          description:
            'Carte Canvas 2D avec zoom/panoramique, navigation rapide par rang, codes couleur tarifaires et détail des frais de service de 8 %.',
        },
        {
          title: 'Import et export de schémas JSON',
          description:
            'Réglez rangs, sièges, inclinaison et toiture en direct, copiez ou téléchargez le JSON validé et rechargez des enceintes personnalisées.',
        },
      ],
    },
    presetsSection: {
      heading: 'Modèles d’enceintes de référence',
      lead: 'Partez d’un profil architectural calibré et ouvrez-le directement dans l’espace de travail.',
      openPresetCta: 'Ouvrir dans l’éditeur',
    },
    workflow: {
      heading: 'De la géométrie du stade à la réservation',
      lead: 'Un seul modèle de données alimente le configurateur, le plan 2D Canvas et la scène WebGL.',
      steps: [
        {
          step: '01',
          title: 'Paramétrer l’enceinte',
          description:
            'Choisissez forme rectangulaire ou ovale, 1 à 2 niveaux, nombre de rangs, pente et profondeur du toit.',
        },
        {
          step: '02',
          title: 'Sélectionner sur le plan 2D',
          description:
            'Parcourez les tribunes Nord, Sud, Est et Ouest, zoomez et comparez les tarifs.',
        },
        {
          step: '03',
          title: 'Contrôler la vue en 3D',
          description:
            'Passez en vue aérienne ou plongez à hauteur d’yeux sur la place choisie de jour, de nuit ou sous la pluie.',
        },
        {
          step: '04',
          title: 'Réserver ou exporter en JSON',
          description:
            'Finalisez une réservation simulée en USD ou exportez la configuration complète du stade au format JSON.',
        },
      ],
      stackLabel: 'Stack technique',
    },
    cta: {
      heading: 'Prêt à explorer la vue depuis les tribunes ?',
      subtitle:
        'Ouvrez l’espace TierMap pour tester les modèles, ajuster la géométrie et inspecter chaque secteur en 3D.',
      button: 'Ouvrir TierMap',
    },
    footer: {
      summary: 'Configurateur paramétrique 2D / 3D de stades et aperçu de visibilité par siège.',
      launchLink: 'Lancer l’outil',
    },
  },
};
