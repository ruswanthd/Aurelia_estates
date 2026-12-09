import { ArrowUp } from 'lucide-react';

interface FooterProps {
  onNavigate: (id: string) => void;
}

const FOOTER_LINKS = [
  { id: 'hero', label: 'Overview' },
  { id: 'about', label: 'Philosophy' },
  { id: 'properties', label: 'Residences' },
  { id: 'highlights', label: '3D Anatomy' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'contact', label: 'Enquire' },
];

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-white/10 bg-[#060608] py-12 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
        <div className="flex flex-col items-start justify-between gap-8 border-b border-white/10 pb-10 md:flex-row md:items-center">
          <div>
            <span className="font-serif-display block text-2xl font-semibold tracking-[0.16em] text-[#f5f2eb]">
              AURELIA ESTATES
            </span>
            <p className="mt-1.5 text-xs tracking-[0.2em] text-[#71717a] uppercase">
              Living Sculptures · Mumbai · New Delhi · Bengaluru
            </p>
          </div>

          <nav className="flex flex-wrap items-center gap-6" aria-label="Footer Navigation">
            {FOOTER_LINKS.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(link.id);
                }}
                className="link-hover min-h-[44px] text-xs font-medium uppercase tracking-[0.16em] text-[#a1a1aa]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <button
            type="button"
            data-magnetic
            onClick={() => onNavigate('hero')}
            aria-label="Scroll back to top"
            className="btn-sweep inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-white/15 bg-[#111116] text-[#d4af37]"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-4 text-xs text-[#71717a] sm:flex-row sm:items-center">
          <p>© 2026 Aurelia Architectural Estates. All rights reserved.</p>
          <p>
            Interactive 3D Real Estate Experience · Crafted with WebGL &amp; Precision
            Design
          </p>
        </div>
      </div>
    </footer>
  );
}
