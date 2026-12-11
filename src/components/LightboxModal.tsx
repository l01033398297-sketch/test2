import { useEffect } from 'react';
import { Download, X } from 'lucide-react';
import type { CharacterPlate } from '../data/characterPlates';

interface LightboxModalProps {
  plate: CharacterPlate | null;
  onClose: () => void;
  onDownloadOriginal: () => void;
}

export function LightboxModal({
  plate,
  onClose,
  onDownloadOriginal,
}: LightboxModalProps) {
  useEffect(() => {
    if (!plate) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [plate, onClose]);

  if (!plate) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${plate.title} fullscreen view`}
      className="fixed inset-0 z-50 bg-[#121417]/94 backdrop-blur-xs flex flex-col"
    >
      <div className="px-5 sm:px-8 h-16 flex items-center justify-between gap-4 border-b border-white/10">
        <div className="min-w-0">
          <p className="font-display text-lg font-semibold text-white truncate">
            {plate.title}
          </p>
          <p className="text-xs text-white/65 truncate">
            Plate {plate.index} · {plate.specs.pose} · {plate.specs.ground}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onDownloadOriginal}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-white bg-white/12 hover:bg-white/20 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Download Plate</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close fullscreen view"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-white/12 hover:bg-white/22 text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        className="flex-1 overflow-auto flex items-center justify-center p-6 sm:p-10"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <img
          src={plate.src}
          alt={plate.alt}
          referrerPolicy="no-referrer"
          className="max-h-[82vh] max-w-[92vw] w-auto h-auto object-contain rounded-lg shadow-2xl bg-[#B8B8B8]"
        />
      </div>
    </div>
  );
}
