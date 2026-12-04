import type { TranslationDictionary } from '../types';

export const zh: TranslationDictionary = {
  header: {
    seatsSuffix: '席位',
    arenaTopView: '3D 场馆俯视图',
    buyerShort: '购票',
    buyerFull: '购票视图',
    adminShort: '管理',
    adminFull: '场馆配置 (管理)',
    languageLabel: '界面语言',
  },
  bookingBanner: {
    confirmed: (sec, row, seat, id, total) =>
      `预订已确认：${sec}区 · 第${row}排 · 第${seat}座 (${id}) — 合计 ${total}`,
    dismiss: '隐藏',
  },
  sectors: {
    short: {
      NORTH: '北看台',
      SOUTH: '南看台',
      EAST: '东看台',
      WEST: '西看台',
    },
    full: {
      NORTH: '北看台（中区）',
      SOUTH: '南看台（中区）',
      EAST: '东看台（球门后）',
      WEST: '西看台（球门后）',
    },
    canvas: {
      NORTH: '北',
      SOUTH: '南',
      EAST: '东',
      WEST: '西',
    },
  },
  portal: {
    fromPrice: (price) => `${price} 起`,
    tierLabel: (tier) => `第 ${tier} 层`,
    legendVip: 'VIP ($220+)',
    legendPremium: '优选 ($130+)',
    legendStandard: '标准 ($75+)',
    legendEndline: '端线 ($45+)',
    legendOccupied: '已售',
    legendSelected: '已选',
    legendRoof: '顶棚覆盖',
    mapInteractionHint: '单击选择 · 双击进入 3D',
    selectedSeatHeading: '已选座位',
    selectSeatPrompt: '请选择座位',
    sectionTitle: (sec) => `${sec}区`,
    categoryVip: 'VIP 包厢',
    categoryPremium: '优选席',
    categoryStandard: '标准席',
    categoryEndline: '球门后区',
    tierWord: '看台层',
    rowWord: '排',
    seatWord: '座',
    rowStep: '切换排数',
    rowMinusOne: '前一排',
    rowPlusOne: '后一排',
    frontRowRail: '第 1 排（护栏）',
    topRow: '最高排',
    coveredByRoof: '有顶棚遮雨',
    openSky: '露天区域',
    barrierHeight: '护栏 1.05m',
    clearView: '无遮挡视野',
    ticketFaceValue: '票面价格',
    serviceFee: '服务费 (8%)',
    totalUsd: '总计 (USD)',
    viewSeat3D: '查看 3D 座位视角',
    topViewBtn: '场馆俯视图',
    emptyInspectorHint: '请在平面图上点击座位以查看价格和 3D 视野。',
    mobileRowSeat: (sec, row, seat) => `${sec}区 · 第${row}排 ${seat}座`,
    mobileSelectPrompt: '请在平面图上选择座位',
    mobileTapSector: '点击 2D 平面图中的看台区域',
    mobileBowlShort: '俯视',
    mobileOpen3D: '打开 3D 视图',
  },
  map2d: {
    zoomIn: '放大',
    zoomInAria: '放大平面图',
    zoomOut: '缩小',
    zoomOutAria: '缩小平面图',
    showFullBowl: '显示全场',
    reset: '重置',
    quickHint: '滚轮缩放 • 拖拽平移 • 双击进入 3D',
    taken: '已售',
    tooltipRowSeatPrice: (row, seat, priceOrTaken) =>
      `第${row}排 • ${seat}座 • ${priceOrTaken}`,
    tooltipDoubleClick3D: (covered) =>
      `${covered ? '有顶棚' : '露天'} • 双击进入 3D`,
  },
  admin: {
    asideAria: '场馆参数配置器',
    title: '场馆建筑参数',
    subtitle: '参数化实时生成',
    resetPresetTitle: '重置为默认预设',
    closeAria: '关闭配置器',
    presetsHeading: '典型场馆预设',
    distanceShort: '距场:',
    rakeShort: '倾角:',
    bowlShape: '看台轮廓',
    rectShort: '矩形',
    ovalShort: '椭圆 +15m',
    standTiers: '看台层数',
    rowsPerTier: '每层排数',
    seatsPerRow: '每排座位数',
    rakeAngle: '看台倾角',
    roofTitle: '顶棚 / 雨棚',
    coverage: '覆盖比例',
    capacity: '总容量',
    underRoof: '有顶棚',
    downloadJson: '下载 JSON',
    copyJsonTitle: '复制 JSON 到剪贴板',
    copied: '已复制',
    copy: '复制',
    importJson: '导入 JSON 配置',
    importedNotice: '配置已导入',
    importFallbackError: '导入失败',
  },
  presets: {
    'classic-english': {
      label: '经典英式球场',
      subtitle: '老特拉福德 / 安菲尔德',
      archSummary:
        '紧贴球场的矩形封闭看台，34°陡峭倾角、悬挑式二层看台及覆盖高达 70% 席位的深挑棚。',
      bowlType: '矩形 · 2层',
      distanceToPitch: '5.5/7.5m',
      rakeAngle: '34°',
    },
    'modern-european': {
      label: '现代欧洲竞技场',
      subtitle: '安联球场 / 伯纳乌',
      archSummary:
        '圆角紧凑型封闭场馆，高耸双层看台搭配环绕式 VIP 包厢带与桁架结构顶棚。',
      bowlType: '欧式 · 2层',
      distanceToPitch: '6.0/8.0m',
      rakeAngle: '35°',
    },
    olympic: {
      label: '奥林匹克体育场',
      subtitle: '奥林匹克 / 法兰西体育场',
      archSummary:
        '宽阔椭圆形体育场，含 8 道标准田径跑道 (+15m)、26° 舒缓坡度及上层看台顶棚。',
      bowlType: '椭圆 · 跑道+15m',
      distanceToPitch: '15/25.5m',
      rakeAngle: '26°',
    },
  },
  store: {
    invalidJsonObject: '无效的 JSON 对象',
    invalidShape: 'shape 字段必须为 "rectangular" 或 "oval"',
    missingNumericParams: '缺少必要的看台数值参数',
    importedVenue: '导入的场馆',
    jsonParseError: 'JSON 解析错误',
  },
  viewer3d: {
    dialogAria: '3D 座位视角预览',
    skeletonLoading: '正在初始化 3D 场馆与光照...',
    topHudLocation: (sec, row, seat) => `${sec}区 • 第${row}排 • ${seat}座`,
    topHudSectorTier: (sectorFull, tier) => `${sectorFull} · 第 ${tier} 层`,
    hoverTopSeat: (sec, row, seat, price) =>
      `${sec}区 • 第${row}排 ${seat}座 (${price}) — 点击进入 3D 视角`,
    hoverTopNoSeat: (sec) => `${sec}区 — 请选择空余座位`,
    hoverMoveToSeat: (sec, row, seat, price) =>
      `切换至：${sec}区 第${row}排 ${seat}座 (${price})`,
    distanceBlocked: (meters) =>
      `距离 ${meters} 米 — 请点击 15 米内的相邻座位或切换「俯视图」`,
    toSeatFirstPerson: '回到座位（第一人称）',
    firstPersonShort: '第一人称',
    topViewFull: '场馆俯视图',
    topViewShort: '俯视',
    closeAria: '关闭 3D 视图',
    dockHintTop: '拖拽旋转场馆 • 滚轮缩放 • 点击座位进入第一人称视角',
    dockHintSeat: '拖拽 360° 环视 • 点击相邻座位可换座',
    sitting: '坐姿',
    standing: '站姿',
    day: '日间',
    night: '夜间',
    rain: '雨天',
    qualityAria: '画质选项',
    graphicsLabel: '画质',
    qualityAuto: '自动',
    qualityLow: '流畅 (60 FPS)',
    qualityHigh: '高画质',
    zoomLabel: '变焦',
    zoomAria: '相机变焦',
    selectSeatCta: (total) => `选定座位 (${total})`,
    checkoutTitle: '座位已保留',
    checkoutSubtitle: 'TierMap • 美元结算',
    seatCode: '座位编号',
    locationLabel: '位置',
    locationValue: (sec, tier, row, seat) =>
      `${sec}区 · 第${tier}层 · 第${row}排 · ${seat}座`,
    rainProtection: '遮雨情况',
    ticketLabel: '票价',
    totalDue: '应付总额',
    continue3D: '继续查看 3D',
    backToMap: '返回选座图',
    scoreboardHome: '主队',
    scoreboardAway: '客队',
  },
  landing: {
    nav: {
      capabilities: '核心能力',
      presets: '场馆预设',
      architecture: '工作流',
      openWorkspace: '打开配置器',
      overviewLink: '概览',
      backToSiteTitle: '返回 TierMap 首页',
    },
    hero: {
      badge: '参数化 2D / 3D 场馆引擎',
      title: '体育场看台建模与第一人称 3D 座席视野预览',
      subtitle:
        '实时生成闭合式矩形或椭圆形体育场看台，在交互式 2D 平面图上筛选看台区域，并在 3D 场景中验证每个座位的真实球场视线。',
      primaryCta: '进入工作台',
      secondaryCta: '3D 场馆俯视图',
      previewCaption: '交互式 2D 预览 · 点击任意座位',
      previewSeatInfo: (sec, row, seat, total) =>
        `${sec}区 · 第${row}排 ${seat}座 · ${total}`,
      inspectIn3D: '3D 查看',
    },
    metrics: [
      { value: '60,000', label: '支持按扇区视锥剔除的最大实例化座位数' },
      { value: '105 × 68 m', label: 'FIFA 标准球场尺寸 + 可选 8 道田径跑道' },
      { value: '25° – 40°', label: '参数化看台倾角与顶棚覆盖范围' },
      { value: '7', label: '内置界面语言（含 RTL 排版支持）' },
    ],
    capabilities: {
      heading: '架构工程与选座体验',
      lead: '在同一运行时中融合参数化场馆建筑配置与面向观众的高帧率 3D 选座预览。',
      items: [
        {
          title: '无缝闭合看台几何生成',
          description:
            '构建无角落缺口的连续圆角矩形和椭圆形看台，支持 1–2 层结构、扇区编号、过道阶梯、护栏与环绕 VIP 包厢带。',
        },
        {
          title: '第一人称 3D 座位视线检查',
          description:
            '支持坐姿/站姿眼高切换、1.0x–2.5x 相机变焦、首排 1.05 米护栏遮挡验证，以及 15 米范围内相邻座位快速换座。',
        },
        {
          title: '按扇区分批的高帧率渲染',
          description:
            '将座椅拆分至每批最多 2,500 个的 InstancedMesh，配合包围球视锥剔除、合并低模座椅与按需重绘保证流畅帧率。',
        },
        {
          title: '日间、夜间与雨天氛围',
          description:
            '采用 ACES Filmic 色调映射，支持日间阳光、夜间泛光灯与顶棚射灯辉光，以及雨天雾效和顶棚避雨状态识别。',
        },
        {
          title: '交互式 2D 地图与 USD 计价',
          description:
            '支持缩放拖拽的 Canvas 2D 选座图、排数快捷跳转、分价区色彩标识、悬浮提示及含 8% 服务费的美元明细计算。',
        },
        {
          title: 'JSON 配置校验导出与导入',
          description:
            '实时调节排数、座位数、倾角与顶棚覆盖率，一键复制或下载标准 JSON 配置，并随时导入自定义场馆方案。',
        },
      ],
    },
    presetsSection: {
      heading: '标准场馆参考预设',
      lead: '从已校准的场馆建筑模型起步，直接进入交互式工作台或自由修改每项参数。',
      openPresetCta: '在工作台中打开',
    },
    workflow: {
      heading: '从建筑参数到座位预订',
      lead: '统一的数据模型驱动参数配置器、2D 矢量画布与 WebGL 3D 相机。',
      steps: [
        {
          step: '01',
          title: '设定场馆几何参数',
          description:
            '选择矩形或椭圆形看台轮廓、1–2 层结构、排数、座位密度、倾角及顶棚覆盖比例。',
        },
        {
          step: '02',
          title: '在 2D 图中定位区域',
          description:
            '在东、西、南、北看台间快速切换、缩放平面图，对比不同价位区间并跳转排数。',
        },
        {
          step: '03',
          title: '在 3D 中核验视线',
          description:
            '打开场馆 3D 俯视图或直接切入目标座位第一人称视角，测试日、夜与雨天光照效果。',
        },
        {
          step: '04',
          title: '模拟预订或导出 JSON',
          description:
            '完成模拟美元选座确认，或下载完整参数化的 JSON 场馆配置供系统复用。',
        },
      ],
      stackLabel: '核心技术栈',
    },
    cta: {
      heading: '准备好在 3D 中预览体育场视野了吗？',
      subtitle:
        '立即打开 TierMap 交互式工作台，切换预设模型、调节看台参数并测试任意一排的球场视角。',
      button: '启动 TierMap',
    },
    footer: {
      summary: '参数化 2D / 3D 体育场看台配置与座位视线预览工具。',
      launchLink: '启动应用',
    },
  },
};
