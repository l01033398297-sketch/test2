export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export interface SpriteBounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  width: number;
  height: number;
}

export interface ExtractionOptions {
  tolerance: number;
  feather: number;
  targetColor?: RgbColor;
}

export interface ExtractionResult {
  data: Uint8ClampedArray;
  sampledBg: RgbColor;
  transparentCount: number;
  foregroundCount: number;
  totalPixels: number;
  foregroundRatio: number;
  bounds: SpriteBounds | null;
}

export function clampTolerance(value: number): number {
  if (!Number.isFinite(value)) return 32;
  return Math.max(4, Math.min(90, Math.round(value)));
}

export function clampFeather(value: number): number {
  if (!Number.isFinite(value)) return 12;
  return Math.max(0, Math.min(36, Math.round(value)));
}

export function colorDistance(
  r1: number,
  g1: number,
  b1: number,
  r2: number,
  g2: number,
  b2: number
): number {
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

export function formatHexColor(r: number, g: number, b: number): string {
  const toHex = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, '0')
      .toUpperCase();
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/**
 * Samples the 4 outer corners (with a 2px inset when large enough) and returns
 * the averaged flat background RGB color so JPEG compression variance around
 * #B8B8B8 is handled automatically.
 */
export function sampleBorderColor(
  data: Uint8ClampedArray,
  width: number,
  height: number
): RgbColor {
  if (width <= 0 || height <= 0 || data.length < 4) {
    return { r: 184, g: 184, b: 184 };
  }

  const insetX = width >= 64 ? 2 : 0;
  const insetY = height >= 64 ? 2 : 0;
  const coords: Array<[number, number]> = [
    [insetX, insetY],
    [width - 1 - insetX, insetY],
    [insetX, height - 1 - insetY],
    [width - 1 - insetX, height - 1 - insetY],
    [Math.floor(width / 2), insetY],
    [Math.floor(width / 2), height - 1 - insetY],
    [insetX, Math.floor(height / 2)],
    [width - 1 - insetX, Math.floor(height / 2)],
  ];

  const rs: number[] = [];
  const gs: number[] = [];
  const bs: number[] = [];

  for (const [x, y] of coords) {
    const idx = (y * width + x) * 4;
    rs.push(data[idx]);
    gs.push(data[idx + 1]);
    bs.push(data[idx + 2]);
  }

  const median = (arr: number[]) => {
    const sorted = [...arr].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 === 0
      ? Math.round((sorted[mid - 1] + sorted[mid]) / 2)
      : sorted[mid];
  };

  return {
    r: median(rs),
    g: median(gs),
    b: median(bs),
  };
}

/**
 * Border-seeded BFS flood-fill sprite extractor.
 * Only keys out background pixels connected to the image edges so interior
 * medium-gray surfaces (metal spoon, uniform cloth, shadows) enclosed inside
 * bold black ink outlines stay 100% opaque.
 */
export function extractSpriteFromRgba(
  source: Uint8ClampedArray,
  width: number,
  height: number,
  options: ExtractionOptions
): ExtractionResult {
  const totalPixels = width * height;
  const output = new Uint8ClampedArray(source);
  const tolerance = clampTolerance(options.tolerance);
  const feather = clampFeather(options.feather);
  const sampledBg = options.targetColor ?? sampleBorderColor(source, width, height);

  if (totalPixels === 0) {
    return {
      data: output,
      sampledBg,
      transparentCount: 0,
      foregroundCount: 0,
      totalPixels: 0,
      foregroundRatio: 0,
      bounds: null,
    };
  }

  // 0 = unvisited, 1 = visited background, 2 = queued
  const state = new Uint8Array(totalPixels);
  const queue = new Int32Array(totalPixels);
  let head = 0;
  let tail = 0;

  const enqueueIfBg = (x: number, y: number) => {
    const p = y * width + x;
    if (state[p] !== 0) return;
    const idx = p * 4;
    const dist = colorDistance(
      source[idx],
      source[idx + 1],
      source[idx + 2],
      sampledBg.r,
      sampledBg.g,
      sampledBg.b
    );
    if (dist <= tolerance) {
      state[p] = 2;
      queue[tail++] = p;
    }
  };

  // Seed all four borders
  for (let x = 0; x < width; x++) {
    enqueueIfBg(x, 0);
    enqueueIfBg(x, height - 1);
  }
  for (let y = 1; y < height - 1; y++) {
    enqueueIfBg(0, y);
    enqueueIfBg(width - 1, y);
  }

  // 4-connected BFS flood-fill across exterior background
  while (head < tail) {
    const p = queue[head++];
    state[p] = 1;
    const x = p % width;
    const y = (p - x) / width;

    if (x > 0) enqueueIfBg(x - 1, y);
    if (x + 1 < width) enqueueIfBg(x + 1, y);
    if (y > 0) enqueueIfBg(x, y - 1);
    if (y + 1 < height) enqueueIfBg(x, y + 1);
  }

  // Apply transparency to keyed background & optional soft feather on immediate fringe
  let transparentCount = 0;
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < height; y++) {
    const rowOffset = y * width;
    for (let x = 0; x < width; x++) {
      const p = rowOffset + x;
      const idx = p * 4;

      if (state[p] === 1) {
        output[idx + 3] = 0;
        transparentCount++;
        continue;
      }

      // Edge anti-aliasing pass for boundary pixels adjacent to keyed background
      if (feather > 0) {
        const touchesBg =
          (x > 0 && state[p - 1] === 1) ||
          (x + 1 < width && state[p + 1] === 1) ||
          (y > 0 && state[p - width] === 1) ||
          (y + 1 < height && state[p + width] === 1);

        if (touchesBg) {
          const dist = colorDistance(
            source[idx],
            source[idx + 1],
            source[idx + 2],
            sampledBg.r,
            sampledBg.g,
            sampledBg.b
          );
          if (dist < tolerance + feather) {
            const ratio = Math.max(0, Math.min(1, (dist - tolerance) / feather));
            output[idx + 3] = Math.round(source[idx + 3] * ratio);
          }
        }
      }

      if (output[idx + 3] > 24) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      } else {
        transparentCount++;
      }
    }
  }

  const foregroundCount = totalPixels - transparentCount;
  const bounds: SpriteBounds | null =
    maxX >= minX && maxY >= minY
      ? {
          minX,
          minY,
          maxX,
          maxY,
          width: maxX - minX + 1,
          height: maxY - minY + 1,
        }
      : null;

  return {
    data: output,
    sampledBg,
    transparentCount,
    foregroundCount,
    totalPixels,
    foregroundRatio: totalPixels > 0 ? foregroundCount / totalPixels : 0,
    bounds,
  };
}

