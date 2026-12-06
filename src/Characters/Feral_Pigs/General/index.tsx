/**
 * Feral Pigs Root Types, Color Matrices, Pattern Variants, Scientific Tusk Ranges, HP & Scoring Calculators
 */
import {
  FeralPigAttributes,
  FeralPigColor,
  FeralPigPattern,
  FeralPigSize,
} from '../../../General/index.tsx';

export const PigColorPaletteMap: Record<
  FeralPigColor,
  { base: string; dark: string; light: string; border: string; accent: string }
> = {
  [FeralPigColor.PINK]: { base: '#ff80bf', dark: '#d64d99', light: '#ffb3d9', border: '#b32470', accent: '#ffffff' },
  [FeralPigColor.WHITE]: { base: '#f0f0f5', dark: '#c2c2d6', light: '#ffffff', border: '#8585ad', accent: '#64748b' },
  [FeralPigColor.GREEN]: { base: '#33cc33', dark: '#248f24', light: '#66e066', border: '#145214', accent: '#bef264' },
  [FeralPigColor.BLUE]: { base: '#3385ff', dark: '#1a53cc', light: '#80b3ff', border: '#0f3380', accent: '#bae6fd' },
  [FeralPigColor.BLACK]: { base: '#1f1f2e', dark: '#0d0d14', light: '#47476b', border: '#00f0ff', accent: '#00f0ff' },
  [FeralPigColor.BROWN]: { base: '#8b4513', dark: '#5c2d0c', light: '#b35917', border: '#3d1e08', accent: '#e7c29c' },
  [FeralPigColor.PURPLE]: { base: '#9933ff', dark: '#6600cc', light: '#bb66ff', border: '#3d0080', accent: '#f3e8ff' },
  [FeralPigColor.ORANGE]: { base: '#ff7700', dark: '#cc5f00', light: '#ffa347', border: '#803c00', accent: '#fff7ed' },
  [FeralPigColor.GOLD]: { base: '#ffd700', dark: '#cca300', light: '#ffeb80', border: '#806600', accent: '#ffffff' },
  [FeralPigColor.SILVER]: { base: '#c0c0c0', dark: '#999999', light: '#e6e6e6', border: '#666666', accent: '#f8fafc' },
  [FeralPigColor.AMBER]: { base: '#ffbf00', dark: '#cc9900', light: '#ffd24d', border: '#806000', accent: '#fef3c7' },
  [FeralPigColor.GRAY]: { base: '#808080', dark: '#595959', light: '#a6a6a6', border: '#333333', accent: '#e2e8f0' },
  [FeralPigColor.PEACH]: { base: '#ffcba4', dark: '#e69a6b', light: '#ffe2cc', border: '#b36232', accent: '#fff5eb' },
  [FeralPigColor.RED]: { base: '#d93829', dark: '#991f14', light: '#ff6b5c', border: '#661109', accent: '#fecaca' },
  [FeralPigColor.TAN]: { base: '#d2b48c', dark: '#a6855b', light: '#ebd5b7', border: '#735938', accent: '#5c4033' },
  [FeralPigColor.CHESTNUT]: { base: '#7b3f2a', dark: '#522516', light: '#a65d43', border: '#36160c', accent: '#f5d0c5' },
  [FeralPigColor.CHARCOAL]: { base: '#36454f', dark: '#1e272e', light: '#5c707e', border: '#94a3b8', accent: '#cbd5e1' },
  [FeralPigColor.CREAM]: { base: '#f5ebd6', dark: '#cfc1a3', light: '#fffaf0', border: '#998a6b', accent: '#785a3a' },
  [FeralPigColor.RUSSET]: { base: '#80461b', dark: '#522a0d', light: '#ad652f', border: '#331906', accent: '#fed7aa' },
  [FeralPigColor.COPPER]: { base: '#b87333', dark: '#874f1c', light: '#db995a', border: '#57300d', accent: '#fde68a' },
  [FeralPigColor.CRIMSON]: { base: '#9e1b32', dark: '#690c1d', light: '#cf3c56', border: '#ff4d6d', accent: '#ffe4e6' },
  [FeralPigColor.EMERALD]: { base: '#1d8348', dark: '#11572e', light: '#38b36c', border: '#4ade80', accent: '#dcfce7' },
  [FeralPigColor.OBSIDIAN]: { base: '#151522', dark: '#08080f', light: '#31314d', border: '#a855f7', accent: '#e879f9' },
};

export const PIG_SIZE_BASE_POINTS: Record<FeralPigSize, number> = {
  [FeralPigSize.SMALL]: 25,
  [FeralPigSize.MEDIUM]: 60,
  [FeralPigSize.LARGE]: 125,
  [FeralPigSize.GIANT]: 250,
};

export const PIG_SIZE_BASE_HP: Record<FeralPigSize, number> = {
  [FeralPigSize.SMALL]: 1,
  [FeralPigSize.MEDIUM]: 1,
  [FeralPigSize.LARGE]: 2,
  [FeralPigSize.GIANT]: 3,
};

export const PIG_COLOR_METADATA: Record<
  FeralPigColor,
  { multiplier: number; hpBonus: number; tierLabel: string }
