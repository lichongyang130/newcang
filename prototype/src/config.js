// ===== 全局调参配置 =====
export const GRID = 22;              // 逻辑网格 22 x 22
export const HALF = GRID / 2;        // 半宽 11
export const BASE_INTERVAL = 0.175;  // 普通每步秒数
export const SPEED_INTERVAL = 0.105; // 加速糖生效时每步秒数
export const MIN_INTERVAL = 0.085;   // 关卡推进后的下限

export const START_LENGTH = 4;
export const MAX_LENGTH = 160;

export const FOOD_SCORE = 10;
export const GOLD_SCORE = 30;
export const COMBO_WINDOW = 3.0;     // 连击有效间隔（秒）

export const MAGNET_RADIUS = 3.6;
export const SPEED_DURATION = 8;
export const SHIELD_DURATION = 15;
export const MAGNET_DURATION = 8;

export const COLORS = {
  sky: 0xbfe8ff,
  fog: 0xffd6ec,
  ground: 0x9fe6c0,
  groundEdge: 0x7fd6a8,
  frosting: 0xfff4f7,
  choco: 0x7a4a2b,
  trunk: 0xfff3e0,
  leaf: 0xff8fc7,
  leaf2: 0xffc2e0,
  cloud: 0xffffff,
  gum: 0xff6fa5,
  mushroom: 0xffd23f,
  house: 0xc98a5b,
  roof: 0xff5d7e,
  snakeBody: 0xff8a3d,
  snakeBelly: 0xffd9a0,
  snakeHead: 0xffa24d,
  obstacle: 0x6fbf73,
};

export const POWER_TYPES = ['speed', 'shield', 'magnet', 'shrink'];

export const CANDY_PALETTE = [0xff6fa5, 0xffd23f, 0x7fd6a8, 0x9ec4ff, 0xff9a5c, 0xc9a0ff];
export const POWER_COLOR = { speed: 0xff4d4d, shield: 0x4da6ff, magnet: 0xb060ff, shrink: 0x5fd67f };
