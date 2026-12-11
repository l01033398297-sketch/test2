import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSilhouetteRgba,
  clampFeather,
  clampTolerance,
  compositeOnSolidRgba,
  extractSpriteFromRgba,
  formatHexColor,
  sampleBorderColor,
} from './spriteExtractor';

function createTestImage(width: number, height: number, bg: [number, number, number]) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    data[i * 4] = bg[0];
    data[i * 4 + 1] = bg[1];
    data[i * 4 + 2] = bg[2];
    data[i * 4 + 3] = 255;
  }
  return data;
}

function setPixel(
  data: Uint8ClampedArray,
  width: number,
  x: number,
  y: number,
  r: number,
  g: number,
  b: number,
  a = 255
) {
  const idx = (y * width + x) * 4;
  data[idx] = r;
  data[idx + 1] = g;
  data[idx + 2] = b;
  data[idx + 3] = a;
}

test('sampleBorderColor averages flat #B8B8B8 background corners', () => {
  const data = createTestImage(10, 10, [184, 184, 184]);
  const sampled = sampleBorderColor(data, 10, 10);
  assert.deepEqual(sampled, { r: 184, g: 184, b: 184 });
  assert.equal(formatHexColor(sampled.r, sampled.g, sampled.b), '#B8B8B8');
});

test('extractSpriteFromRgba keys exterior gray while preserving interior gray inside black ink outline', () => {
  const width = 9;
  const height = 9;
  const data = createTestImage(width, height, [184, 184, 184]);

  // Draw a 5x5 black ink box from (2,2) to (6,6)
  for (let y = 2; y <= 6; y++) {
    for (let x = 2; x <= 6; x++) {
      const isBorder = x === 2 || x === 6 || y === 2 || y === 6;
      if (isBorder) {
        setPixel(data, width, x, y, 18, 20, 22);
      } else {
        // Interior pixel has the exact same #B8B8B8 gray as the exterior background!
        setPixel(data, width, x, y, 184, 184, 184);
      }
    }
  }

  const result = extractSpriteFromRgba(data, width, height, {
    tolerance: 24,
    feather: 0,
  });

  // Exterior corner must be fully transparent
  assert.equal(result.data[3], 0);
  // Ink outline pixel at (2,2) must remain opaque
  assert.equal(result.data[(2 * width + 2) * 4 + 3], 255);
  // Interior #B8B8B8 pixel at (4,4) must stay completely opaque because flood-fill is stopped by the outline
  assert.equal(result.data[(4 * width + 4) * 4 + 3], 255);
  // Tight bounding box should match the 5x5 character box
  assert.deepEqual(result.bounds, {
    minX: 2,
    minY: 2,
    maxX: 6,
    maxY: 6,
    width: 5,
    height: 5,
  });
  assert.equal(result.foregroundCount, 25);
  assert.equal(result.transparentCount, 56);
});

test('extractSpriteFromRgba feathers soft fringe pixels adjacent to keyed ground', () => {
  const width = 5;
  const height = 5;
  const data = createTestImage(width, height, [184, 184, 184]);
  // Center pixel is dark ink, immediate neighbor is a mid-fringe gray (distance ~ 26 from 184)
  setPixel(data, width, 2, 2, 20, 20, 20);
  setPixel(data, width, 1, 2, 169, 169, 169); // dist ~ 25.98

  const result = extractSpriteFromRgba(data, width, height, {
    tolerance: 20,
    feather: 12,
  });

  const fringeAlpha = result.data[(2 * width + 1) * 4 + 3];
  assert.ok(fringeAlpha > 0 && fringeAlpha < 255, `Expected feathered alpha, got ${fringeAlpha}`);
  assert.equal(result.data[(2 * width + 2) * 4 + 3], 255);
});

test('buildSilhouetteRgba fills foreground with solid ink black and keeps background transparent', () => {
  const width = 4;
  const height = 4;
  const data = createTestImage(width, height, [184, 184, 184]);
  setPixel(data, width, 1, 1, 110, 127, 138); // dusty blue-gray uniform pixel
  setPixel(data, width, 2, 2, 212, 207, 196); // pale skin pixel

  const extracted = extractSpriteFromRgba(data, width, height, {
    tolerance: 20,
    feather: 0,
  });
  const silhouette = buildSilhouetteRgba(extracted.data, { r: 17, g: 19, b: 22 });

  // Background corner remains transparent
  assert.equal(silhouette[3], 0);
  // Foreground pixels become solid ink color
  const fgIdx = (1 * width + 1) * 4;
  assert.equal(silhouette[fgIdx], 17);
  assert.equal(silhouette[fgIdx + 1], 19);
  assert.equal(silhouette[fgIdx + 2], 22);
  assert.equal(silhouette[fgIdx + 3], 255);
});

test('clamp helpers enforce safe studio ranges', () => {
  assert.equal(clampTolerance(-10), 4);
  assert.equal(clampTolerance(120), 90);
  assert.equal(clampTolerance(Number.NaN), 32);
  assert.equal(clampFeather(-5), 0);
  assert.equal(clampFeather(99), 36);
});

test('compositeOnSolidRgba normalizes transparent background to pixel-exact #B8B8B8', () => {
  const width = 4;
  const height = 4;
  // Slightly darker source gray (#A7A7A7) with an opaque dark ink pixel at (2,2)
  const data = createTestImage(width, height, [167, 167, 167]);
  setPixel(data, width, 2, 2, 20, 22, 24);

  const extracted = extractSpriteFromRgba(data, width, height, {
    tolerance: 24,
    feather: 0,
  });
  const normalized = compositeOnSolidRgba(extracted.data, { r: 184, g: 184, b: 184 });

  // Corner background becomes exact #B8B8B8 opaque
  assert.equal(normalized[0], 184);
  assert.equal(normalized[1], 184);
  assert.equal(normalized[2], 184);
  assert.equal(normalized[3], 255);

  // Foreground ink pixel stays untouched
  const fgIdx = (2 * width + 2) * 4;
  assert.equal(normalized[fgIdx], 20);
  assert.equal(normalized[fgIdx + 1], 22);
  assert.equal(normalized[fgIdx + 2], 24);
  assert.equal(normalized[fgIdx + 3], 255);
});
