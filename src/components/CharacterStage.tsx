import { useEffect, useRef, useState } from 'react';
import {
  FlipHorizontal2,
  Grid2x2,
  Maximize2,
  ZoomIn,
  ZoomOut,
  ImageOff,
} from 'lucide-react';
import type { CharacterPlate } from '../data/characterPlates';
import {
  buildSilhouetteRgba,
  compositeOnSolidRgba,
  extractSpriteFromRgba,
  formatHexColor,
  type SpriteBounds,
} from '../utils/spriteExtractor';

export type StageBackdrop =
  | 'original'
  | 'transparent'
  | 'charcoal'
  | 'paper'
  | 'silhouette';

export interface CanvasMetrics {
  naturalWidth: number;
  naturalHeight: number;
  sampledBgHex: string;
  foregroundPercent: number;
  bounds: SpriteBounds | null;
}

interface CharacterStageProps {
  plate: CharacterPlate;
  backdrop: StageBackdrop;
  tolerance: number;
  feather: number;
  zoom: number;
  flipped: boolean;
  showGrid: boolean;
  onZoomChange: (nextZoom: number) => void;
  onToggleFlip: () => void;
  onToggleGrid: () => void;
  onOpenLightbox: () => void;
  onMetricsReady: (metrics: CanvasMetrics) => void;
  onCanvasReady: (getExportCanvas: (mode: 'cutout' | 'original', trim: boolean) => HTMLCanvasElement | null) => void;
}

const ZOOM_STEPS = [1, 1.25, 1.5, 2];

