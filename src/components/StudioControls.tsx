import { Download, RotateCcw } from 'lucide-react';
import type { CharacterPlate } from '../data/characterPlates';
import type { CanvasMetrics, StageBackdrop } from './CharacterStage';

interface StudioControlsProps {
  plate: CharacterPlate;
  backdrop: StageBackdrop;
  tolerance: number;
  feather: number;
  trimOnExport: boolean;
  metrics: CanvasMetrics | null;
  onBackdropChange: (mode: StageBackdrop) => void;
  onToleranceChange: (value: number) => void;
  onFeatherChange: (value: number) => void;
  onTrimChange: (checked: boolean) => void;
  onResetControls: () => void;
  onDownloadCutout: () => void;
  onDownloadOriginal: () => void;
}

const BACKDROP_MODES: Array<{ id: StageBackdrop; label: string }> = [
  { id: 'original', label: 'Original' },
  { id: 'transparent', label: 'Transparent' },
  { id: 'charcoal', label: 'Charcoal' },
  { id: 'paper', label: 'Paper' },
  { id: 'silhouette', label: 'Silhouette' },
];

export function StudioControls({
  plate,
  backdrop,
  tolerance,
  feather,
  trimOnExport,
  metrics,
  onBackdropChange,
  onToleranceChange,
  onFeatherChange,
  onTrimChange,
  onResetControls,
  onDownloadCutout,
  onDownloadOriginal,
}: StudioControlsProps) {
  const isKeyedMode = backdrop !== 'original';

  return (
    <aside
      aria-label="Plate controls and specifications"
      className="bg-white rounded-2xl border border-[#E2E2DE] p-6 sm:p-7 flex flex-col justify-between gap-6"
    >
      <div className="space-y-6">
        {/* Title & Editorial Metadata */}
        <div>
          <div className="flex items-center gap-2 text-xs text-[#5A6068] mb-2">
            <span className="font-mono text-[#2E4359] font-medium">
              Plate {plate.index}
            </span>
            <span aria-hidden="true">·</span>
            <span>{plate.category}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{plate.aspectRatio}</span>
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#181A1D] leading-tight [text-wrap:balance]">
            {plate.title}
          </h1>

          <p className="mt-3 text-[15px] leading-relaxed text-[#4C525A]">
            {plate.description}
          </p>
        </div>

        {/* Backdrop & Silhouette Inspector */}
        <div className="pt-5 border-t border-[#ECECE8] space-y-3">
          <div className="flex items-center justify-between gap-4">
            <span className="text-xs font-semibold text-[#181A1D]">
              Backdrop &amp; Cutout Mode
            </span>
            <span className="text-xs font-mono text-[#5A6068]">
              {backdrop === 'original' ? 'Raw #B8B8B8' : 'Edge-Keyed Alpha'}
            </span>
          </div>

          <div
            role="group"
            aria-label="Backdrop display mode"
            className="flex flex-wrap xl:flex-nowrap items-center gap-1 p-1 bg-[#F4F4F2] rounded-xl border border-[#E6E6E1]"
          >
            {BACKDROP_MODES.map((mode) => {
              const active = backdrop === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => onBackdropChange(mode.id)}
                  aria-pressed={active}
                  className={`flex-auto px-2.5 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E4359] ${
                    active
                      ? 'bg-[#2E4359] text-white shadow-xs'
                      : 'text-[#4C525A] hover:text-[#181A1D] hover:bg-white/70'
                  }`}
                >
                  {mode.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Flood-Fill Keying Refinement */}
        <div className="pt-5 border-t border-[#ECECE8] space-y-4">
          <div className="flex items-center justify-between gap-4">
            <span className="text-xs font-semibold text-[#181A1D]">
              Sprite Keying Parameters
            </span>
            <button
              type="button"
              onClick={onResetControls}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#525860] hover:text-[#181A1D] transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>

          <div className="space-y-3.5">
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <label htmlFor="key-tolerance" className="text-[#4C525A] font-medium">
                  Background Tolerance
                </label>
                <span className="font-mono tabular-nums text-[#181A1D]">
                  {tolerance}
                </span>
              </div>
              <input
                id="key-tolerance"
                type="range"
                min={8}
                max={72}
                step={1}
                value={tolerance}
                onChange={(e) => {
                  onToleranceChange(Number(e.target.value));
                  if (!isKeyedMode) onBackdropChange('transparent');
                }}
                className="w-full accent-[#2E4359] cursor-pointer"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <label htmlFor="edge-feather" className="text-[#4C525A] font-medium">
                  Ink Edge Feather
                </label>
                <span className="font-mono tabular-nums text-[#181A1D]">
                  {feather}px
                </span>
              </div>
              <input
                id="edge-feather"
                type="range"
                min={0}
                max={24}
                step={1}
                value={feather}
                onChange={(e) => {
                  onFeatherChange(Number(e.target.value));
                  if (!isKeyedMode) onBackdropChange('transparent');
                }}
                className="w-full accent-[#2E4359] cursor-pointer"
              />
            </div>

            <label className="flex items-center gap-2.5 text-xs text-[#4C525A] cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={trimOnExport}
                onChange={(e) => onTrimChange(e.target.checked)}
                className="w-4 h-4 rounded border-[#C8C8C2] accent-[#2E4359] cursor-pointer"
              />
              <span>Trim transparent margin to sprite bounds on PNG export</span>
            </label>
          </div>
        </div>

        {/* Measured Canvas Readout */}
        <div className="pt-5 border-t border-[#ECECE8]">
          <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-xs">
            <div>
              <dt className="text-[#646A73]">Plate Dimensions</dt>
              <dd className="font-mono tabular-nums text-[#181A1D] mt-0.5">
                {metrics
                  ? `${metrics.naturalWidth} × ${metrics.naturalHeight} px`
                  : 'Measuring…'}
              </dd>
            </div>
            <div>
              <dt className="text-[#646A73]">Sampled Ground</dt>
              <dd className="font-mono tabular-nums text-[#181A1D] mt-0.5">
                {metrics ? metrics.sampledBgHex : '#B8B8B8'}
              </dd>
            </div>
            <div>
              <dt className="text-[#646A73]">Cropped Sprite Bounds</dt>
              <dd className="font-mono tabular-nums text-[#181A1D] mt-0.5">
                {metrics?.bounds
                  ? `${metrics.bounds.width} × ${metrics.bounds.height} px`
                  : 'Measuring…'}
              </dd>
            </div>
            <div>
              <dt className="text-[#646A73]">Foreground Fill</dt>
              <dd
                data-testid="foreground-fill"
                className="font-mono tabular-nums text-[#181A1D] mt-0.5"
              >
                {metrics ? `${metrics.foregroundPercent}%` : '—'}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Export Controls */}
      <div className="pt-5 border-t border-[#ECECE8] flex flex-col sm:flex-row gap-2.5">
        <button
          type="button"
          onClick={onDownloadCutout}
          className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#2E4359] hover:bg-[#233446] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Download Cutout PNG</span>
        </button>

        <button
          type="button"
          onClick={onDownloadOriginal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-[#181A1D] bg-[#F4F4F2] hover:bg-[#E7E7E2] border border-[#DCDCD6] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
        >
          <span>Original Plate</span>
        </button>
      </div>
    </aside>
  );
}
