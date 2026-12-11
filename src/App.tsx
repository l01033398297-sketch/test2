import { useCallback, useRef, useState } from 'react';
import {
  CHARACTER_PLATES,
  type CharacterPlate,
} from './data/characterPlates';
import { TopBar } from './components/TopBar';
import {
  CharacterStage,
  type CanvasMetrics,
  type StageBackdrop,
} from './components/CharacterStage';
import { StudioControls } from './components/StudioControls';
import { StudyGallery } from './components/StudyGallery';
import { PaletteAndNotes } from './components/PaletteAndNotes';
import { LightboxModal } from './components/LightboxModal';

function triggerCanvasDownload(canvas: HTMLCanvasElement | null, filename: string) {
  if (!canvas) return;
  const link = document.createElement('a');
  link.download = filename;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export default function App() {
  const [activePlate, setActivePlate] = useState<CharacterPlate>(CHARACTER_PLATES[0]);
  const [backdrop, setBackdrop] = useState<StageBackdrop>('original');
  const [tolerance, setTolerance] = useState<number>(CHARACTER_PLATES[0].defaultTolerance);
  const [feather, setFeather] = useState<number>(10);
  const [trimOnExport, setTrimOnExport] = useState<boolean>(true);
  const [zoom, setZoom] = useState<number>(1);
  const [flipped, setFlipped] = useState<boolean>(false);
  const [showGrid, setShowGrid] = useState<boolean>(false);
  const [metrics, setMetrics] = useState<CanvasMetrics | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState<boolean>(false);

  const exportCanvasGetterRef = useRef<
    ((mode: 'cutout' | 'original', trim: boolean) => HTMLCanvasElement | null) | null
  >(null);

  const handleMetricsReady = useCallback((nextMetrics: CanvasMetrics) => {
    setMetrics(nextMetrics);
  }, []);

  const handleCanvasReady = useCallback(
    (getter: (mode: 'cutout' | 'original', trim: boolean) => HTMLCanvasElement | null) => {
      exportCanvasGetterRef.current = getter;
    },
    []
  );

  const handleSelectPlate = useCallback((plate: CharacterPlate) => {
    setActivePlate(plate);
    setTolerance(plate.defaultTolerance);
    setZoom(1);
    setFlipped(false);
    if (!plate.showProportionGuide) {
      setShowGrid(false);
    }
    if (window.scrollY > 260) {
      document.getElementById('stage')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleResetControls = useCallback(() => {
    setBackdrop('original');
    setTolerance(activePlate.defaultTolerance);
    setFeather(10);
    setZoom(1);
    setFlipped(false);
    setShowGrid(false);
    setTrimOnExport(true);
  }, [activePlate.defaultTolerance]);

  const handleDownloadCutout = useCallback(() => {
    const canvas = exportCanvasGetterRef.current?.('cutout', trimOnExport) ?? null;
    const suffix = backdrop === 'silhouette' ? 'silhouette' : 'cutout';
    triggerCanvasDownload(canvas, `inmate64-${activePlate.id}-${suffix}.png`);
  }, [activePlate.id, backdrop, trimOnExport]);

  const handleDownloadOriginal = useCallback(() => {
    const canvas = exportCanvasGetterRef.current?.('original', false) ?? null;
    triggerCanvasDownload(canvas, `inmate64-${activePlate.id}-flat-B8B8B8.png`);
  }, [activePlate.id]);

  const handleDownloadPrimary = useCallback(() => {
    if (backdrop === 'original') {
      handleDownloadOriginal();
    } else {
      handleDownloadCutout();
    }
  }, [backdrop, handleDownloadCutout, handleDownloadOriginal]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F4F2] text-[#181A1D]">
      <TopBar
        onDownloadPrimary={handleDownloadPrimary}
        downloadLabel={backdrop === 'original' ? 'Download PNG' : 'Export Cutout'}
      />

      <main className="flex-1 w-full max-w-[1320px] mx-auto px-5 sm:px-6 lg:px-10 py-8 sm:py-10 space-y-14 sm:space-y-16">
        {/* Hero Split: Focal Character Plate + Studio Inspector */}
        <section
          id="stage"
          aria-label="Interactive Character Stage"
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch"
        >
          <div className="lg:col-span-7 flex flex-col">
            <CharacterStage
              plate={activePlate}
              backdrop={backdrop}
              tolerance={tolerance}
              feather={feather}
              zoom={zoom}
              flipped={flipped}
              showGrid={showGrid}
              onZoomChange={setZoom}
              onToggleFlip={() => setFlipped((prev) => !prev)}
              onToggleGrid={() => setShowGrid((prev) => !prev)}
              onOpenLightbox={() => setLightboxOpen(true)}
              onMetricsReady={handleMetricsReady}
              onCanvasReady={handleCanvasReady}
            />
          </div>

          <div className="lg:col-span-5 flex flex-col">
            <StudioControls
              plate={activePlate}
              backdrop={backdrop}
              tolerance={tolerance}
              feather={feather}
              trimOnExport={trimOnExport}
              metrics={metrics}
              onBackdropChange={setBackdrop}
              onToleranceChange={setTolerance}
              onFeatherChange={setFeather}
              onTrimChange={setTrimOnExport}
              onResetControls={handleResetControls}
              onDownloadCutout={handleDownloadCutout}
              onDownloadOriginal={handleDownloadOriginal}
            />
          </div>
        </section>

        {/* Companion Study Plates */}
        <StudyGallery
          plates={CHARACTER_PLATES}
          activePlateId={activePlate.id}
          onSelectPlate={handleSelectPlate}
        />

        {/* Desaturated Palette Swatches & Art Direction Notes */}
        <PaletteAndNotes />
      </main>

      <footer className="mt-16 border-t border-[#E2E2DE] bg-[#EEEEEA]">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-6 lg:px-10 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#5A6068]">
          <p className="font-medium text-[#181A1D]">
            Inmate #64 · Original 1960s Gothic Cartoon Character Design Folio
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <a href="#stage" className="hover:text-[#181A1D] transition-colors">
              Stage
            </a>
            <a href="#studies" className="hover:text-[#181A1D] transition-colors">
              Studies
            </a>
            <a href="#palette" className="hover:text-[#181A1D] transition-colors">
              Palette
            </a>
            <a href="#specs" className="hover:text-[#181A1D] transition-colors">
              Specs
            </a>
          </div>
        </div>
      </footer>

      <LightboxModal
        plate={lightboxOpen ? activePlate : null}
        onClose={() => setLightboxOpen(false)}
        onDownloadOriginal={handleDownloadOriginal}
      />
    </div>
  );
}
