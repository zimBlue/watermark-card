import type { ExifData, CardOptions, TextStyle, TextAlign, LineMode } from './types';
import { getBrandLogo } from './logos';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, w: number, h: number, r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

function formatExposure(v: string): string {
  const num = parseFloat(v);
  if (isNaN(num)) return v;
  if (num < 1) return `1/${Math.round(1 / num)}`;
  return v;
}

function calcBrightness(data: Uint8ClampedArray, w: number, h: number): number {
  let total = 0;
  const pixels = w * h;
  for (let i = 0; i < data.length; i += 4) {
    total += (data[i] + data[i + 1] + data[i + 2]) / 3;
  }
  return total / pixels;
}

function toUpperCase(s: string, enable: boolean): string {
  return enable ? s.toUpperCase() : s;
}

function textAlignToCanvas(align: TextAlign): CanvasTextAlign {
  return align;
}

export function renderCard(
  exif: ExifData,
  image?: HTMLImageElement,
  options?: CardOptions,
): HTMLCanvasElement {
  const outputWidth = options?.width ?? 800;
  const ts: TextStyle = options?.textStyle ?? {};
  const fontFamily = ts.font ?? 'PingFang SC, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif';
  const uppercase = ts.uppercase !== false;
  const align: TextAlign = ts.align ?? 'center';
  const lineMode: LineMode = ts.lineMode ?? 'stack';
  const useLogo = ts.useLogo ?? false;

  if (!image) {
    const canvas = document.createElement('canvas');
    canvas.width = outputWidth;
    canvas.height = 200;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#333';
    ctx.fillRect(0, 0, outputWidth, 200);
    ctx.fillStyle = '#fff';
    ctx.font = `14px ${fontFamily}`;
    ctx.textAlign = 'center';
    ctx.fillText('No image provided', outputWidth / 2, 105);
    return canvas;
  }

  const imgW = image.naturalWidth;
  const imgH = image.naturalHeight;
  const imgAspect = imgW / imgH;

  const mainImgW = Math.floor(outputWidth * 0.9);
  const mainImgH = Math.floor(mainImgW / imgAspect);

  const bgW = outputWidth;
  const bgH = Math.floor(bgW / imgAspect);

  const topMargin = Math.ceil(bgH * 0.06);
  const shadowBlur = Math.ceil(mainImgH * 0.06);
  const cornerRadius = Math.ceil(mainImgH * 0.021);

  const defaultTitleSize = Math.max(14, Math.round(bgH * 0.03));
  const defaultDetailSize = Math.max(11, Math.round(bgH * 0.022));
  const titleSize = ts.titleSize ?? defaultTitleSize;
  const detailSize = ts.detailSize ?? defaultDetailSize;

  // Build title text
  let titleText = '';
  if (exif.make && exif.model) {
    titleText = `${exif.make[0].toUpperCase()}${exif.make.slice(1).toLowerCase()} ${exif.model}`;
  } else if (exif.model) {
    titleText = exif.model;
  } else if (exif.make) {
    titleText = exif.make;
  }
  titleText = toUpperCase(titleText, uppercase);

  // Build detail text
  const detailParts: string[] = [];
  const focal = exif.focal_length_35mm || exif.focal_length;
  if (focal) detailParts.push(`${Math.round(parseFloat(focal) || 0)}mm`);
  if (exif.aperture) detailParts.push(`f/${exif.aperture}`);
  if (exif.exposure_time) detailParts.push(`${formatExposure(exif.exposure_time)}s`);
  if (exif.iso) detailParts.push(`ISO${exif.iso}`);
  const detailText = toUpperCase(detailParts.join('  '), uppercase);

  const hasTitle = titleText.length > 0;
  const hasDetail = detailText.length > 0;

  // Check for brand logo
  const brandLogo = useLogo && exif.make ? getBrandLogo(exif.make) : null;
  const logoLoaded = brandLogo?.complete && brandLogo?.naturalWidth > 0;

  // Measure text
  const tmpCanvas = document.createElement('canvas');
  const tmpCtx = tmpCanvas.getContext('2d')!;

  const titleFont = `${ts.titleWeight ?? 'bold'} ${titleSize}px ${fontFamily}`;
  const detailFont = `${detailSize}px ${fontFamily}`;

  let titleWidth = 0;
  if (hasTitle) {
    tmpCtx.font = titleFont;
    titleWidth = tmpCtx.measureText(titleText).width;
  }
  if (hasDetail) {
    tmpCtx.font = detailFont;
  }

  const titleLineH = titleSize + 6;
  const detailLineH = detailSize + 6;
  const textGap = Math.round(bgH * 0.012);

  // Calculate text block height based on lineMode
  let textBlockH = 0;
  if (lineMode === 'split') {
    // Same line: height = max of title/detail
    textBlockH = (hasTitle || hasDetail) ? Math.max(titleLineH, detailLineH) : 0;
  } else {
    // Stack: both lines
    textBlockH =
      (hasTitle ? titleLineH : 0) +
      (hasDetail ? detailLineH : 0) +
      (hasTitle && hasDetail ? textGap : 0);
  }

  const contentTop = topMargin;
  const mainImgOffset = contentTop * 2;
  const textBottomOffset = Math.ceil(bgH * 0.027);
  const contentH = Math.ceil(textBlockH + mainImgH + mainImgOffset);
  const totalH = Math.max(bgH, contentH + textBottomOffset);

  const canvas = document.createElement('canvas');
  canvas.width = bgW;
  canvas.height = totalH;
  const ctx = canvas.getContext('2d')!;

  // 1. Blurred background
  ctx.save();
  ctx.filter = 'blur(40px) brightness(0.65)';
  const scale = Math.max(bgW / imgW, totalH / imgH) * 1.2;
  const bw = imgW * scale;
  const bh = imgH * scale;
  ctx.drawImage(image, (bgW - bw) / 2, (totalH - bh) / 2, bw, bh);
  ctx.restore();

  // Brightness-adaptive overlay
  const sampleW = Math.min(imgW, 512);
  const sampleH = Math.min(imgH, 512);
  const tmpSample = document.createElement('canvas');
  tmpSample.width = sampleW;
  tmpSample.height = sampleH;
  const tmpSampleCtx = tmpSample.getContext('2d')!;
  tmpSampleCtx.drawImage(image, 0, 0, sampleW, sampleH);
  const imgData = tmpSampleCtx.getImageData(0, 0, sampleW, sampleH);
  const brightness = calcBrightness(imgData.data, sampleW, sampleH);

  if (brightness < 15) ctx.fillStyle = 'rgba(180, 180, 180, 0.2)';
  else if (brightness < 20) ctx.fillStyle = 'rgba(158, 158, 158, 0.2)';
  else if (brightness < 40) ctx.fillStyle = 'rgba(128, 128, 128, 0.2)';
  else ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
  ctx.fillRect(0, 0, bgW, totalH);

  // 2. Main image + shadow ring
  const mainX = Math.ceil((bgW - mainImgW) / 2);
  const mainY = contentTop;

  if (shadowBlur > 0) {
    ctx.save();
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
    ctx.shadowBlur = shadowBlur;
    ctx.shadowColor = 'rgba(0, 0, 0, 1)';
    drawRoundedRect(ctx, mainX, mainY, mainImgW, mainImgH, cornerRadius);
    ctx.fillStyle = 'rgba(0, 0, 0, 1)';
    ctx.fill();
    ctx.restore();

    ctx.save();
    drawRoundedRect(ctx, mainX, mainY, mainImgW, mainImgH, cornerRadius);
    ctx.clip();
    ctx.clearRect(mainX, mainY, mainImgW, mainImgH);
    ctx.restore();
  }

  ctx.save();
  drawRoundedRect(ctx, mainX, mainY, mainImgW, mainImgH, cornerRadius);
  ctx.clip();
  ctx.drawImage(image, mainX, mainY, mainImgW, mainImgH);
  ctx.restore();

  // 3. Text
  const padding = Math.round(bgW * 0.04);
  const textLeft = padding;
  const textRight = bgW - padding;
  const textCenterX = bgW / 2;
  let textY = totalH - textBottomOffset;

  ctx.textBaseline = 'top';

  if (lineMode === 'split') {
    // Same line: title left, detail right (or reversed based on align)
    textY -= Math.max(titleLineH, detailLineH);

    if (align === 'right') {
      // Detail on left, title on right
      if (hasDetail) {
        ctx.font = detailFont;
        ctx.fillStyle = ts.detailColor ?? 'rgba(255, 255, 255, 0.85)';
        ctx.textAlign = 'left';
        const dy = textY + (Math.max(titleLineH, detailLineH) - detailLineH) / 2;
        ctx.fillText(detailText, textLeft, dy);
      }
      if (hasTitle) {
        ctx.font = titleFont;
        ctx.fillStyle = ts.titleColor ?? '#ffffff';
        ctx.textAlign = 'right';
        const ty = textY + (Math.max(titleLineH, detailLineH) - titleLineH) / 2;
        if (logoLoaded && brandLogo) {
          const logoH = titleSize * 0.8;
          const logoW = brandLogo.naturalWidth * (logoH / brandLogo.naturalHeight);
          ctx.drawImage(brandLogo, textRight - titleWidth - logoW - 8, ty + (titleLineH - logoH) / 2, logoW, logoH);
        }
        ctx.fillText(titleText, textRight, ty);
      }
    } else {
      // Default (left/center): title on left, detail on right
      if (hasTitle) {
        ctx.font = titleFont;
        ctx.fillStyle = ts.titleColor ?? '#ffffff';
        ctx.textAlign = 'left';
        const ty = textY + (Math.max(titleLineH, detailLineH) - titleLineH) / 2;
        let tx = textLeft;
        if (logoLoaded && brandLogo) {
          const logoH = titleSize * 0.8;
          const logoW = brandLogo.naturalWidth * (logoH / brandLogo.naturalHeight);
          ctx.drawImage(brandLogo, tx, ty + (titleLineH - logoH) / 2, logoW, logoH);
          tx += logoW + 8;
        }
        ctx.fillText(titleText, tx, ty);
      }
      if (hasDetail) {
        ctx.font = detailFont;
        ctx.fillStyle = ts.detailColor ?? 'rgba(255, 255, 255, 0.85)';
        ctx.textAlign = 'right';
        const dy = textY + (Math.max(titleLineH, detailLineH) - detailLineH) / 2;
        ctx.fillText(detailText, textRight, dy);
      }
    }
  } else {
    // Stack mode: title and detail on separate lines
    const canvasAlign = textAlignToCanvas(align);
    let textX: number;
    if (align === 'right') textX = textRight;
    else if (align === 'left') textX = textLeft;
    else textX = textCenterX;

    // Detail line (bottom)
    if (hasDetail) {
      textY -= detailLineH;
      ctx.font = detailFont;
      ctx.fillStyle = ts.detailColor ?? 'rgba(255, 255, 255, 0.85)';
      ctx.textAlign = canvasAlign;
      ctx.fillText(detailText, textX, textY);
    }

    // Title line (above detail)
    if (hasTitle) {
      textY -= titleLineH + (hasDetail ? textGap : 0);
      ctx.font = titleFont;
      ctx.fillStyle = ts.titleColor ?? '#ffffff';
      ctx.textAlign = canvasAlign;

      if (logoLoaded && brandLogo) {
        // Draw logo + text side by side, centered as a group
        const logoH = titleSize * 0.8;
        const logoW = brandLogo.naturalWidth * (logoH / brandLogo.naturalHeight);
        const totalW = logoW + 8 + titleWidth;
        let startX: number;
        if (align === 'right') startX = textRight - totalW;
        else if (align === 'left') startX = textLeft;
        else startX = textCenterX - totalW / 2;

        ctx.drawImage(brandLogo, startX, textY + (titleLineH - logoH) / 2, logoW, logoH);
        ctx.textAlign = 'left';
        ctx.fillText(titleText, startX + logoW + 8, textY);
      } else {
        ctx.fillText(titleText, textX, textY);
      }
    }
  }

  return canvas;
}