export function CharacterStage({
  plate,
  backdrop,
  tolerance,
  feather,
  zoom,
  flipped,
  showGrid,
  onZoomChange,
  onToggleFlip,
  onToggleGrid,
  onOpenLightbox,
  onMetricsReady,
  onCanvasReady,
}: CharacterStageProps) {
  const displayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const sourceImageRef = useRef<HTMLImageElement | null>(null);
  const sourceBufferRef = useRef<{
    data: Uint8ClampedArray;
    width: number;
    height: number;
  } | null>(null);
  const latestKeyedRef = useRef<{
    data: Uint8ClampedArray;
    width: number;
    height: number;
    bounds: SpriteBounds | null;
  } | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  // Load source image into offscreen RGBA buffer whenever plate changes
  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setHasError(false);

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.referrerPolicy = 'no-referrer';

    img.onload = () => {
      if (cancelled) return;
      sourceImageRef.current = img;

      const offscreen = document.createElement('canvas');
      offscreen.width = img.naturalWidth;
      offscreen.height = img.naturalHeight;
      const ctx = offscreen.getContext('2d', { willReadFrequently: true });
      if (!ctx) {
        setHasError(true);
        setIsLoading(false);
        return;
      }

      ctx.drawImage(img, 0, 0);
      const imgData = ctx.getImageData(0, 0, offscreen.width, offscreen.height);
      sourceBufferRef.current = {
        data: new Uint8ClampedArray(imgData.data),
        width: offscreen.width,
        height: offscreen.height,
      };
      setIsLoading(false);
    };

    img.onerror = () => {
      if (cancelled) return;
      setHasError(true);
      setIsLoading(false);
    };

    img.src = plate.src;

    return () => {
      cancelled = true;
    };
  }, [plate.src]);

  // Re-run border-seeded sprite extraction and render to stage canvas
  useEffect(() => {
    const buffer = sourceBufferRef.current;
    const canvas = displayCanvasRef.current;
    if (isLoading || hasError || !buffer || !canvas) return;

    const extracted = extractSpriteFromRgba(buffer.data, buffer.width, buffer.height, {
      tolerance,
      feather,
    });

    latestKeyedRef.current = {
      data: extracted.data,
      width: buffer.width,
      height: buffer.height,
      bounds: extracted.bounds,
    };

    onMetricsReady({
      naturalWidth: buffer.width,
      naturalHeight: buffer.height,
      sampledBgHex: formatHexColor(
        extracted.sampledBg.r,
        extracted.sampledBg.g,
        extracted.sampledBg.b
      ),
      foregroundPercent: Number((extracted.foregroundRatio * 100).toFixed(1)),
      bounds: extracted.bounds,
    });

    if (canvas.width !== buffer.width || canvas.height !== buffer.height) {
      canvas.width = buffer.width;
      canvas.height = buffer.height;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, buffer.width, buffer.height);

    if (backdrop === 'original') {
      const normalizedFlat = compositeOnSolidRgba(extracted.data, {
        r: 184,
        g: 184,
        b: 184,
      });
      const originalData = new ImageData(
        new Uint8ClampedArray(normalizedFlat),
        buffer.width,
        buffer.height
      );
      ctx.putImageData(originalData, 0, 0);
    } else if (backdrop === 'silhouette') {
      const silBuffer = buildSilhouetteRgba(extracted.data, { r: 17, g: 19, b: 22 });
      const silData = new ImageData(
        new Uint8ClampedArray(silBuffer),
        buffer.width,
        buffer.height
      );
      ctx.putImageData(silData, 0, 0);
    } else {
      const keyedData = new ImageData(
        new Uint8ClampedArray(extracted.data),
        buffer.width,
        buffer.height
      );
      ctx.putImageData(keyedData, 0, 0);
    }
  }, [isLoading, hasError, backdrop, tolerance, feather, plate.id, onMetricsReady]);

  // Expose live export canvas generator to parent
  useEffect(() => {
    onCanvasReady((mode, trim) => {
      const buffer = sourceBufferRef.current;
      const keyed = latestKeyedRef.current;
      if (!buffer) return null;

      const out = document.createElement('canvas');

      if (mode === 'original') {
        out.width = buffer.width;
        out.height = buffer.height;
        const ctx = out.getContext('2d');
        if (!ctx) return null;
        const flatRgba = keyed
          ? compositeOnSolidRgba(keyed.data, { r: 184, g: 184, b: 184 })
          : buffer.data;
        ctx.putImageData(
          new ImageData(new Uint8ClampedArray(flatRgba), buffer.width, buffer.height),
          0,
          0
        );
        return out;
      }

      if (!keyed) return null;

      const full = document.createElement('canvas');
      full.width = keyed.width;
      full.height = keyed.height;
      const fullCtx = full.getContext('2d');
      if (!fullCtx) return null;

      const exportRgba =
        backdrop === 'silhouette'
          ? buildSilhouetteRgba(keyed.data, { r: 17, g: 19, b: 22 })
          : keyed.data;

      fullCtx.putImageData(
        new ImageData(new Uint8ClampedArray(exportRgba), keyed.width, keyed.height),
        0,
        0
      );

      if (trim && keyed.bounds) {
        const pad = 16;
        const sx = Math.max(0, keyed.bounds.minX - pad);
        const sy = Math.max(0, keyed.bounds.minY - pad);
        const sw = Math.min(keyed.width - sx, keyed.bounds.width + pad * 2);
        const sh = Math.min(keyed.height - sy, keyed.bounds.height + pad * 2);
        out.width = sw;
        out.height = sh;
        const outCtx = out.getContext('2d');
        if (!outCtx) return null;
        outCtx.drawImage(full, sx, sy, sw, sh, 0, 0, sw, sh);
        return out;
      }

      return full;
    });
  }, [backdrop, onCanvasReady]);

  const stageSurfaceClass =
    backdrop === 'original'
      ? 'bg-[#B8B8B8]'
      : backdrop === 'transparent'
        ? 'checkerboard-stage'
        : backdrop === 'charcoal'
          ? 'bg-[#17191D]'
          : backdrop === 'paper'
            ? 'bg-[#EAE5DA]'
            : 'bg-[#E5E4DF]';

  const currentZoomIndex = ZOOM_STEPS.indexOf(zoom);
  const canZoomOut = currentZoomIndex > 0;
  const canZoomIn = currentZoomIndex < ZOOM_STEPS.length - 1;

  return (
    <div
      data-testid="character-stage"
      data-backdrop={backdrop}
      data-plate={plate.id}
      className={`relative rounded-2xl border border-[#D8D8D2] overflow-hidden flex flex-col justify-between min-h-[520px] sm:min-h-[600px] lg:min-h-[680px] transition-colors duration-200 ${stageSurfaceClass}`}
    >
      {/* Hidden accessible reference image for native fallback & screen readers */}
      <img
        src={plate.src}
        alt={plate.alt}
        referrerPolicy="no-referrer"
        className="sr-only"
      />

      {/* Interactive Viewport Surface */}
      <div className="relative flex-1 flex items-center justify-center overflow-auto p-6 sm:p-8 lg:p-10">
        {hasError ? (
          <div className="flex flex-col items-center justify-center text-center max-w-xs py-16 px-6 bg-[#F4F4F2]/90 rounded-xl border border-[#D8D8D2]">
            <ImageOff className="w-8 h-8 text-[#525860] mb-3" aria-hidden="true" />
            <p className="font-display text-lg font-semibold text-[#181A1D]">
              {plate.title}
            </p>
            <p className="text-sm text-[#525860] mt-1">
              Artwork plate could not be decoded in this viewport.
            </p>
          </div>
        ) : (
          <div
            className="relative flex items-center justify-center transition-transform duration-200 ease-out"
            style={{
              transform: `scale(${zoom}) scaleX(${flipped ? -1 : 1})`,
              transformOrigin: 'center center',
            }}
          >
            <canvas
              ref={displayCanvasRef}
              data-testid="character-canvas"
              aria-label={`${plate.title} rendered in ${backdrop} mode`}
              className={`max-h-[480px] sm:max-h-[540px] lg:max-h-[590px] w-auto max-w-full object-contain block transition-opacity duration-200 ${
                isLoading ? 'opacity-0' : 'opacity-100'
              }`}
            />

            {/* Proportion Drafting Guide Overlay (for full-body plates) */}
            {showGrid && !isLoading && (
              <svg
                aria-hidden="true"
                viewBox="0 0 300 400"
                className="absolute inset-0 w-full h-full pointer-events-none"
                preserveAspectRatio="none"
                style={{
                  transform: flipped ? 'scaleX(-1)' : undefined,
                }}
              >
                {/* Center plumb line */}
                <line
                  x1="150"
                  y1="14"
                  x2="150"
                  y2="386"
                  stroke={backdrop === 'charcoal' ? 'rgba(244,244,242,0.35)' : 'rgba(24,26,29,0.28)'}
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
                {/* Horizontal proportion beats */}
                {[
                  { y: 28, label: 'Crown · 0.0H' },
                  { y: 184, label: 'Chin · 1.0H' },
                  { y: 278, label: 'Hip · 1.7H' },
                  { y: 374, label: 'Sole · 2.5H' },
                ].map((line) => (
                  <g key={line.label}>
                    <line
                      x1="12"
                      y1={line.y}
                      x2="288"
                      y2={line.y}
                      stroke={
                        backdrop === 'charcoal'
                          ? 'rgba(244,244,242,0.45)'
                          : 'rgba(46,67,89,0.55)'
                      }
                      strokeWidth="1"
                    />
                    <text
                      x="16"
                      y={line.y - 5}
                      fill={backdrop === 'charcoal' ? '#E2E4E8' : '#181A1D'}
                      fontSize="9"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      {line.label}
                    </text>
                  </g>
                ))}
              </svg>
            )}
          </div>
        )}

        {isLoading && !hasError && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <span className="text-xs font-mono text-[#181A1D] bg-[#F4F4F2]/90 px-3 py-1.5 rounded-md border border-[#D8D8D2]">
              Decoding plate…
            </span>
          </div>
        )}
      </div>

      {/* Compact Stage Utility Bar */}
      <div className="relative z-10 px-4 py-3 bg-[#FFFFFF]/92 backdrop-blur-sm border-t border-[#E2E2DE] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-[#525860] min-w-0">
          <span className="font-mono text-[#181A1D] font-medium whitespace-nowrap">
            Plate {plate.index}
          </span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{plate.specs.pose}</span>
          <span aria-hidden="true" className="hidden sm:inline">
            ·
          </span>
          <span className="hidden sm:inline font-mono tabular-nums whitespace-nowrap">
            {Math.round(zoom * 100)}%
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => canZoomOut && onZoomChange(ZOOM_STEPS[currentZoomIndex - 1])}
            disabled={!canZoomOut}
            aria-label="Zoom out"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#DCDCD6] bg-white text-[#181A1D] hover:bg-[#F4F4F2] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E4359]"
          >
            <ZoomOut className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => canZoomIn && onZoomChange(ZOOM_STEPS[currentZoomIndex + 1])}
            disabled={!canZoomIn}
            aria-label="Zoom in"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#DCDCD6] bg-white text-[#181A1D] hover:bg-[#F4F4F2] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E4359]"
          >
            <ZoomIn className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onToggleFlip}
            aria-pressed={flipped}
            aria-label="Flip horizontally"
            className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E4359] ${
              flipped
                ? 'bg-[#2E4359] text-white border-[#2E4359]'
                : 'bg-white text-[#181A1D] border-[#DCDCD6] hover:bg-[#F4F4F2]'
            }`}
          >
            <FlipHorizontal2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Flip</span>
          </button>

          {plate.showProportionGuide && (
            <button
              type="button"
              onClick={onToggleGrid}
              aria-pressed={showGrid}
              aria-label="Toggle proportion grid"
              className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E4359] ${
                showGrid
                  ? 'bg-[#2E4359] text-white border-[#2E4359]'
                  : 'bg-white text-[#181A1D] border-[#DCDCD6] hover:bg-[#F4F4F2]'
              }`}
            >
              <Grid2x2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Grid</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenLightbox}
            aria-label="Open fullscreen lightbox"
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#DCDCD6] bg-white text-[#181A1D] hover:bg-[#F4F4F2] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E4359]"
          >
            <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Fullscreen</span>
          </button>
        </div>
      </div>
    </div>
  );
}
