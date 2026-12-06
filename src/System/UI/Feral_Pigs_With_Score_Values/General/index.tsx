/**
 * Feral Pigs With Score Values — Catalog & Scoring Data Generator
 */
import {
  FeralPigAttributes,
  FeralPigColor,
  FeralPigPattern,
  FeralPigSize,
} from '../../../General/index.tsx';
import {
  ALL_SCIENTIFIC_TUSK_INCHES,
  DIVING_INTERCEPT_BONUS,
  PIG_COLOR_METADATA,
  PIG_PATTERN_BONUS,
  PIG_SIZE_BASE_HP,
  PIG_SIZE_BASE_POINTS,
  PigColorPaletteMap,
  SCIENTIFIC_TUSK_INCHES_BY_SIZE,
  calculateFeralPigScore,
  computeFeralPigHP,
  tuskInchesToPixels,
} from '../../../../Characters/Feral_Pigs/General/index.tsx';

export interface FeralPigCatalogEntry {
  id: string;
  title: string;
  color: FeralPigColor;
  pattern: FeralPigPattern;
  size: FeralPigSize;
  tuskInches: number;
  tuskHeight: number;
  snoutLength: number;
  hp: number;
  scoreValue: number;
  diveBonusScore: number;
  tierLabel: string;
  spotColor?: string;
}

export const SIZE_DISPLAY_LABELS: Record<FeralPigSize, string> = {
  [FeralPigSize.SMALL]: 'Small (0.8x)',
  [FeralPigSize.MEDIUM]: 'Medium (1.0x)',
  [FeralPigSize.LARGE]: 'Large (1.35x)',
  [FeralPigSize.GIANT]: 'Giant (1.8x)',
};

export function toRenderablePigAttributes(
  entry: FeralPigCatalogEntry,
  phaseRadians: number,
  gazeOffset: number
): FeralPigAttributes {
  return {
    id: entry.id,
    color: entry.color,
    pattern: entry.pattern,
    isSpotted: entry.pattern !== FeralPigPattern.SOLID,
    spotColor: entry.spotColor,
    size: entry.size,
    tuskInches: entry.tuskInches,
    tuskHeight: entry.tuskHeight,
    snoutLength: entry.snoutLength,
    points: entry.scoreValue,
    hp: entry.hp,
    maxHp: entry.hp,
    position: { x: 48, y: 48 },
    originPosition: { x: 48, y: 48 },
    velocity: { x: 0, y: 0 },
    diveAngle: 0,
    gazeOffset,
    isDiving: false,
    diveTimer: 0,
    diveProgress: 0,
    divePathType: 'direct_charge',
    formationIndex: 0,
    t: phaseRadians,
  };
}

/**
 * Generates deterministic, comprehensive feral pig variants covering all 23 colors,
 * all 8 coat patterns, all 4 size classes, and all scientific tusk lengths (2" to 16").
 */
export function buildFeralPigScoreCatalog(): FeralPigCatalogEntry[] {
  const sizes = [
    FeralPigSize.SMALL,
    FeralPigSize.MEDIUM,
    FeralPigSize.LARGE,
    FeralPigSize.GIANT,
  ];
  const colors = Object.values(FeralPigColor);
  const patterns = Object.values(FeralPigPattern);

  const entries: FeralPigCatalogEntry[] = [];

  for (let cIdx = 0; cIdx < colors.length; cIdx++) {
    const color = colors[cIdx];
    const palette = PigColorPaletteMap[color];
    const colorMeta = PIG_COLOR_METADATA[color];

    for (let sIdx = 0; sIdx < sizes.length; sIdx++) {
      const size = sizes[sIdx];
      const tuskOptions = SCIENTIFIC_TUSK_INCHES_BY_SIZE[size];
      // Deterministic assignment so every color × size pairs across varied patterns & scientific tusk lengths
      const pattern = patterns[(cIdx + sIdx * 2) % patterns.length];
      const tuskInches = tuskOptions[(cIdx + sIdx) % tuskOptions.length];
      const tuskHeight = tuskInchesToPixels(tuskInches);
      const snoutLength =
        size === FeralPigSize.GIANT ? 12 : size === FeralPigSize.LARGE ? 10 : size === FeralPigSize.MEDIUM ? 8 : 7;
      const hp = computeFeralPigHP(size, color, tuskInches);
      const scoreValue = calculateFeralPigScore({
        size,
        color,
        pattern,
        tuskInches,
        maxHp: hp,
      });

      entries.push({
        id: `catalog_${color.toLowerCase()}_${size.toLowerCase()}_${pattern.toLowerCase()}_${tuskInches}in`,
        title: `${size.charAt(0) + size.slice(1).toLowerCase()} ${color} ${pattern} Boar`,
        color,
        pattern,
        size,
        tuskInches,
        tuskHeight,
        snoutLength,
        hp,
        scoreValue,
        diveBonusScore: scoreValue + DIVING_INTERCEPT_BONUS,
        tierLabel: colorMeta.tierLabel,
        spotColor: pattern !== FeralPigPattern.SOLID ? palette.accent : undefined,
      });
    }
  }

  return entries;
}

export const CATALOG_CONSTANTS = {
  ALL_SCIENTIFIC_TUSK_INCHES,
  DIVING_INTERCEPT_BONUS,
  PIG_SIZE_BASE_HP,
  PIG_SIZE_BASE_POINTS,
  PIG_PATTERN_BONUS,
  SCIENTIFIC_TUSK_INCHES_BY_SIZE,
};

export default {
  buildFeralPigScoreCatalog,
  toRenderablePigAttributes,
  SIZE_DISPLAY_LABELS,
  CATALOG_CONSTANTS,
};
