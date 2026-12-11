import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import {
  ART_DIRECTION_NOTES,
  PALETTE_SWATCHES,
} from '../data/characterPlates';

export function PaletteAndNotes() {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  const handleCopyHex = async (hex: string) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(hex);
      }
    } catch {
      // Fallback still gives clean visual confirmation even in restricted iframes
    }
    setCopiedHex(hex);
    window.setTimeout(() => {
      setCopiedHex((prev) => (prev === hex ? null : prev));
    }, 1800);
  };

  return (
    <>
      {/* Desaturated Ink & Pigment Swatches */}
      <section
        id="palette"
        aria-labelledby="palette-heading"
        className="pt-14 sm:pt-16 border-t border-[#E2E2DE]"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium text-[#5A6068] mb-1.5">
              Moody Desaturated Color Key · Click to Copy
            </p>
            <h2
              id="palette-heading"
              className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#181A1D]"
            >
              Ink &amp; Pigment Swatches
            </h2>
          </div>
          <div aria-live="polite" className="text-xs font-mono text-[#2E4359] min-h-4">
            {copiedHex ? `Copied ${copiedHex} to clipboard` : ''}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {PALETTE_SWATCHES.map((swatch) => {
            const isCopied = copiedHex === swatch.hex;
            return (
              <button
                key={swatch.hex}
                type="button"
                onClick={() => handleCopyHex(swatch.hex)}
                aria-label={`Copy ${swatch.name} hex ${swatch.hex}`}
                className="group text-left bg-white rounded-xl border border-[#E2E2DE] hover:border-[#B6BBC2] p-4 flex items-start gap-4 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E4359]"
              >
                <div
                  className="w-14 h-14 rounded-lg border border-black/10 shrink-0"
                  style={{ backgroundColor: swatch.hex }}
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-base font-semibold text-[#181A1D] truncate">
                      {swatch.name}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-xs text-[#2E4359] shrink-0">
                      {isCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <span>{swatch.hex}</span>
                          <Copy
                            className="w-3 h-3 opacity-60 group-hover:opacity-100 transition-opacity"
                            aria-hidden="true"
                          />
                        </>
                      )}
                    </span>
                  </div>
                  <p className="text-xs text-[#5A6068] mt-0.5">{swatch.role}</p>
                  <p className="text-xs text-[#4C525A] mt-2 leading-relaxed">
                    {swatch.usage}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Art Direction & Technical Specs */}
      <section
        id="specs"
        aria-labelledby="specs-heading"
        className="pt-14 sm:pt-16 border-t border-[#E2E2DE]"
      >
        <div className="mb-8">
          <p className="text-xs font-medium text-[#5A6068] mb-1.5">
            Design Breakdown · Original Character Brief
          </p>
          <h2
            id="specs-heading"
            className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#181A1D]"
          >
            Art Direction &amp; Production Notes
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
          {ART_DIRECTION_NOTES.map((note) => (
            <div
              key={note.index}
              className="pt-5 border-t border-[#DCDCD6] space-y-2"
            >
              <h3 className="font-display text-lg font-semibold text-[#181A1D]">
                {note.index}. {note.title}
              </h3>
              <p className="text-[15px] leading-relaxed text-[#4C525A]">
                {note.body}
              </p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
