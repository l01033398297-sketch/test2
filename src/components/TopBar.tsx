import { Download } from 'lucide-react';

interface TopBarProps {
  onDownloadPrimary: () => void;
  downloadLabel: string;
}

export function TopBar({ onDownloadPrimary, downloadLabel }: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 bg-[#F4F4F2]/95 backdrop-blur-sm border-b border-[#E2E2DE]">
      <div className="max-w-[1320px] mx-auto px-5 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-8">
        <a
          href="#stage"
          className="font-display text-xl font-semibold tracking-tight text-[#181A1D] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2E4359]"
        >
          Inmate #64
        </a>

        <nav
          aria-label="Primary sections"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#525860]"
        >
          <a
            href="#stage"
            className="hover:text-[#181A1D] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#181A1D]"
          >
            Stage
          </a>
          <a
            href="#studies"
            className="hover:text-[#181A1D] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#181A1D]"
          >
            Studies
          </a>
          <a
            href="#palette"
            className="hover:text-[#181A1D] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#181A1D]"
          >
            Palette
          </a>
          <a
            href="#specs"
            className="hover:text-[#181A1D] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#181A1D]"
          >
            Specs
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onDownloadPrimary}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#2E4359] hover:bg-[#233446] active:bg-[#1B2836] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E4359]"
          >
            <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{downloadLabel}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
