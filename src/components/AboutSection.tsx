import { Award, Compass, KeyRound, ShieldCheck } from 'lucide-react';

const PILLARS = [
  {
    icon: Compass,
    code: '01',
    title: 'Bespoke Architectural Curation',
    desc: 'Every property in our portfolio is vetted for structural provenance, natural light choreography, and enduring materiality.',
  },
  {
    icon: KeyRound,
    code: '02',
    title: 'Discreet Off-Market Mandates',
    desc: 'Over 65% of our landmark transactions occur privately between verified principals prior to public dossier release.',
  },
  {
    icon: ShieldCheck,
    code: '03',
    title: 'Turnkey Global Concierge',
    desc: 'From cross-border acquisition structuring to bespoke art curation and smart-home commissioning, every detail is handled.',
  },
];

export function AboutSection() {
  return (
    <section
      id="about"
      className="relative overflow-hidden border-t border-white/10 bg-[#09090b] py-20 sm:py-24 lg:py-32"
    >
      <div className="pointer-events-none absolute inset-0 bg-arch-grid opacity-55" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Column: Clip-Path Reveal + Image Hover Zoom */}
          <div data-reveal className="lg:col-span-6">
            <div className="group relative rounded-2xl border border-white/12 bg-[#111116] p-3 shadow-[0_30px_80px_rgba(0,0,0,0.65)]">
              <div
                data-clip-reveal
                className="img-zoom-wrap relative aspect-[4/3] rounded-xl"
              >
                <img
                  src="images/sculptural-atrium.jpg"
                  alt="Hand-carved sculptural travertine spiral staircase inside an Aurelia residence"
                  decoding="async"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090b]/85 via-transparent to-transparent" />
              </div>

              {/* Top Coordinate Chip */}
              <div className="pointer-events-none absolute left-6 top-6 rounded-full border border-white/15 bg-[#09090b]/80 px-3.5 py-1.5 backdrop-blur-md">
                <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#ebd38d] tabular-nums">
                  28.6001° N · 77.2194° E
                </span>
              </div>

              {/* Bottom Overlay */}
              <div className="pointer-events-none absolute inset-x-7 bottom-7 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.25em] text-[#d4af37]">
                    Private Atelier · Est. 2012
                  </span>
                  <p className="font-serif-display mt-1 text-2xl font-medium text-[#f5f2eb] drop-shadow-md">
                    Atrium Residence IX, New Delhi
                  </p>
                </div>

                <div className="glass-gold flex items-center gap-2 rounded-full px-3.5 py-1.5 shadow-lg">
                  <Award className="h-3.5 w-3.5 text-[#ebd38d]" />
                  <span className="text-[11px] font-semibold tracking-wider text-[#f5f2eb]">
                    Design Laureate 2026
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Heading Parallax + Focus-on-Scroll Pillars + Animated Counters */}
          <div className="space-y-8 lg:col-span-6">
            <div data-heading-parallax className="space-y-4">
              <div className="inline-flex items-center gap-3">
                <span className="h-[1px] w-8 bg-[#d4af37]" />
                <span className="text-xs font-semibold uppercase tracking-[0.24em] text-[#d4af37]">
                  Our Philosophy
                </span>
              </div>

              <h2 className="font-serif-display text-4xl font-medium leading-[1.08] tracking-tight text-[#f5f2eb] sm:text-5xl">
                Architecture Designed as <br />
                <span className="italic text-[#ebd38d]">Generational Legacy.</span>
              </h2>

              <p className="text-base leading-relaxed text-[#a1a1aa]">
                Founded across Mumbai, New Delhi, and Bengaluru, Aurelia Estates
                bridges museum-grade architectural brokerage with immersive spatial
                technology. We represent singular Indian residences where topography,
                light, and engineering converge without compromise.
              </p>
            </div>

            <div className="space-y-4">
              {PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.code}
                    data-focus-block
                    className="focus-block group flex items-start gap-4 rounded-xl border border-white/8 bg-[#111116]/70 p-5 hover:border-[#d4af37]/40 hover:bg-[#111116]"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#d4af37]/30 bg-[#d4af37]/10 text-[#d4af37] transition-colors duration-300 group-hover:bg-[#d4af37] group-hover:text-[#09090b]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-semibold tracking-wide text-[#f5f2eb] sm:text-base">
                          {pillar.title}
                        </h3>
                        <span className="text-[11px] font-medium tracking-[0.2em] text-[#71717a] tabular-nums">
                          {pillar.code}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#a1a1aa]">
                        {pillar.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div data-reveal className="grid grid-cols-3 gap-4 border-t border-white/10 pt-6">
              <div>
                <span
                  data-counter
                  data-counter-target="140"
                  data-counter-suffix="+"
                  className="font-serif-display block text-3xl font-semibold text-[#f5f2eb] tabular-nums"
                >
                  140+
                </span>
                <span className="mt-1 block text-[11px] uppercase tracking-[0.16em] text-[#71717a]">
                  Delivered Estates
                </span>
              </div>
              <div>
                <span
                  data-counter
                  data-counter-target="28"
                  className="font-serif-display block text-3xl font-semibold text-[#f5f2eb] tabular-nums"
                >
                  28
                </span>
                <span className="mt-1 block text-[11px] uppercase tracking-[0.16em] text-[#71717a]">
                  Partner Studios
                </span>
              </div>
              <div>
                <span
                  data-counter
                  data-counter-target="24"
                  data-counter-suffix="/7"
                  className="font-serif-display block text-3xl font-semibold text-[#ebd38d] tabular-nums"
                >
                  24/7
                </span>
                <span className="mt-1 block text-[11px] uppercase tracking-[0.16em] text-[#71717a]">
                  Private Advisory
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
