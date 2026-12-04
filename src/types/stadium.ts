export type StadiumShape = 'rectangular' | 'oval';
export type WeatherMode = 'day' | 'night' | 'rain';
export type StanceMode = 'sitting' | 'standing';
export type SectorId = 'NORTH' | 'SOUTH' | 'EAST' | 'WEST';
export type CameraViewMode = 'seat' | 'top';
export type GraphicsQualityMode = 'auto' | 'low' | 'high';

export interface StadiumConfig {
  id: string;
  name: string;
  archStyle?: 'classic-english' | 'modern-european' | 'olympic';
  shape: StadiumShape;           // Закрытая чаша: скруглённый прямоугольник или овал (с дорожками)
  tiers: number;                 // 1 или 2 яруса
  rowsPerTier: number;           // Рядов в одном ярусе (например, 15..35)
  seatsPerRow: number;           // Мест в ряду на одной трибуне (например, 30..80)
  tierAngleDeg: number;          // Угол наклона трибун в градусах (25..40)
  hasRoof: boolean;              // Наличие козырька/крыши над верхним ярусом
  roofCoverage: number;          // Глубина козырька (0.2 .. 0.8 от глубины трибун)
}

export interface SeatData {
  id: string;                    // Формат: "T1-S_NORTH-R05-C12"
  tier: number;                  // Номер яруса (1 или 2)
  sector: SectorId;
  sectionNumber: number;         // Номер сектора чаши (101..114, 201..214)
  row: number;                   // Номер ряда (1..N)
  seatNumber: number;            // Номер места в ряду (1..M)
  position: [number, number, number]; // Мировые координаты центра кресла [x, y, z]
  rotationY: number;             // Поворот кресла лицом к центру поля (в радианах)
  price: number;                 // Динамическая цена в зависимости от сектора и ряда
  isCoveredByRoof: boolean;      // Попадает ли место под козырек (важно для дождя)
  isAvailable: boolean;          // Свободно или занято (для реализма витрины)
}

export interface BowlGeometryParams {
  pitchLength: number;
  pitchWidth: number;
  stepDepth: number;
  stepHeight: number;
  tier1BaseY: number;
  tier2StartOffset: number;
  tier2BaseY: number;
  maxOffset: number;
  bowlDepth: number;
  roofInnerOffset: number;
  roofOuterOffset: number;
  roofY: number;
  vipRibbonHeight: number;
  sidelineOffsetM: number;
  endlineOffsetM: number;
  rectSideOffset: number;
  rectEndOffset: number;
  rectCornerRadius: number;
  rectLongSpan: number;
  rectShortSpan: number;
  ovalStraightHalf: number;
  ovalEndRadiusX: number;
  ovalSideRadiusZ: number;
  trackWidth: number;
}
