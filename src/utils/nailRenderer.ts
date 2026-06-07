/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { NailShape, NailLength, SceneLight, NailStyle, HandNailsCoordinates } from '../types';

export interface RenderOptions {
  shape: NailShape;
  length: NailLength;
  scene: SceneLight;
  brightness: number; // 0.5 to 1.5
  opacity: number;    // 0 to 1
  moreWhitening: boolean;
  moreDaily: boolean;
}

/**
 * Procedural Nail Path Generator
 * Draws a customized nail geometry centered around origin (0,0) inside canvas space.
 * Width/height bounds are roughly [-w/2, -h/2] to [w/2, h/2].
 */
export function createNailPath(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  shape: NailShape,
  lengthMultiplier: number
) {
  const nailH = h * lengthMultiplier;
  const hHalf = nailH / 2;
  const wHalf = w / 2;

  // Base Cuticle Curve (bottom part, constant round shape)
  const baseLeftX = -wHalf;
  const baseLeftY = hHalf * 0.2;
  const baseRightX = wHalf;
  const baseRightY = hHalf * 0.2;
  const baseBottomX = 0;
  const baseBottomY = hHalf;

  ctx.beginPath();
  // Start at left base
  ctx.moveTo(baseLeftX, baseLeftY);

  // Cuticle bottom curve
  ctx.bezierCurveTo(
    baseLeftX, hHalf * 0.7,
    baseBottomX - wHalf * 0.4, baseBottomY,
    baseBottomX, baseBottomY
  );
  ctx.bezierCurveTo(
    baseBottomX + wHalf * 0.4, baseBottomY,
    baseRightX, hHalf * 0.7,
    baseRightX, baseRightY
  );

  // Right Side and Tip pathing based on shape
  const tipY = -hHalf;

  switch (shape) {
    case 'square':
      // Straight sides, flat top with subtle corners
      ctx.lineTo(wHalf, tipY + hHalf * 0.05);
      // Top curve
      ctx.quadraticCurveTo(wHalf, tipY, wHalf * 0.9, tipY);
      ctx.lineTo(-wHalf * 0.9, tipY);
      ctx.quadraticCurveTo(-wHalf, tipY, -wHalf, tipY + hHalf * 0.05);
      break;

    case 'almond':
      // Gracefully tapered sides to a elegant narrow rounded tip
      ctx.quadraticCurveTo(wHalf, hHalf * -0.2, wHalf * 0.4, tipY * 0.85);
      ctx.bezierCurveTo(wHalf * 0.25, tipY * 0.98, wHalf * 0.1, tipY, 0, tipY);
      ctx.bezierCurveTo(-wHalf * 0.1, tipY, -wHalf * 0.25, tipY * 0.98, -wHalf * 0.4, tipY * 0.85);
      ctx.quadraticCurveTo(-wHalf, hHalf * -0.2, -wHalf, baseLeftY);
      break;

    case 'coffin':
      // Tapered heavily like boxy square, flat top
      ctx.quadraticCurveTo(wHalf * 0.9, hHalf * -0.1, wHalf * 0.45, tipY);
      ctx.lineTo(-wHalf * 0.45, tipY);
      ctx.quadraticCurveTo(-wHalf * 0.9, hHalf * -0.1, -wHalf, baseLeftY);
      break;

    case 'stiletto':
      // Drastic sharp dagger tip
      ctx.quadraticCurveTo(wHalf, hHalf * -0.1, wHalf * 0.2, tipY);
      ctx.bezierCurveTo(wHalf * 0.05, tipY * 1.05, 0, tipY * 1.08, 0, tipY * 1.08); // sharp point
      ctx.bezierCurveTo(0, tipY * 1.08, -wHalf * 0.05, tipY * 1.05, -wHalf * 0.2, tipY);
      ctx.quadraticCurveTo(-wHalf, hHalf * -0.1, -wHalf, baseLeftY);
      break;

    case 'round':
    default:
      // Classics soft rounded oval top
      ctx.lineTo(wHalf, tipY * 0.4);
      ctx.bezierCurveTo(wHalf, tipY * 0.85, wHalf * 0.65, tipY, 0, tipY);
      ctx.bezierCurveTo(-wHalf * 0.65, tipY, -wHalf, tipY * 0.85, -wHalf, tipY * 0.4);
      break;
  }

  ctx.closePath();
}