> = {
  [FeralPigColor.PINK]: { multiplier: 1.0, hpBonus: 0, tierLabel: 'Common Domestic-Feral' },
  [FeralPigColor.WHITE]: { multiplier: 1.05, hpBonus: 0, tierLabel: 'Common Pale' },
  [FeralPigColor.PEACH]: { multiplier: 1.05, hpBonus: 0, tierLabel: 'Common Scrub' },
  [FeralPigColor.CREAM]: { multiplier: 1.1, hpBonus: 0, tierLabel: 'Common Ivory' },
  [FeralPigColor.TAN]: { multiplier: 1.1, hpBonus: 0, tierLabel: 'Savanna Strider' },
  [FeralPigColor.GRAY]: { multiplier: 1.15, hpBonus: 0, tierLabel: 'Brush Grizzle' },
  [FeralPigColor.BROWN]: { multiplier: 1.2, hpBonus: 1, tierLabel: 'Woodland Boar' },
  [FeralPigColor.RUSSET]: { multiplier: 1.25, hpBonus: 1, tierLabel: 'Timber Russet' },
  [FeralPigColor.ORANGE]: { multiplier: 1.3, hpBonus: 1, tierLabel: 'Feral Razorback' },
  [FeralPigColor.AMBER]: { multiplier: 1.35, hpBonus: 1, tierLabel: 'Amber Charger' },
  [FeralPigColor.GREEN]: { multiplier: 1.4, hpBonus: 1, tierLabel: 'Swamp Moss' },
  [FeralPigColor.CHESTNUT]: { multiplier: 1.45, hpBonus: 1, tierLabel: 'Heavy Chestnut' },
  [FeralPigColor.BLUE]: { multiplier: 1.5, hpBonus: 1, tierLabel: 'Steel Blue' },
  [FeralPigColor.CHARCOAL]: { multiplier: 1.55, hpBonus: 2, tierLabel: 'Armored Charcoal' },
  [FeralPigColor.RED]: { multiplier: 1.6, hpBonus: 1, tierLabel: 'Red Wattle' },
  [FeralPigColor.PURPLE]: { multiplier: 1.65, hpBonus: 1, tierLabel: 'Venom Tusk' },
  [FeralPigColor.COPPER]: { multiplier: 1.7, hpBonus: 2, tierLabel: 'Burnished Copper' },
  [FeralPigColor.EMERALD]: { multiplier: 1.75, hpBonus: 2, tierLabel: 'Deep Canopy' },
  [FeralPigColor.SILVER]: { multiplier: 1.9, hpBonus: 2, tierLabel: 'Silverhide Alpha' },
  [FeralPigColor.BLACK]: { multiplier: 2.0, hpBonus: 2, tierLabel: 'Nightmare Tusker' },
  [FeralPigColor.CRIMSON]: { multiplier: 2.15, hpBonus: 2, tierLabel: 'Crimson Juggernaut' },
  [FeralPigColor.GOLD]: { multiplier: 2.35, hpBonus: 3, tierLabel: 'Gilded Trophy Boar' },
  [FeralPigColor.OBSIDIAN]: { multiplier: 2.5, hpBonus: 3, tierLabel: 'Apex Obsidian Dreadboar' },
};

export const PIG_PATTERN_BONUS: Record<FeralPigPattern, number> = {
  [FeralPigPattern.SOLID]: 0,
  [FeralPigPattern.SPOTTED]: 12,
  [FeralPigPattern.STRIPED]: 18,
  [FeralPigPattern.BELTED]: 25,
  [FeralPigPattern.DAPPLED]: 30,
  [FeralPigPattern.TUXEDO]: 35,
  [FeralPigPattern.BRINDLE]: 42,
  [FeralPigPattern.MOTTLED]: 50,
};

/**
 * Scientific tusk length options (in inches).
 * Expands from juvenile 2"-4" baseline by +12 additional inches up to 16" apex trophy tusks.
 */
export const SCIENTIFIC_TUSK_INCHES_BY_SIZE: Record<FeralPigSize, number[]> = {
  [FeralPigSize.SMALL]: [2, 4, 6],
  [FeralPigSize.MEDIUM]: [4, 6, 8, 10],
  [FeralPigSize.LARGE]: [8, 10, 12, 14],
  [FeralPigSize.GIANT]: [12, 14, 16],
};

export const ALL_SCIENTIFIC_TUSK_INCHES = [2, 4, 6, 8, 10, 12, 14, 16] as const;

export const DIVING_INTERCEPT_BONUS = 60;

/**
 * Converts physical tusk length (inches) to proportional canvas tusk height (pixels).
 */
export function tuskInchesToPixels(tuskInches: number): number {
  const clamped = Math.max(2, Math.min(16, tuskInches));
  return Math.round((4 + clamped * 1.1) * 10) / 10;
}

/**
 * Computes variable HP based on Size, Color armor resilience, and Tusk maturity.
 */
