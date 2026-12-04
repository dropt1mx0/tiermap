import type { TranslationDictionary } from '../types';

export const ru: TranslationDictionary = {
  header: {
    seatsSuffix: 'мест',
    arenaTopView: '3D Обзор арены сверху',
    buyerShort: 'Билеты',
    buyerFull: 'Покупатель',
    adminShort: 'Админ',
    adminFull: 'Конструктор (Админ)',
    languageLabel: 'Язык интерфейса',
  },
  bookingBanner: {
    confirmed: (sec, row, seat, id, total) =>
      `Бронь подтверждена: Сектор ${sec}, Ряд ${row}, Место ${seat} (${id}) — итого ${total}`,
    dismiss: 'Скрыть',
  },
  sectors: {
    short: {
      NORTH: 'Север',
      SOUTH: 'Юг',
      EAST: 'Восток',
      WEST: 'Запад',
    },
    full: {
      NORTH: 'Северная трибуна (центр)',
      SOUTH: 'Южная трибуна (центр)',
      EAST: 'Восточная трибуна (за воротами)',
      WEST: 'Западная трибуна (за воротами)',
    },
    canvas: {
      NORTH: 'СЕВЕР',
      SOUTH: 'ЮГ',
      EAST: 'ВОСТОК',
      WEST: 'ЗАПАД',
    },
  },
  portal: {
    fromPrice: (price) => `от ${price}`,
    tierLabel: (tier) => `Ярус ${tier}`,
    legendVip: 'VIP ($220+)',
    legendPremium: 'Премиум ($130+)',
    legendStandard: 'Стандарт ($75+)',
    legendEndline: 'За воротами ($45+)',
    legendOccupied: 'Занято',
    legendSelected: 'Выбрано',
    legendRoof: 'Козырёк',
    mapInteractionHint: 'Клик — выбор · Двойной клик — 3D',
    selectedSeatHeading: 'Выбранное место',
    selectSeatPrompt: 'Выберите место',
    sectionTitle: (sec) => `Сектор ${sec}`,
    categoryVip: 'VIP-ложа',
    categoryPremium: 'Премиум',
    categoryStandard: 'Стандарт',
    categoryEndline: 'За воротами',
    tierWord: 'Ярус',
    rowWord: 'Ряд',
    seatWord: 'Место',
    rowStep: 'Смещение по ряду',
    rowMinusOne: '−1 ряд',
    rowPlusOne: '+1 ряд',
    frontRowRail: '1-й ряд (перила)',
    topRow: 'Верхний ряд',
    coveredByRoof: 'Под крышей',
    openSky: 'Открытое небо',
    barrierHeight: 'Барьер 1.05м',
    clearView: 'Чистый обзор',
    ticketFaceValue: 'Номинал билета',
    serviceFee: 'Сервисный сбор (8%)',
    totalUsd: 'Итого (USD)',
    viewSeat3D: 'Посмотреть вид с места в 3D',
    topViewBtn: 'Обзор арены сверху',
    emptyInspectorHint: 'Выберите место на схеме для расчёта и 3D-предпросмотра.',
    mobileRowSeat: (sec, row, seat) => `Сектор ${sec} · Ряд ${row}, Место ${seat}`,
    mobileSelectPrompt: 'Выберите место на схеме',
    mobileTapSector: 'Нажмите на сектор на 2D-карте',
    mobileBowlShort: 'Чаша',
    mobileOpen3D: 'Открыть 3D-вид',
  },
  map2d: {
    zoomIn: 'Приблизить',
    zoomInAria: 'Приблизить карту',
    zoomOut: 'Отдалить',
    zoomOutAria: 'Отдалить карту',
    showFullBowl: 'Показать всю чашу',
    reset: 'Сброс',
    quickHint: 'Колёсико — зум • Перетаскивание — обзор • Двойной клик — 3D',
    taken: 'Занято',
    tooltipRowSeatPrice: (row, seat, priceOrTaken) =>
      `Ряд ${row} • Место ${seat} • ${priceOrTaken}`,
    tooltipDoubleClick3D: (covered) =>
      `${covered ? 'Под крышей' : 'Открытое небо'} • Двойной клик для 3D`,
  },
  admin: {
    asideAria: 'Конструктор арены',
    title: 'Архитектура арены',
    subtitle: 'Параметрическая генерация',
    resetPresetTitle: 'Сбросить к стандарту',
    closeAria: 'Закрыть конструктор',
    presetsHeading: 'Типовые арены',
    distanceShort: 'Дист.:',
    rakeShort: 'Наклон:',
    bowlShape: 'Форма чаши',
    rectShort: 'Прямоуг.',
    ovalShort: 'Овал +15м',
    standTiers: 'Ярусы трибун',
    rowsPerTier: 'Рядов в ярусе',
    seatsPerRow: 'Мест в ряду',
    rakeAngle: 'Угол наклона',
    roofTitle: 'Козырёк / Крыша',
    coverage: 'Покрытие',
    capacity: 'Вместимость',
    underRoof: 'Под крышей',
    downloadJson: 'Скачать JSON',
    copyJsonTitle: 'Копировать JSON в буфер',
    copied: 'Готово',
    copy: 'Копия',
    importJson: 'Импортировать JSON-конфиг',
    importedNotice: 'Конфигурация импортирована',
    importFallbackError: 'Ошибка импорта',
  },
  presets: {
    'classic-english': {
      label: 'Классическая английская арена',
      subtitle: 'Олд Траффорд / Энфилд',
      archSummary:
        'Прямоугольная футбольная чаша вплотную к полю, крутой наклон 34°, нависающий 2-й ярус и глубокий козырёк до 70% мест.',
      bowlType: 'Прямоуг. · 2 яр.',
      distanceToPitch: '5.5/7.5м',
      rakeAngle: '34°',
    },
    'modern-european': {
      label: 'Современная евроарена',
      subtitle: 'Альянц Арена / Бернабеу',
      archSummary:
        'Компактная овально-прямоугольная чаша с плавными углами, высокими ярусами, сплошным поясом VIP-лож и ферменной крышей.',
      bowlType: 'Евроарена · 2 яр.',
      distanceToPitch: '6.0/8.0м',
      rakeAngle: '35°',
    },
    olympic: {
      label: 'Олимпийский стадион',
      subtitle: 'Олимпийский / Стад де Франс',
      archSummary:
        'Широкая овальная чаша с 8-полосными легкоатлетическими дорожками (+15м), пологим углом 26° и козырьком над верхним ярусом.',
      bowlType: 'Овал · трек +15м',
      distanceToPitch: '15/25.5м',
      rakeAngle: '26°',
    },
  },
  store: {
    invalidJsonObject: 'Некорректный JSON-объект',
    invalidShape: 'Поле shape должно быть "rectangular" или "oval"',
    missingNumericParams: 'Отсутствуют обязательные числовые параметры трибун',
    importedVenue: 'Импортированная арена',
    jsonParseError: 'Ошибка парсинга JSON',
  },
  viewer3d: {
    dialogAria: '3D-просмотр вида с места',
    skeletonLoading: 'Подготовка 3D-арены и освещения...',
    topHudLocation: (sec, row, seat) => `Сектор ${sec} • Ряд ${row} • Место ${seat}`,
    topHudSectorTier: (sectorFull, tier) => `${sectorFull} · Ярус ${tier}`,
    hoverTopSeat: (sec, row, seat, price) =>
      `Сектор ${sec} • Ряд ${row}, Место ${seat} (${price}) — кликните для погружения в 3D`,
    hoverTopNoSeat: (sec) => `Сектор ${sec} — выберите свободное место`,
    hoverMoveToSeat: (sec, row, seat, price) =>
      `Перейти: Сектор ${sec}, Ряд ${row}, Место ${seat} (${price})`,
    distanceBlocked: (meters) =>
      `Место в ${meters} м — для перехода кликните по креслу в радиусе ≤ 15 м или используйте «Обзор арены сверху»`,
    toSeatFirstPerson: 'К креслу (1-е лицо)',
    firstPersonShort: '1-е лицо',
    topViewFull: 'Обзор арены сверху',
    topViewShort: 'Сверху',
    closeAria: 'Закрыть 3D-просмотр',
    dockHintTop:
      'Тяните экран для вращения чаши • Колёсико — масштаб • Клик по креслу — погружение в 1-е лицо',
    dockHintSeat:
      'Тяните экран для обзора 360° • Кликните по соседнему креслу, чтобы пересесть',
    sitting: 'Сидя',
    standing: 'Стоя',
    day: 'День',
    night: 'Ночь',
    rain: 'Дождь',
    qualityAria: 'Качество графики',
    graphicsLabel: 'Графика',
    qualityAuto: 'Авто',
    qualityLow: 'Низкое (60 FPS)',
    qualityHigh: 'Высокое',
    zoomLabel: 'Зум',
    zoomAria: 'Зум камеры',
    selectSeatCta: (total) => `Выбрать место за ${total}`,
    checkoutTitle: 'Место зарезервировано',
    checkoutSubtitle: 'TierMap • Расчёт в USD',
    seatCode: 'Код места',
    locationLabel: 'Расположение',
    locationValue: (sec, tier, row, seat) =>
      `Сектор ${sec} · Ярус ${tier} · Ряд ${row} · Место ${seat}`,
    rainProtection: 'Защита от дождя',
    ticketLabel: 'Билет',
    totalDue: 'Итого к оплате',
    continue3D: 'Продолжить 3D',
    backToMap: 'Вернуться к схеме',
    scoreboardHome: 'ХОЗЯЕВА',
    scoreboardAway: 'ГОСТИ',
  },
  landing: {
    nav: {
      capabilities: 'Возможности',
      presets: 'Пресеты',
      architecture: 'Процесс',
      openWorkspace: 'Открыть конструктор',
      overviewLink: 'Обзор',
      backToSiteTitle: 'Вернуться на главную TierMap',
    },
    hero: {
      badge: 'Параметрический 2D / 3D движок арен',
      title: 'Проектирование чаши стадиона и 3D-обзор с каждого места',
      subtitle:
        'Генерируйте замкнутые прямоугольные и овальные трибуны, выбирайте сектора на интерактивной 2D-схеме и проверяйте реальную видимость поля от 1-го лица в 3D.',
      primaryCta: 'Открыть конструктор',
      secondaryCta: '3D-обзор арены сверху',
      previewCaption: 'Интерактивное 2D-превью · Нажмите на место',
      previewSeatInfo: (sec, row, seat, total) =>
        `Сектор ${sec} · Ряд ${row}, Место ${seat} · ${total}`,
      inspectIn3D: 'Открыть в 3D',
    },
    metrics: [
      { value: '60,000', label: 'Максимум инстансированных кресел с отсечением по секторам' },
      { value: '105 × 68 м', label: 'Стандартное поле ФИФА + опциональный трек 8 полос' },
      { value: '25° – 40°', label: 'Настраиваемый угол подъёма и перекрытие козырька' },
      { value: '7', label: 'Языков интерфейса с поддержкой RTL' },
    ],
    capabilities: {
      heading: 'Архитектура и билетный сценарий',
      lead: 'Единая среда, объединяющая параметрический редактор арены для инженеров и наглядный выбор мест для зрителей.',
      items: [
        {
          title: 'Замкнутая геометрия чаши',
          description:
            'Непрерывные скруглённые прямоугольные и овальные трибуны без разрывов в углах, 1–2 яруса, пронумерованные сектора, лестницы, перила и лента VIP-лож.',
        },
        {
          title: '3D-вид от 1-го лица с кресла',
          description:
            'Переключение положения глаз (сидя и стоя), оптический зум 1.0x–2.5x, проверка обзора над барьером 1.05 м и переход на соседние места в радиусе 15 м.',
        },
        {
          title: 'Секторная оптимизация рендера',
          description:
            'Разделение трибун на секторные батчи (до 2 500 кресел в InstancedMesh) с frustum culling, объединённой геометрией и отрисовкой по требованию.',
        },
        {
          title: 'Атмосфера дня, ночи и дождя',
          description:
            'Корректная экспозиция ACES Filmic, солнечное освещение днём, прожекторы крыши и медиакуб ночью, атмосферный туман с дождём и статус укрытия козырьком.',
        },
        {
          title: 'Интерактивная 2D-карта и расчёт USD',
          description:
            'Масштабируемая Canvas-схема с быстрыми шагами по ряду, цветовой кодировкой ценовых зон, тултипами и детализацией стоимости с сервисным сбором 8%.',
        },
        {
          title: 'Экспорт и импорт JSON-конфигов',
          description:
            'Меняйте число рядов, мест, наклон и козырёк в реальном времени, копируйте или скачивайте JSON и загружайте сохранённые конфигурации обратно.',
        },
      ],
    },
    presetsSection: {
      heading: 'Типовые конфигурации арен',
      lead: 'Выберите готовый архитектурный профиль и сразу перейдите в рабочее пространство или настройте параметры с нуля.',
      openPresetCta: 'Открыть в редакторе',
    },
    workflow: {
      heading: 'От параметров трибун до проверки видимости',
      lead: 'Одна модель данных управляет параметрическим конструктором, 2D-картой и камерой WebGL.',
      steps: [
        {
          step: '01',
          title: 'Задайте геометрию арены',
          description:
            'Выберите прямоугольную или овальную форму, 1–2 яруса, количество мест, угол наклона и глубину козырька.',
        },
        {
          step: '02',
          title: 'Выберите сектор на 2D-схеме',
          description:
            'Переключайтесь между трибунами Север, Юг, Восток и Запад, приближайте карту и сравнивайте цены.',
        },
        {
          step: '03',
          title: 'Оцените обзор в 3D',
          description:
            'Перейдите в общий обзор чаши сверху или сразу спуститесь на выбранное место в режимах День, Ночь и Дождь.',
        },
        {
          step: '04',
          title: 'Забронируйте или сохраните JSON',
          description:
            'Подтвердите тестовое бронирование места или выгрузите JSON-конфигурацию для повторного использования.',
        },
      ],
      stackLabel: 'Технологический стек',
    },
    cta: {
      heading: 'Проверьте обзор трибун в действии',
      subtitle:
        'Перейдите в интерактивный интерфейс TierMap, чтобы переключить пресеты, настроить чашу и открыть 3D-вид с любого ряда.',
      button: 'Перейти в TierMap',
    },
    footer: {
      summary: 'Параметрический 2D / 3D конфигуратор стадионов и предпросмотра обзора с трибун.',
      launchLink: 'Запустить',
    },
  },
};
