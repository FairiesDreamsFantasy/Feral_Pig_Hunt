/**
 * Feral Pigs Subsystem Index & Procedural Canvas Renderer
 */
import {
  FeralPigAttributes,
  FeralPigColor,
  FeralPigPattern,
  FeralPigSize,
} from '../../General/index.tsx';
import { evaluatePigBiomechanics } from '../../System/Visuals/Animations/index.tsx';
import { PigColorPaletteMap } from './General/index.tsx';

export * from './General/index.tsx';

function renderPigCoatPattern(
  ctx: CanvasRenderingContext2D,
  pig: FeralPigAttributes,
  palette: { base: string; dark: string; light: string; border: string; accent: string }
): void {
  const accentColor = pig.spotColor || palette.accent;
  const pattern = pig.pattern || (pig.isSpotted ? FeralPigPattern.SPOTTED : FeralPigPattern.SOLID);

  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, 18, 14, 0, 0, Math.PI * 2);
  ctx.clip();

  // Subtle dorsal shading for volumetric body depth
  ctx.fillStyle = palette.dark;
  ctx.globalAlpha = 0.28;
  ctx.beginPath();
  ctx.ellipse(0, -10, 18, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1.0;

  switch (pattern) {
    case FeralPigPattern.SPOTTED: {
      ctx.fillStyle = accentColor;
      ctx.beginPath();
      ctx.arc(-9, 3, 2.8, 0, Math.PI * 2);
      ctx.arc(8, -4, 3.2, 0, Math.PI * 2);
      ctx.arc(4, 6, 2.3, 0, Math.PI * 2);
      ctx.arc(-4, -8, 2.1, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case FeralPigPattern.BELTED: {
      ctx.fillStyle = accentColor;
      ctx.fillRect(-19, -4, 38, 6.5);
      break;
    }
    case FeralPigPattern.STRIPED: {
      ctx.fillStyle = palette.dark;
      ctx.fillRect(-13, -13, 3.2, 26);
      ctx.fillRect(9.8, -13, 3.2, 26);
      ctx.fillStyle = accentColor;
      ctx.fillRect(-6, -14, 2.2, 28);
      ctx.fillRect(3.8, -14, 2.2, 28);
      break;
    }
    case FeralPigPattern.DAPPLED: {
      ctx.fillStyle = accentColor;
      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      ctx.ellipse(-8, -5, 4.5, 2.8, -0.4, 0, Math.PI * 2);
      ctx.ellipse(8, 3, 4.8, 3.0, 0.35, 0, Math.PI * 2);
      ctx.ellipse(-2, 7, 3.6, 2.2, 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1.0;
      break;
    }
    case FeralPigPattern.TUXEDO: {
      ctx.fillStyle = palette.dark;
      ctx.beginPath();
      ctx.ellipse(0, -5, 19, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = accentColor;
      ctx.beginPath();
      ctx.ellipse(0, 7.5, 11, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case FeralPigPattern.BRINDLE: {
      ctx.strokeStyle = palette.dark;
      ctx.lineWidth = 2.0;
      for (let bx = -14; bx <= 12; bx += 6) {
        ctx.beginPath();
        ctx.moveTo(bx, -12);
        ctx.lineTo(bx + 4, 12);
        ctx.stroke();
      }
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 1.0;
      for (let bx = -11; bx <= 13; bx += 8) {
        ctx.beginPath();
        ctx.moveTo(bx, -10);
        ctx.lineTo(bx + 3, 10);
        ctx.stroke();
      }
      break;
    }
    case FeralPigPattern.MOTTLED: {
      ctx.fillStyle = palette.dark;
      ctx.beginPath();
      ctx.ellipse(-10, -2, 5, 6, 0.2, 0, Math.PI * 2);
      ctx.ellipse(9, -6, 4.5, 4, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = accentColor;
      ctx.beginPath();
      ctx.ellipse(6, 5, 5.2, 3.8, 0.25, 0, Math.PI * 2);
      ctx.ellipse(-6, 7, 3.8, 2.6, -0.15, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case FeralPigPattern.SOLID:
    default:
      break;
  }

  ctx.restore();
}

export function renderFeralPig(ctx: CanvasRenderingContext2D, pig: FeralPigAttributes): void {
  ctx.save();
  ctx.translate(pig.position.x, pig.position.y);

  if (pig.isDiving) {
    ctx.rotate(pig.diveAngle);
  }

  const palette = PigColorPaletteMap[pig.color] || PigColorPaletteMap[FeralPigColor.PINK];
  let scale = 1.0;
  if (pig.size === FeralPigSize.SMALL) scale = 0.8;
  if (pig.size === FeralPigSize.LARGE) scale = 1.35;
  if (pig.size === FeralPigSize.GIANT) scale = 1.8;

  ctx.scale(scale, scale);

  const hpRatio = pig.maxHp > 0 ? pig.hp / pig.maxHp : 1.0;
  const bio = evaluatePigBiomechanics(pig.t || 0, pig.isDiving, pig.gazeOffset ?? 0, hpRatio);
  const borderWidth = pig.color === FeralPigColor.BLACK || pig.color === FeralPigColor.OBSIDIAN ? 2.4 : 1.5;

  // 1. Realistic Moving Tail (curly whipping wild hog tail anchored at rear crest)
  ctx.save();
  ctx.translate(0, -13);
  ctx.rotate(bio.tailAngleRad);
  const curlAmp = 3.2 * bio.tailCurlAmplitude;
  ctx.strokeStyle = palette.dark;
  ctx.lineWidth = 2.1;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-curlAmp, -4.5, curlAmp * 1.15, -7.5, -curlAmp * 0.4, -10.5);
  ctx.stroke();
  // Tail hair tuft
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-curlAmp * 0.4, -10.5);
  ctx.lineTo(-curlAmp * 0.4 - 2.2, -13.2);
  ctx.moveTo(-curlAmp * 0.4, -10.5);
  ctx.lineTo(-curlAmp * 0.4 + 2.0, -13.0);
  ctx.stroke();
  ctx.restore();

  // 2. Realistic Feral Pig Dorsal & Cheek Bristles (stiff razorback guard hairs)
  ctx.save();
  ctx.strokeStyle = palette.dark;
  ctx.lineWidth = 1.25;
  ctx.lineCap = 'round';
  const dorsalAngles = [-0.65, -0.35, -0.1, 0.1, 0.35, 0.65];
  for (let i = 0; i < dorsalAngles.length; i++) {
    const a = dorsalAngles[i];
    const flare = (a < 0 ? -1 : 1) * bio.bristleFlareAngle * 0.6;
    const bx = Math.sin(a) * 14;
    const by = -Math.cos(a) * 12;
    const len = 3.8 + (i === 2 || i === 3 ? 1.8 : 0.4);
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + Math.sin(a + flare) * len, by - Math.cos(a + flare) * len);
    ctx.stroke();
  }
  // Lateral jowl bristles
  ctx.lineWidth = 1.05;
  for (const side of [-1, 1]) {
    for (let j = 0; j < 2; j++) {
      const yBase = 1 + j * 3.5;
      const angle = side * (1.25 + bio.bristleFlareAngle * 0.4);
      ctx.beginPath();
      ctx.moveTo(side * 17, yBase);
      ctx.lineTo(side * 17 + Math.sin(angle) * 4.2, yBase + Math.cos(angle) * 2.2);
      ctx.stroke();
    }
  }
  ctx.restore();

  // 3. Main Pig Torso + Coat Pattern Overlay
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = borderWidth;
  ctx.fillStyle = palette.base;
  ctx.beginPath();
  ctx.ellipse(0, 0, 18, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  renderPigCoatPattern(ctx, pig, palette);

  ctx.strokeStyle = palette.border;
  ctx.lineWidth = borderWidth;
  ctx.beginPath();
  ctx.ellipse(0, 0, 18, 14, 0, 0, Math.PI * 2);
  ctx.stroke();

  // 4. Ears with inner cartilage & hair tips
  for (const side of [-1, 1]) {
    ctx.fillStyle = palette.dark;
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(side * 12, -9.5);
    ctx.lineTo(side * 6.5, -20.5);
    ctx.lineTo(side * 2, -10.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = palette.light;
    ctx.beginPath();
    ctx.moveTo(side * 9.8, -11);
    ctx.lineTo(side * 6.6, -17.2);
    ctx.lineTo(side * 4.0, -11.4);
    ctx.closePath();
    ctx.fill();
  }

  // 5. Realistic Moving Eyes (fierce glowing eyes + orbital brow + tracking pupil/iris + blink)
  const eyePositions = [-7.2, 7.2];
  const irisColor = pig.isDiving ? '#ff0033' : '#ffff00';
  for (const ex of eyePositions) {
    const ey = -4.2;
    const eyeRx = 3.1;
    const eyeRy = 2.6 * bio.eyelidOpenRatio;

    // Fur brow ridge
    ctx.strokeStyle = palette.dark;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(ex - 3.2, ey - 3.1);
    ctx.lineTo(ex + 3.2, ey - 2.6);
    ctx.stroke();

    // Eye socket & glowing fierce iris
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(ex, ey, eyeRx, Math.max(0.4, eyeRy), 0, 0, Math.PI * 2);
    ctx.fillStyle = '#140808';
    ctx.fill();
    ctx.clip();

    // Fierce glowing iris ring shifting with saccades
    ctx.fillStyle = irisColor;
    ctx.beginPath();
    ctx.ellipse(
      ex + bio.eyeSaccadeX * 0.65,
      ey + bio.eyeSaccadeY * 0.55,
      2.2,
      2.0 * bio.eyelidOpenRatio,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Moving dark pupil tracking the Hunter
    ctx.fillStyle = '#090204';
    ctx.beginPath();
    ctx.arc(ex + bio.eyeSaccadeX, ey + bio.eyeSaccadeY, 1.05, 0, Math.PI * 2);
    ctx.fill();

    // Crisp ocular specular glint
    if (bio.eyelidOpenRatio > 0.45) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex + bio.eyeSaccadeX - 0.55, ey + bio.eyeSaccadeY - 0.55, 0.48, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Eyelid outline
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.ellipse(ex, ey, eyeRx, Math.max(0.4, eyeRy), 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // 6. True Articulated Feral Pig Snout (snout bridge + beveled nasal disc + pulsing nostrils)
  const snoutCenterY = pig.snoutLength / 2 + bio.snoutOffsetY;
  const discRx = 7.8 * bio.snoutFlareScale;
  const discRy = 5.4 * bio.snoutFlareScale;

  // Snout bridge connecting brow to nasal disc
  ctx.fillStyle = palette.base;
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-6.2, -1.0);
  ctx.quadraticCurveTo(-8.0, snoutCenterY - 2.5, -discRx * 0.92, snoutCenterY);
  ctx.lineTo(discRx * 0.92, snoutCenterY);
  ctx.quadraticCurveTo(8.0, snoutCenterY - 2.5, 6.2, -1.0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Snout nasal disc (beveled fleshy snout plate)
  ctx.fillStyle = palette.light;
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 1.35;
  ctx.beginPath();
  ctx.ellipse(0, snoutCenterY, discRx, discRy, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Nasal cartilage rim highlight + central philtrum groove
  ctx.strokeStyle = '#ffffff';
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.ellipse(0, snoutCenterY - 1.1, discRx * 0.68, discRy * 0.45, 0, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();
  ctx.globalAlpha = 1.0;

  ctx.strokeStyle = palette.dark;
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.moveTo(0, snoutCenterY - discRy * 0.45);
  ctx.lineTo(0, snoutCenterY + discRy * 0.65);
  ctx.stroke();

  // Pulsing Dual Nostrils
  for (const side of [-1, 1]) {
    const nx = side * 3.1 * bio.snoutFlareScale;
    const ny = snoutCenterY - 0.15;
    ctx.fillStyle = palette.dark;
    ctx.beginPath();
    ctx.ellipse(nx, ny, bio.nostrilPulseRadius * 1.15, bio.nostrilPulseRadius * 0.9, side * 0.25, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#070709';
    ctx.beginPath();
    ctx.ellipse(nx, ny + 0.1, bio.nostrilPulseRadius * 0.78, bio.nostrilPulseRadius * 0.62, side * 0.25, 0, Math.PI * 2);
    ctx.fill();
  }

  // 7. Curved Scientific Ivory Tusks (2" to 16" proportional curves)
  const tuskBaseY = snoutCenterY + 0.5;
  ctx.fillStyle = '#fffdf5';
  ctx.strokeStyle = '#c8bfa8';
  ctx.lineWidth = 1.05;

  // Left Tusk
  ctx.beginPath();
  ctx.moveTo(-8.5, tuskBaseY);
  ctx.quadraticCurveTo(-15.5, tuskBaseY - pig.tuskHeight * 0.88, -10.8, tuskBaseY - (pig.tuskHeight + 2.5));
  ctx.quadraticCurveTo(-9.0, tuskBaseY - pig.tuskHeight * 0.45, -6.5, tuskBaseY + 2.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Right Tusk
  ctx.beginPath();
  ctx.moveTo(8.5, tuskBaseY);
  ctx.quadraticCurveTo(15.5, tuskBaseY - pig.tuskHeight * 0.88, 10.8, tuskBaseY - (pig.tuskHeight + 2.5));
  ctx.quadraticCurveTo(9.0, tuskBaseY - pig.tuskHeight * 0.45, 6.5, tuskBaseY + 2.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 8. Multi-HP Health Bar for Armored & Giant Hogs
  if (pig.maxHp > 1 && pig.hp < pig.maxHp) {
    const barWidth = 26;
    const ratio = Math.max(0, Math.min(1, pig.hp / pig.maxHp));
    ctx.fillStyle = '#220000';
    ctx.fillRect(-barWidth / 2 - 1, -24, barWidth + 2, 4.5);
    ctx.fillStyle = '#ff2222';
    ctx.fillRect(-barWidth / 2, -23, barWidth, 2.5);
    ctx.fillStyle = '#39ff14';
    ctx.fillRect(-barWidth / 2, -23, barWidth * ratio, 2.5);
  }

  ctx.restore();
}

export default {
  renderFeralPig,
};