export function computeFeralPigHP(
  size: FeralPigSize,
  color: FeralPigColor,
  tuskInches: number
): number {
  const baseHp = PIG_SIZE_BASE_HP[size] ?? 1;
  const colorMeta = PIG_COLOR_METADATA[color] ?? { hpBonus: 0 };
  const tuskHpBonus = tuskInches >= 14 ? 2 : tuskInches >= 10 ? 1 : 0;
  return Math.max(1, baseHp + colorMeta.hpBonus + tuskHpBonus);
}

/**
 * Computes meaningful adjusted arcade score points from Size, Color, Pattern, Tusk Length (inches), and HP.
 */
export function calculateFeralPigScore(params: {
  size: FeralPigSize;
  color: FeralPigColor;
  pattern: FeralPigPattern;
  tuskInches: number;
  maxHp?: number;
}): number {
  const baseSize = PIG_SIZE_BASE_POINTS[params.size] ?? 25;
  const colorMeta = PIG_COLOR_METADATA[params.color] ?? { multiplier: 1.0 };
  const patternBonus = PIG_PATTERN_BONUS[params.pattern] ?? 0;
  const tuskBonus = Math.round(params.tuskInches * 6.25);
  const hp = params.maxHp ?? computeFeralPigHP(params.size, params.color, params.tuskInches);
  const hpBonus = Math.max(0, hp - 1) * 20;

  const rawScore = baseSize * colorMeta.multiplier + patternBonus + tuskBonus + hpBonus;
  return Math.round(rawScore / 5) * 5;
}

export interface PigFactoryOptions {
  row: number;
  col: number;
  canvasWidth?: number;
  color?: FeralPigColor;
  pattern?: FeralPigPattern;
  isSpotted?: boolean;
  size?: FeralPigSize;
  tuskInches?: number;
  tuskHeight?: number;
  snoutLength?: number;
}

export function createFeralPig(options: PigFactoryOptions): FeralPigAttributes {
  const allColors = Object.values(FeralPigColor);
  const allPatterns = Object.values(FeralPigPattern);

  const color = options.color || allColors[Math.floor(Math.random() * allColors.length)];

  let size = options.size;
  if (!size) {
    if (options.row === 0) size = FeralPigSize.GIANT;
    else if (options.row === 1) size = FeralPigSize.LARGE;
    else if (options.row === 2) size = FeralPigSize.MEDIUM;
    else size = FeralPigSize.SMALL;
  }

  let pattern = options.pattern;
  if (!pattern) {
    if (options.isSpotted === true) {
      const nonSolidPatterns = allPatterns.filter((p) => p !== FeralPigPattern.SOLID);
      pattern = nonSolidPatterns[Math.floor(Math.random() * nonSolidPatterns.length)];
    } else if (options.isSpotted === false) {
      pattern = FeralPigPattern.SOLID;
    } else {
      pattern = Math.random() < 0.35
        ? allPatterns[1 + Math.floor(Math.random() * (allPatterns.length - 1))]
        : FeralPigPattern.SOLID;
    }
  }

  const isSpotted = pattern !== FeralPigPattern.SOLID;
  const tuskChoices = SCIENTIFIC_TUSK_INCHES_BY_SIZE[size];
  const tuskInches =
    options.tuskInches ?? tuskChoices[Math.floor(Math.random() * tuskChoices.length)];
  const tuskHeight = options.tuskHeight ?? tuskInchesToPixels(tuskInches);

  const hp = computeFeralPigHP(size, color, tuskInches);
  const basePoints = calculateFeralPigScore({
    size,
    color,
    pattern,
    tuskInches,
    maxHp: hp,
  });

  const startX = 120 + options.col * 64;
  const startY = 80 + options.row * 50;
  const snoutLength = options.snoutLength || (size === FeralPigSize.GIANT ? 12 : size === FeralPigSize.LARGE ? 10 : 8);
  const palette = PigColorPaletteMap[color] || PigColorPaletteMap[FeralPigColor.PINK];
  const spotColor = isSpotted ? palette.accent : undefined;

  return {
    id: `pig_${options.row}_${options.col}_${Date.now()}_${Math.random()}`,
    color,
    pattern,
    isSpotted,
    spotColor,
    size,
    tuskInches,
    tuskHeight,
    snoutLength,
    points: basePoints,
    hp,
    maxHp: hp,
    position: { x: startX, y: startY },
    originPosition: { x: startX, y: startY },
    velocity: { x: 0, y: 0 },
    diveAngle: 0,
    gazeOffset: 0,
    isDiving: false,
    diveTimer: 0,
    diveProgress: 0,
    divePathType: options.row % 2 === 0 ? 'direct_charge' : 's_curve',
    formationIndex: options.row * 10 + options.col,
    t: Math.random() * Math.PI * 2,
  };
}

export default {
  PigColorPaletteMap,
  PIG_SIZE_BASE_POINTS,
  PIG_SIZE_BASE_HP,
  PIG_COLOR_METADATA,
  PIG_PATTERN_BONUS,
  SCIENTIFIC_TUSK_INCHES_BY_SIZE,
  ALL_SCIENTIFIC_TUSK_INCHES,
  DIVING_INTERCEPT_BONUS,
  tuskInchesToPixels,
  computeFeralPigHP,
  calculateFeralPigScore,
  createFeralPig,
};
