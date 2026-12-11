import type { CharacterPlate } from '../data/characterPlates';

interface StudyGalleryProps {
  plates: CharacterPlate[];
  activePlateId: string;
  onSelectPlate: (plate: CharacterPlate) => void;
}

export function StudyGallery({
  plates,
  activePlateId,
  onSelectPlate,
}: StudyGalleryProps) {
  return (
    <section
      id="studies"
      aria-labelledby="studies-heading"
      className="pt-14 sm:pt-16 border-t border-[#E2E2DE]"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-medium text-[#5A6068] mb-1.5">
            Character Design Sheet · 4 Isolated Plates
          </p>
          <h2
            id="studies-heading"
            className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#181A1D]"
          >
            Companion Studies &amp; Callouts
          </h2>
        </div>
        <p className="text-sm text-[#525860] max-w-md">
          Select any plate below to load it onto the interactive canvas stage for
          alpha keying, silhouette inspection, and PNG export.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {plates.map((plate) => {
          const isActive = plate.id === activePlateId;
          return (
            <button
              key={plate.id}
              type="button"
              onClick={() => onSelectPlate(plate)}
              aria-pressed={isActive}
              aria-label={`Inspect ${plate.title}`}
              className={`group text-left rounded-2xl overflow-hidden bg-white border transition-all duration-200 cursor-pointer flex flex-col focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E4359] ${
                isActive
                  ? 'border-[#2E4359] ring-1 ring-[#2E4359]'
                  : 'border-[#E2E2DE] hover:border-[#B6BBC2]'
              }`}
            >
              <div
                className="aspect-[4/3] w-full overflow-hidden flex items-center justify-center p-2"
                style={{ backgroundColor: plate.matteHex }}
              >
                <img
                  src={plate.src}
                  alt={plate.alt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain transition-transform duration-200 group-hover:scale-[1.03]"
                />
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-[#5A6068] mb-1">
                    <span className="font-mono text-[#2E4359] font-medium">
                      {plate.index}
                    </span>
                    <span className="truncate">
                      {plate.category} · {plate.aspectRatio}
                    </span>
                  </div>
                  <h3 className="font-display text-base font-semibold text-[#181A1D] leading-snug">
                    {plate.title}
                  </h3>
                </div>
                <p className="text-xs text-[#525860] leading-relaxed line-clamp-2">
                  {plate.subtitle}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