/**
 * Converts a keyed RGBA sprite into a solid ink silhouette while preserving
 * alpha channel anti-aliasing for character readability testing.
 */
export function buildSilhouetteRgba(
  extractedData: Uint8ClampedArray,
  inkColor: RgbColor = { r: 17, g: 19, b: 22 }
): Uint8ClampedArray {
  const result = new Uint8ClampedArray(extractedData.length);
  for (let i = 0; i < extractedData.length; i += 4) {
    const alpha = extractedData[i + 3];
    if (alpha > 0) {
      result[i] = inkColor.r;
      result[i + 1] = inkColor.g;
      result[i + 2] = inkColor.b;
      result[i + 3] = alpha;
    } else {
      result[i] = 0;
      result[i + 1] = 0;
      result[i + 2] = 0;
      result[i + 3] = 0;
    }
  }
  return result;
}

/**
 * Composites a feathered RGBA cutout onto an exact solid background color
 * (e.g., pure #B8B8B8) so the displayed plate and exported flat ground are
 * completely seamless with zero compression drift or rectangular frame seams.
 */
export function compositeOnSolidRgba(
  extractedData: Uint8ClampedArray,
  bgColor: RgbColor = { r: 184, g: 184, b: 184 }
): Uint8ClampedArray {
  const result = new Uint8ClampedArray(extractedData.length);
  for (let i = 0; i < extractedData.length; i += 4) {
    const a = extractedData[i + 3] / 255;
    const invA = 1 - a;
    result[i] = Math.round(extractedData[i] * a + bgColor.r * invA);
    result[i + 1] = Math.round(extractedData[i + 1] * a + bgColor.g * invA);
    result[i + 2] = Math.round(extractedData[i + 2] * a + bgColor.b * invA);
    result[i + 3] = 255;
  }
  return result;
}
