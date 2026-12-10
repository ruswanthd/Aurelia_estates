import { useEffect, useState } from 'react';
import { ArrowUpRight, Database, Menu, X } from 'lucide-react';

interface NavbarProps {
  activeSection: string;
  scrollProgress: number;
  onNavigate: (id: string) => void;
  onOpenCms: () => void;
}

const NAV_LINKS = [
  { id: 'hero', label: 'Overview' },
  { id: 'about', label: 'Philosophy' },
  { id: 'properties', label: 'Residences' },
  { id: 'highlights', label: '3D Anatomy' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'contact', label: 'Enquire' },
];

export function Navbar({
  activeSection,
  scrollProgress,
  onNavigate,
  onOpenCms,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  /* =========================================================
     ACTION EFFECT 8: Navbar transparent at top, blur(14px) after 60px
     ========================================================= */
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 60);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNav = (id: string) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <>
      <header
        style={
          scrolled
            ? {
                backgroundColor: 'rgba(9, 9, 11, 0.78)',
                backdropFilter: 'blur(14px)',
                WebkitBackdropFilter: 'blur(14px)',
              }
            : { backgroundColor: 'transparent' }
        }
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          scrolled
            ? 'border-b border-white/10 py-3 shadow-[0_12px_40px_rgba(0,0,0,0.45)]'
            : 'py-4 sm:py-5'
        }`}
      >
        {/* 2px Accent Scroll Progress Bar */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-white/5">
          <div
            className="h-full bg-gradient-to-r from-[#d4af37]/50 via-[#ebd38d] to-[#d4af37] transition-[width] duration-150 ease-out"
            style={{ width: `${Math.min(100, Math.max(0, scrollProgress * 100))}%` }}
          />
        </div>

        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-8 lg:px-12">
          {/* Brand Crest */}
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              handleNav('hero');
            }}
            className="group flex min-h-[44px] items-center gap-3 text-left focus:outline-none"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#d4af37]/40 bg-[#111116]/90 transition-colors duration-300 group-hover:border-[#d4af37]">
              <svg
                viewBox="0 0 32 32"
                fill="none"
                className="h-5 w-5 text-[#d4af37] transition-transform duration-500 group-hover:scale-110"
                aria-hidden="true"
              >
                <path
                  d="M16 4L27 25H5L16 4Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
                <path
                  d="M16 11L21.5 22H10.5L16 11Z"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeOpacity="0.65"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <div className="leading-none">
              <span className="font-serif-display block text-xl font-semibold tracking-[0.16em] text-[#f5f2eb]">
                AURELIA
              </span>
              <span className="mt-0.5 block text-[10px] font-medium tracking-[0.34em] text-[#d4af37]">
                ESTATES
              </span>
            </div>
          </a>

          {/* Desktop Navigation with Link Hover + Smooth Anchor Scroll */}
          <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary Navigation">
            {NAV_LINKS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav(item.id);
                  }}
                  className={`link-hover min-h-[44px] text-xs font-medium uppercase tracking-[0.16em] ${
                    isActive ? 'is-active text-[#ebd38d]' : 'text-[#c4c4cc]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Desktop CTA + CMS Studio + Mobile Hamburger (44px min tap targets) */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenCms}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#e4e4e7] transition-colors hover:border-[#d4af37]/60 hover:text-[#ebd38d]"
            >
              <Database className="h-3.5 w-3.5 text-[#d4af37]" />
              <span className="hidden md:inline">CMS</span>
            </button>

            <a
              href="#contact"
              data-magnetic
              onClick={(e) => {
                e.preventDefault();
                handleNav('contact');
              }}
              className="btn-sweep hidden min-h-[44px] items-center gap-2 rounded-full border border-[#d4af37]/55 bg-[#d4af37]/10 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#ebd38d] sm:inline-flex"
            >
              <span>Private Viewing</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-white/15 bg-white/5 text-[#f5f2eb] transition-colors hover:border-[#d4af37]/60 lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Glassmorphic Drawer */}
      <div
        className={`fixed inset-0 z-40 bg-[#09090b]/95 backdrop-blur-2xl transition-all duration-300 lg:hidden ${
          mobileOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <div className="flex h-full flex-col justify-between px-5 pb-10 pt-28">
          <nav className="flex flex-col gap-2" aria-label="Mobile Navigation">
            {NAV_LINKS.map((item, idx) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav(item.id);
                  }}
                  className={`flex min-h-[52px] items-center justify-between border-b border-white/10 py-3 text-left transition-colors ${
                    isActive ? 'text-[#d4af37]' : 'text-[#f5f2eb]'
                  }`}
                >
                  <span className="font-serif-display text-3xl font-medium tracking-wide">
                    {item.label}
                  </span>
                  <span className="text-xs font-medium tracking-[0.2em] text-[#a1a1aa] tabular-nums">
                    0{idx + 1}
                  </span>
                </a>
              );
            })}
          </nav>

          <div className="space-y-3">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenCms();
              }}
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full border border-[#d4af37]/45 bg-[#111116] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#ebd38d]"
            >
              <Database className="h-4 w-4" />
              <span>Open CMS Studio</span>
            </button>
            <button
              type="button"
              onClick={() => handleNav('contact')}
              className="btn-sweep btn-sweep-gold flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#d4af37] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#09090b]"
            >
              <span>Schedule Private Consultation</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
            <p className="text-center text-xs tracking-widest text-[#71717a] uppercase">
              Mumbai · New Delhi · Bengaluru
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