function hexToRgba(hex: string, alpha: number): string {
  let c = hex.replace('#', '');
  if (c.length === 3) {
    c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
  }
  const r = parseInt(c.substring(0, 2), 16) || 250;
  const g = parseInt(c.substring(2, 4), 16) || 240;
  const b = parseInt(c.substring(4, 6), 16) || 235;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function adjustColorBrightness(hex: string, multiplier: number): string {
  let c = hex.replace('#', '');
  if (c.length === 3) {
    c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
  }
  const r = Math.min(255, Math.max(0, Math.floor(parseInt(c.substring(0, 2), 16) * multiplier))) || 250;
  const g = Math.min(255, Math.max(0, Math.floor(parseInt(c.substring(2, 4), 16) * multiplier))) || 240;
  const b = Math.min(255, Math.max(0, Math.floor(parseInt(c.substring(4, 6), 16) * multiplier))) || 235;
  return `rgb(${r}, ${g}, ${b})`;
}

function drawReferenceTexture(
  ctx: CanvasRenderingContext2D,
  styleImage: HTMLImageElement,
  nailWidth: number,
  nailHeight: number,
  cx: number,
  cy: number,
  angle: number,
  colors: string[],
  textureIndex = 0,
  useKnownStylePatch = true,
  customPatches?: Array<{ x: number; y: number; w: number; h: number }>
) {
  const wHalf = nailWidth / 2;
  const hHalf = nailHeight / 2;
  const imgW = styleImage.naturalWidth || styleImage.width;
  const imgH = styleImage.naturalHeight || styleImage.height;
  if (!imgW || !imgH) return;

  const stylePatches = customPatches?.length ? customPatches : [
    { x: 0.32, y: 0.75, w: 0.12, h: 0.16 },
    { x: 0.40, y: 0.39, w: 0.12, h: 0.16 },
    { x: 0.49, y: 0.49, w: 0.12, h: 0.16 },
    { x: 0.60, y: 0.50, w: 0.12, h: 0.16 },
    { x: 0.72, y: 0.42, w: 0.12, h: 0.16 }
  ];
  const textureSeed = Math.abs(Math.sin(cx * 0.021 + cy * 0.037 + angle * 0.11 + textureIndex));
  const patch = stylePatches[textureIndex % stylePatches.length];
  const stripWidth = imgW * (useKnownStylePatch ? patch.w : 0.28);
  const stripHeight = imgH * (useKnownStylePatch ? patch.h : 0.78);
  const sx = useKnownStylePatch
    ? Math.min(imgW - stripWidth, Math.max(0, imgW * patch.x - stripWidth / 2))
    : Math.min(imgW - stripWidth, Math.max(0, imgW * (0.08 + textureSeed * 0.62)));
  const sy = useKnownStylePatch
    ? Math.min(imgH - stripHeight, Math.max(0, imgH * patch.y - stripHeight / 2))
    : Math.min(imgH - stripHeight, Math.max(0, imgH * 0.1));

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  ctx.globalAlpha = 0.96;
  ctx.drawImage(styleImage, sx, sy, stripWidth, stripHeight, -wHalf, -hHalf, nailWidth, nailHeight);

  ctx.globalAlpha = 0.26;
  ctx.globalCompositeOperation = 'screen';
  const softLift = ctx.createLinearGradient(0, hHalf, 0, -hHalf);
  softLift.addColorStop(0, 'rgba(255,255,255,0.04)');
  softLift.addColorStop(0.55, 'rgba(255,255,255,0.18)');
  softLift.addColorStop(1, 'rgba(255,255,255,0.34)');
  ctx.fillStyle = softLift;
  ctx.fillRect(-wHalf, -hHalf, nailWidth, nailHeight);

  ctx.restore();
}

/**
 * Draws a single styled nail onto the canvas
 */
export function drawNail(
  ctx: CanvasRenderingContext2D,
  cx: number,            // center X
  cy: number,            // center Y
  w: number,             // base width
  h: number,             // base height
  angle: number,         // orientation angle map
  style: NailStyle,      // trend selected style
  opts: RenderOptions,   // user config
  styleImage?: HTMLImageElement, // optional pre-loaded custom style image
  textureIndex = 0
) {
  ctx.save();

  // Setup options modifiers
  let lenMult = 1.35;
  if (typeof opts.length === 'number') {
    lenMult = opts.length;
  } else {
    if (opts.length === 'short') lenMult = 1.0;
    if (opts.length === 'medium') lenMult = 1.35;
    if (opts.length === 'long') lenMult = 1.7;
  }

  // Reduce parameters if moreDaily is checked
  if (opts.moreDaily) {
    lenMult = Math.max(1.0, lenMult * 0.85);
  }

  // Position, tilt and scale
  ctx.translate(cx, cy);
  ctx.rotate((angle * Math.PI) / 180);

  // Setup Base shadow layer under the cuticle to blend edge biologically
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 2;
  ctx.globalAlpha = opts.opacity * 0.6;
  ctx.fillStyle = 'rgba(0,0,0,0.01)'; // invisible, but triggers shadow
  createNailPath(ctx, w, h, opts.shape, lenMult);
  ctx.fill();
  ctx.restore();

  // Highlight cuticle glow glow to prevent artificial look
  const cuticleNailH = h * lenMult;

  // Clip all styling contents within the custom nail shape boundaries
  ctx.save();
  createNailPath(ctx, w, h, opts.shape, lenMult);
  ctx.clip();

  // Set global opacity for the tryon nail
  ctx.globalAlpha = opts.opacity;

  // DRAW STYLE TEXTURES
  const nailWidth = w;
  const nailHeight = cuticleNailH;
  const hHalf = nailHeight / 2;
  const wHalf = nailWidth / 2;

  if (styleImage) {
    const colors = style.colors && style.colors.length > 0 ? style.colors : ['#f4b7bd', '#ffffff'];
    drawReferenceTexture(ctx, styleImage, nailWidth, nailHeight, cx, cy, angle, colors, textureIndex, !(style.id === 'custom-ref-style' || style.isCustomUploaded), style.texturePatches);
  } else if (style.id === 'custom-ref-style' || style.isCustomUploaded) {
    // Advanced perspective-correct procedural style synthesis based on Gemini analytical results
    const params = style.customParams || {
      patternType: 'gradient',
      primaryColor: '#ffccd5',
      secondaryColor: '#ffffff',
      shimmerLevel: 0.6,
      transparency: 'jelly',
      decalsDescription: '星光点缀'
    };

    const isJelly = params.transparency === 'jelly';
    const primary = params.primaryColor || '#ffccd5';
    const secondary = params.secondaryColor || '#ffffff';

    // 1. Draw base coat (respecting jelly/opaque opacity)
    const baseGrad = ctx.createLinearGradient(0, hHalf, 0, -hHalf);
    if (isJelly) {
      baseGrad.addColorStop(0, hexToRgba(primary, 0.95));
      baseGrad.addColorStop(0.5, hexToRgba(primary, 0.88));
      baseGrad.addColorStop(1, hexToRgba(primary, 0.78));
    } else {
      baseGrad.addColorStop(0, primary);
      baseGrad.addColorStop(1, adjustColorBrightness(primary, 1.12));
    }
    ctx.fillStyle = baseGrad;
    ctx.fillRect(-wHalf, -hHalf, nailWidth, nailHeight);

    // 2. Draw style-specific patterns matching user reference style
    switch (params.patternType) {
      case 'solid':
        break;

      case 'gradient': {
        // Blush gradient in center + upper tip transition
        const blushRad = ctx.createRadialGradient(0, hHalf * 0.15, 2, 0, hHalf * 0.15, wHalf * 0.95);
        blushRad.addColorStop(0, hexToRgba(secondary, 0.95));
        blushRad.addColorStop(0.5, hexToRgba(secondary, 0.45));
        blushRad.addColorStop(1, hexToRgba(secondary, 0));
        ctx.fillStyle = blushRad;
        ctx.fillRect(-wHalf, -hHalf, nailWidth, nailHeight);

        // Tip ombre transition
        const ombreGrad = ctx.createLinearGradient(0, hHalf, 0, -hHalf);
        ombreGrad.addColorStop(0, hexToRgba(secondary, 0.1));
        ombreGrad.addColorStop(0.7, hexToRgba(secondary, 0.55));
        ombreGrad.addColorStop(1, hexToRgba(secondary, 0.9));
        ctx.fillStyle = ombreGrad;
        ctx.fillRect(-wHalf, -hHalf, nailWidth, nailHeight);
        break;
      }

      case 'french': {
        // Precise bezier curved French Tip outlining edge bounds
        ctx.save();
        ctx.strokeStyle = secondary;
        ctx.lineWidth = Math.max(2.2, nailHeight * 0.09);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-wHalf * 1.1, -hHalf * 0.6);
        ctx.bezierCurveTo(
          -wHalf * 0.8, -hHalf * 0.88,
          0, -hHalf * 1.02,
          0, -hHalf * 1.05
        );
        ctx.bezierCurveTo(
          0, -hHalf * 1.02,
          wHalf * 0.8, -hHalf * 0.88,
          wHalf * 1.1, -hHalf * 0.6
        );
        ctx.stroke();
        ctx.restore();
        break;
      }

      case 'cateye': {
        // Shimmer-composited holographic cat-eye swipe band
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const magnetGrad = ctx.createLinearGradient(-wHalf * 1.3, hHalf * 1.1, wHalf * 1.3, -hHalf * 1.1);
        magnetGrad.addColorStop(0, 'rgba(255,255,255,0)');
        magnetGrad.addColorStop(0.4, hexToRgba(secondary, 0.35));
        magnetGrad.addColorStop(0.5, 'rgba(255,255,255,0.92)'); // main glowing beam
        magnetGrad.addColorStop(0.6, hexToRgba(primary, 0.4));
        magnetGrad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = magnetGrad;
        ctx.fillRect(-wHalf, -hHalf, nailWidth, nailHeight);
        ctx.restore();
        break;
      }

      case 'marble': {
        // Exquisite marble clouding and detailed veins
        ctx.save();
        const waveColors = [hexToRgba(secondary, 0.35), hexToRgba(primary, 0.25)];
        for (let i = 0; i < 3; i++) {
          const mx = (Math.random() - 0.5) * wHalf;
          const my = (Math.random() - 0.5) * hHalf;
          const mRadX = wHalf * (Math.random() * 0.4 + 0.3);
          const mRadY = hHalf * (Math.random() * 0.4 + 0.3);
          ctx.fillStyle = waveColors[i % 2];
          ctx.beginPath();
          ctx.ellipse(mx, my, mRadX, mRadY, Math.random() * Math.PI, 0, Math.PI * 2);
          ctx.fill();
        }

        // Precise diagonal marble hairline veins
        ctx.strokeStyle = hexToRgba(secondary, 0.72);
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.moveTo(-wHalf * 0.9, hHalf * 0.4);
        ctx.bezierCurveTo(
          -wHalf * 0.3, hHalf * 0.1,
          -wHalf * 0.1, -hHalf * 0.15,
          wHalf * 0.4, -hHalf * 0.6
        );
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(-wHalf * 0.2, hHalf * 0.8);
        ctx.bezierCurveTo(
          wHalf * 0.1, hHalf * 0.4,
          wHalf * 0.25, -hHalf * 0.1,
          wHalf * 0.8, -hHalf * 0.3
        );
        ctx.stroke();
        ctx.restore();
        break;
      }

      case 'embellished': {
        // Draw elegant mini flakes and central glint sparkle matching perspective coordinates
        ctx.save();
        ctx.fillStyle = hexToRgba(secondary, 0.85);
        for (let i = 0; i < 5; i++) {
          const fx = (Math.random() - 0.5) * (nailWidth * 0.75);
          const fy = (Math.random() - 0.5) * (nailHeight * 0.75);
          const size = Math.random() * 2 + 1;
          ctx.fillRect(fx, fy, size, size);
        }
        
        ctx.fillStyle = 'rgba(255,255,255,0.96)';
        ctx.beginPath();
        ctx.arc(0, -hHalf * 0.25, 2.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(255,255,255,0.85)';
        ctx.lineWidth = 0.65;
        ctx.beginPath();
        ctx.moveTo(0, -hHalf * 0.25 - 6);
        ctx.lineTo(0, -hHalf * 0.25 + 6);
        ctx.moveTo(-6, -hHalf * 0.25);
        ctx.lineTo(6, -hHalf * 0.25);
        ctx.stroke();
        ctx.restore();
        break;
      }
    }

    // 3. Shimmer integration
    if (params.shimmerLevel > 0.05) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < Math.floor(params.shimmerLevel * 14); i++) {
        const px = (Math.random() - 0.5) * nailWidth * 0.85;
        const py = (Math.random() - 0.5) * nailHeight * 0.85;
        const isMajorStar = i === 1;

        ctx.fillStyle = `rgba(255, 255, 255, ${Math.random() * 0.45 + 0.3})`;
        ctx.beginPath();
        ctx.arc(px, py, isMajorStar ? 1.4 : 0.7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else {
    switch (style.id) {
    case 'aurora-cateye': {
      // 1. Aurora deep background gradient
      const bgGrad = ctx.createLinearGradient(-wHalf, hHalf, wHalf, -hHalf);
      bgGrad.addColorStop(0, '#4f46e5'); // Indigo blue
      bgGrad.addColorStop(0.5, '#7c3aed'); // Purple
      bgGrad.addColorStop(1, '#ff007f'); // Bright magenta
      ctx.fillStyle = bgGrad;
      ctx.fillRect(-wHalf, -hHalf, nailWidth, nailHeight);

      // 2. Sweeping Holographic Magnet Line
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const diagonalGrad = ctx.createLinearGradient(-wHalf * 1.5, hHalf * 1.2, wHalf * 1.5, -hHalf * 1.2);
      diagonalGrad.addColorStop(0, 'rgba(255,255,255,0.0)');
      diagonalGrad.addColorStop(0.4, 'rgba(120,250,255,0.3)');
      diagonalGrad.addColorStop(0.5, 'rgba(255,255,255,0.85)'); // high shimmer
      diagonalGrad.addColorStop(0.6, 'rgba(255,160,255,0.35)');
      diagonalGrad.addColorStop(1, 'rgba(255,255,255,0.0)');
      ctx.fillStyle = diagonalGrad;
      ctx.fillRect(-wHalf, -hHalf, nailWidth, nailHeight);
      ctx.restore();

      // 3. Shimmer particle spray
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      for (let i = 0; i < 5; i++) {
        const px = (Math.random() - 0.5) * wHalf;
        const py = (Math.random() - 0.5) * hHalf;
        ctx.beginPath();
        ctx.arc(px, py, Math.random() * 1.5 + 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      break;
    }

    case 'peach-blush': {
      // 1. Transparent clean jelly neutral base
      const baseGrad = ctx.createLinearGradient(0, hHalf, 0, -hHalf);
      baseGrad.addColorStop(0, 'rgba(254, 219, 219, 0.95)');
      baseGrad.addColorStop(0.4, 'rgba(253, 235, 235, 0.9)');
      baseGrad.addColorStop(1, 'rgba(255, 255, 255, 0.85)');
      ctx.fillStyle = baseGrad;
      ctx.fillRect(-wHalf, -hHalf, nailWidth, nailHeight);

      // 2. Core Blush blush spot, highly feathered
      const blushRad = ctx.createRadialGradient(0, hHalf * 0.1, 1, 0, hHalf * 0.1, wHalf * 0.85);
      blushRad.addColorStop(0, 'rgba(244, 63, 94, 0.95)'); // rosy watermelon blush
      blushRad.addColorStop(0.4, 'rgba(251, 113, 133, 0.45)');
      blushRad.addColorStop(1, 'rgba(251, 113, 133, 0)');
      ctx.fillStyle = blushRad;
      ctx.fillRect(-wHalf, -hHalf, nailWidth, nailHeight);

      // 3. Additional high glossy syrup layer
      ctx.fillStyle = 'rgba(255,255,255,0.1)';
      ctx.fillRect(-wHalf, -hHalf, nailWidth, nailHeight);
      break;
    }

    case 'gold-french': {
      // 1. Soft sheer milky pinkish nude nail bed
      const nudeGrad = ctx.createLinearGradient(0, hHalf, 0, -hHalf);
      nudeGrad.addColorStop(0, 'rgba(245, 222, 210, 0.95)');
      nudeGrad.addColorStop(0.7, 'rgba(248, 230, 220, 0.9)');
      nudeGrad.addColorStop(1, 'rgba(250, 240, 235, 0.7)');
      ctx.fillStyle = nudeGrad;
      ctx.fillRect(-wHalf, -hHalf, nailWidth, nailHeight);

      // 2. Micro gilded hand painted crescent on tip
      ctx.save();
      const goldGrad = ctx.createLinearGradient(-wHalf, -hHalf, wHalf, -hHalf);
      goldGrad.addColorStop(0, '#a17c30');
      goldGrad.addColorStop(0.2, '#f6e7b4');
      goldGrad.addColorStop(0.5, '#cfad51');
      goldGrad.addColorStop(0.8, '#fcf5d5');
      goldGrad.addColorStop(1, '#9f782c');

      ctx.strokeStyle = goldGrad;
      ctx.lineWidth = Math.max(1.8, nailHeight * 0.08);
      ctx.lineCap = 'round';

      // Draw matching curve near the tip boundary
      ctx.beginPath();
      ctx.moveTo(-wHalf * 1.1, -hHalf * 0.6);
      ctx.bezierCurveTo(
        -wHalf * 0.8, -hHalf * 0.85,
        0, -hHalf * 1.0,
        0, -hHalf * 1.04
      );
      ctx.bezierCurveTo(
        0, -hHalf * 1.0,
        wHalf * 0.8, -hHalf * 0.85,
        wHalf * 1.1, -hHalf * 0.6
      );
      ctx.stroke();
      ctx.restore();
      break;
    }

    case 'milky-shell': {
      // 1. Warm milky ivory syrup background
      const ivoryGrad = ctx.createLinearGradient(0, hHalf, 0, -hHalf);
      ivoryGrad.addColorStop(0, 'rgba(224, 214, 201, 1)');
      ivoryGrad.addColorStop(0.5, 'rgba(235, 228, 219, 0.95)');
      ivoryGrad.addColorStop(1, 'rgba(245, 242, 238, 0.9)');
      ctx.fillStyle = ivoryGrad;
      ctx.fillRect(-wHalf, -hHalf, nailWidth, nailHeight);

      // 2. Draw 4-5 scattered abalone shell shard polygons
      ctx.save();
      const shellColors = [
        'rgba(255, 230, 235, 0.75)',
        'rgba(230, 245, 255, 0.75)',
        'rgba(255, 255, 220, 0.8)',
        'rgba(220, 255, 230, 0.7)'
      ];
      for (let i = 0; i < 4; i++) {
        const ox = (i - 1.5) * (wHalf * 0.45);
        const oy = (i % 2 === 0 ? -1 : 1) * hHalf * 0.25;
        const rad = Math.min(wHalf * 0.25, 4);

        // Rainbow shell shard gradient
        const shardGrad = ctx.createLinearGradient(ox - rad, oy - rad, ox + rad, oy + rad);
        shardGrad.addColorStop(0, shellColors[i % 4]);
        shardGrad.addColorStop(0.5, 'rgba(255,255,255,0.9)');
        shardGrad.addColorStop(1, shellColors[(i + 1) % 4]);

        ctx.fillStyle = shardGrad;
        ctx.beginPath();
        // Draw organic polygon
        ctx.moveTo(ox + Math.sin(0) * rad, oy + Math.cos(0) * rad);
        ctx.lineTo(ox + Math.sin(1.2) * rad * 0.8, oy + Math.cos(1.2) * rad * 1.1);
        ctx.lineTo(ox + Math.sin(2.5) * rad * 1.2, oy + Math.cos(2.5) * rad * 0.9);
        ctx.lineTo(ox + Math.sin(4.2) * rad * 0.9, oy + Math.cos(4.2) * rad * 1.2);
        ctx.closePath();
        ctx.fill();

        // Edge subtle gold lining around shell
        ctx.strokeStyle = 'rgba(223, 185, 91, 0.55)';
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }
      ctx.restore();

      // 3. Platinum foil flakes scattered
      ctx.fillStyle = 'rgba(255, 215, 0, 0.7)'; // gold leaf
      for (let i = 0; i < 6; i++) {
        const fx = (Math.random() - 0.5) * (nailWidth * 0.7);
        const fy = (Math.random() - 0.5) * (nailHeight * 0.7);
        ctx.fillRect(fx, fy, Math.random() * 2 + 0.8, Math.random() * 2 + 0.8);
      }
      break;
    }

    case 'cyber-silver': {
      // 1. High contrast deep graphite core
      const coalGrad = ctx.createLinearGradient(0, hHalf, 0, -hHalf);
      coalGrad.addColorStop(0, '#111827');
      coalGrad.addColorStop(0.5, '#1e293b');
      coalGrad.addColorStop(1, '#334155');
      ctx.fillStyle = coalGrad;
      ctx.fillRect(-wHalf, -hHalf, nailWidth, nailHeight);

      // 2. Liquid Mercury Silver waves that flow diagonally
      ctx.save();
      const silverGrad = ctx.createLinearGradient(-wHalf, hHalf, wHalf, -hHalf);
      silverGrad.addColorStop(0, '#8d9299');
      silverGrad.addColorStop(0.2, '#f1f5f9'); // high metallic mirror
      silverGrad.addColorStop(0.5, '#cbd5e1');
      silverGrad.addColorStop(0.7, '#fafafa'); // highlight
      silverGrad.addColorStop(1, '#64748b');

      ctx.fillStyle = silverGrad;
      ctx.strokeStyle = 'rgba(255,255,255,0.7)';
      ctx.lineWidth = 0.5;

      // Draw stylized organic splash 1
      ctx.beginPath();
      ctx.moveTo(-wHalf * 1.1, hHalf * 0.3);
      ctx.bezierCurveTo(
        -wHalf * 0.4, hHalf * 0.5,
        wHalf * 0.1, -hHalf * 0.2,
        wHalf * 0.85, -hHalf * 0.4
      );
      ctx.bezierCurveTo(
        wHalf * 1.1, -hHalf * 0.8,
        wHalf * 0.1, -hHalf * 0.9,
        -wHalf * 0.3, -hHalf * 0.2
      );
      ctx.bezierCurveTo(
        -wHalf * 0.8, hHalf * 0.1,
        -wHalf * 1.2, hHalf * 0.1,
        -wHalf * 1.1, hHalf * 0.3
      );
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Fluid silver bubble or droplet 2
      ctx.beginPath();
      ctx.arc(wHalf * 0.3, hHalf * 0.45, wHalf * 0.32, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      break;
    }

    case 'amber-sunset': {
      // 1. Honey amber base color range
      const amberBase = ctx.createLinearGradient(0, hHalf, 0, -hHalf);
      amberBase.addColorStop(0, '#bc5304'); // Rich deep amber
      amberBase.addColorStop(0.6, '#f59e0b'); // Golden amber
      amberBase.addColorStop(1, '#fef08a'); // Sheer honey amber
      ctx.fillStyle = amberBase;
      ctx.fillRect(-wHalf, -hHalf, nailWidth, nailHeight);

      // 2. Layered burnt caramel mineral clouding blobs (deep-contrast amber look)
      ctx.save();
      const blobColors = [
        'rgba(90, 31, 3, 0.8)', // Burnt espresso
        'rgba(124, 45, 18, 0.75)', // Deep caramel
        'rgba(154, 52, 18, 0.5)'
      ];

      for (let i = 0; i < 5; i++) {
        const bx = (i % 3 === 0 ? -1 : 1) * (wHalf * 0.38) * (Math.random() * 0.6 + 0.4);
        const by = (i - 2) * (hHalf * 0.38);
        const bRadX = Math.min(wHalf * 0.72, 8) * (Math.random() * 0.3 + 0.7);
        const bRadY = Math.min(hHalf * 0.38, 9) * (Math.random() * 0.3 + 0.7);

        // Blurry transparent oval
        ctx.fillStyle = blobColors[i % 3];
        ctx.beginPath();
        ctx.ellipse(bx, by, bRadX, bRadY, (i * 35 * Math.PI) / 180, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 3. Add thin hairline gold leaf dusting inside tortoiseshell
      ctx.fillStyle = 'rgba(245, 158, 11, 0.4)';
      ctx.beginPath();
      ctx.arc(-wHalf * 0.2, -hHalf * 0.3, wHalf * 0.15, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    default: {
      // Base fallbacks - solid clean sheer top coat
      ctx.fillStyle = style.colors[0] || '#ffccd5';
      ctx.fillRect(-wHalf, -hHalf, nailWidth, nailHeight);
      break;
    }
  }
  }

  // 4. OVERLAY 3D CYLINDRICAL SHADING
  // Linear gradient representing cylinder light wrapping around side edges
  const shadGrad = ctx.createLinearGradient(-wHalf, 0, wHalf, 0);
  shadGrad.addColorStop(0, 'rgba(0,0,0,0.3)');     // left border shadow
  shadGrad.addColorStop(0.12, 'rgba(0,0,0,0.08)');
  shadGrad.addColorStop(0.35, 'rgba(255,255,255,0.06)');
  shadGrad.addColorStop(0.5, 'rgba(255,255,255,0.15)'); // highlights center bump
  shadGrad.addColorStop(0.65, 'rgba(255,255,255,0.06)');
  shadGrad.addColorStop(0.88, 'rgba(0,0,0,0.08)');
  shadGrad.addColorStop(1, 'rgba(0,0,0,0.3)');     // right border shadow
  ctx.fillStyle = shadGrad;
  ctx.fillRect(-wHalf, -hHalf, nailWidth, nailHeight);

  // 5. APLLY SPECULAR ENVIRONMENT HIGHLIGHTS
  // Elegant glass-like reflection line on right-hand side following nail dome
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  let reflexColor = 'rgba(255, 255, 255, 0.4)';
  let reflexRadius = wHalf * 0.15;
  let reflexXOffset = wHalf * 0.35;

  if (opts.scene === 'warm') {
    reflexColor = 'rgba(255, 230, 160, 0.48)'; // gold glow
  } else if (opts.scene === 'sunlight') {
    reflexColor = 'rgba(255, 255, 230, 0.75)'; // blazing golden highlight
    reflexRadius = wHalf * 0.12; // sharp reflect
  } else if (opts.scene === 'outdoor') {
    reflexColor = 'rgba(215, 235, 255, 0.45)'; // sky reflect
  }

  const specGrad = ctx.createLinearGradient(0, -hHalf, 0, hHalf);
  specGrad.addColorStop(0, 'rgba(255, 255, 255, 0.05)');
  specGrad.addColorStop(0.15, reflexColor);
  specGrad.addColorStop(0.65, reflexColor);
  specGrad.addColorStop(1, 'rgba(255, 255, 255, 0.05)');

  ctx.fillStyle = specGrad;
  ctx.beginPath();
  // Draw elegant reflection sliver on the right side of nail curvature
  ctx.ellipse(
    reflexXOffset,
    -hHalf * 0.1,
    reflexRadius,
    hHalf * 0.84,
    (-5 * Math.PI) / 180,
    0,
    Math.PI * 2
  );
  ctx.fill();
  ctx.restore();

  // 6. SCENE BIOLOGICAL BLENDING FILTER
  // Add direct color overlays supporting specified scenes
  if (opts.scene === 'warm') {
    ctx.fillStyle = 'rgba(251, 146, 60, 0.06)'; // Warm amber filtering
    ctx.fillRect(-wHalf, -hHalf, nailWidth, nailHeight);
  } else if (opts.scene === 'sunlight') {
    ctx.fillStyle = 'rgba(254, 240, 138, 0.08)'; // Bright sunshine glow
    ctx.fillRect(-wHalf, -hHalf, nailWidth, nailHeight);
  } else if (opts.scene === 'outdoor') {
    ctx.fillStyle = 'rgba(56, 189, 248, 0.03)'; // Soft skies
    ctx.fillRect(-wHalf, -hHalf, nailWidth, nailHeight);
  }

  // 7. USER OPACITY & TONE ADJ (More Whitening "显白" Color Adjustment)
  if (opts.moreWhitening) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)'; // Slight pearlescent whitening
    ctx.fillRect(-wHalf, -hHalf, nailWidth, nailHeight);
    ctx.restore();
  }

  // 8. Apply manual brightness slider multiplier
  if (Math.abs(opts.brightness - 1.0) > 0.02) {
    ctx.save();
    if (opts.brightness > 1) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = `rgba(255, 255, 255, ${(opts.brightness - 1.0) * 0.35})`;
    } else {
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = `rgba(100, 100, 100, ${opts.brightness * 0.75})`;
    }
    ctx.fillRect(-wHalf, -hHalf, nailWidth, nailHeight);
    ctx.restore();
  }

  ctx.restore(); // end nail clip
  ctx.restore(); // end nail positioning
}

/**
 * Global Hand Photo Aesthetic Enhancement
 * Applies tone styling (whitening, ambient filters) onto the camera image or background canvas
 */
export function applyHandSceneFilters(opts: RenderOptions): string {
  let filters = '';
  // Whitening
  if (opts.moreWhitening) {
    filters += 'brightness(1.05) contrast(1.02) saturate(0.96) ';
  }
  // Ambient Light settings
  switch (opts.scene) {
    case 'warm':
      filters += 'sepia(0.25) saturate(1.15) hue-rotate(-5deg) brightness(0.97)';
      break;
    case 'sunlight':
      filters += 'saturate(1.10) contrast(1.08) brightness(1.04)';
      break;
    case 'outdoor':
      filters += 'saturate(0.95) contrast(0.98) hue-rotate(5deg) brightness(1.02)';
      break;
    case 'indoor':
    default:
      filters += 'contrast(1.0) brightness(1.0)';
      break;
  }
  return filters;
}
