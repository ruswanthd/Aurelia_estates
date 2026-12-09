import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Box, Layers, Pause, Play, Rotate3d, ScanLine } from 'lucide-react';
import { HIGHLIGHT_ZONES } from '../data/estates';
import { Anatomy3DCanvas, AnatomyViewMode } from './Anatomy3DCanvas';

gsap.registerPlugin(ScrollTrigger);

interface HighlightsSectionProps {
  reducedMotion: boolean;
}

export function HighlightsSection({ reducedMotion }: HighlightsSectionProps) {
  const [activeZoneId, setActiveZoneId] = useState<string>(HIGHLIGHT_ZONES[0].id);
  const [exploded, setExploded] = useState<boolean>(false);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [viewMode, setViewMode] = useState<AnatomyViewMode>('solid');
  const listRef = useRef<HTMLDivElement>(null);

  const activeZone =
    HIGHLIGHT_ZONES.find((z) => z.id === activeZoneId) ?? HIGHLIGHT_ZONES[0];

  // Scroll-driven camera focus only on side-by-side desktop layout (lg: 1024px+)
  // so mobile vertical scrolling past feature cards below the 3D stage never fights touch orbit
  useEffect(() => {
    if (reducedMotion || !listRef.current) return;
    if (window.innerWidth < 1024) return;

    const triggers: ScrollTrigger[] = [];
    const blocks = listRef.current.querySelectorAll<HTMLElement>('[data-zone-id]');

    blocks.forEach((block) => {
      const zoneId = block.dataset.zoneId;
      if (!zoneId) return;
      const st = ScrollTrigger.create({
        trigger: block,
        start: 'top 60%',
        end: 'bottom 60%',
        onEnter: () => setActiveZoneId(zoneId),
        onEnterBack: () => setActiveZoneId(zoneId),
      });
      triggers.push(st);
    });

    return () => triggers.forEach((t) => t.kill());
  }, [reducedMotion]);

  return (
    <section
      id="highlights"
      className="relative overflow-hidden border-t border-white/10 bg-[#09090b] py-20 sm:py-24 lg:py-32"
    >
      <div className="pointer-events-none absolute inset-0 bg-arch-grid opacity-45" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
        {/* Section Header */}
        <div className="mb-10 flex flex-col justify-between gap-6 lg:mb-14 lg:flex-row lg:items-end">
          <div data-heading-parallax className="max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-3">
              <span className="h-[1px] w-8 bg-[#d4af37]" />
              <span className="text-xs font-semibold uppercase tracking-[0.24em] text-[#d4af37]">
                Property Highlights &amp; 3D Anatomy
              </span>
            </div>
            <h2 className="font-serif-display text-4xl font-medium leading-[1.08] tracking-tight text-[#f5f2eb] sm:text-5xl">
              Engineered Precision in <span className="italic text-[#ebd38d]">Every Plane</span>
            </h2>
            <p className="text-base leading-relaxed text-[#a1a1aa]">
              Drag inside the 3D viewport to rotate 360°, toggle <strong>X-Ray Blueprint</strong>{' '}
              wireframe mode, separate structural tiers in Exploded View, or tap any
              numbered beacon to inspect signature amenities.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() =>
                setViewMode((prev) => (prev === 'solid' ? 'xray' : 'solid'))
              }
              className={`btn-sweep inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] ${
                viewMode === 'xray'
                  ? 'border-[#d4af37] bg-[#d4af37] text-[#09090b]'
                  : 'border-white/15 bg-[#111116] text-[#ebd38d]'
              }`}
            >
              {viewMode === 'xray' ? (
                <>
                  <Box className="h-4 w-4" />
                  <span>Solid Massing</span>
                </>
              ) : (
                <>
                  <ScanLine className="h-4 w-4" />
                  <span>X-Ray Blueprint</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setExploded((prev) => !prev)}
              className={`btn-sweep inline-flex min-h-[44px] items-center gap-2 rounded-full border px-5 py-2 text-xs font-semibold uppercase tracking-[0.14em] ${
                exploded
                  ? 'border-[#d4af37] bg-[#d4af37] text-[#09090b]'
                  : 'border-[#d4af37]/40 bg-[#111116] text-[#ebd38d]'
              }`}
            >
              <Layers className="h-4 w-4" />
              <span>{exploded ? 'Assemble Layers' : 'Explode 3D Layers'}</span>
            </button>

            <button
              type="button"
              onClick={() => setAutoRotate((prev) => !prev)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/15 bg-[#111116] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#e4e4e7] transition-colors hover:border-[#d4af37]/50"
            >
              {autoRotate ? (
                <>
                  <Pause className="h-3.5 w-3.5 text-[#d4af37]" />
                  <span>Pause Spin</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 text-[#d4af37]" />
                  <span>Auto Spin</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Aligned Split Grid */}
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          <div
            data-reveal
            className="relative flex flex-col overflow-hidden rounded-2xl border border-white/12 bg-gradient-to-b from-[#13131b] via-[#0c0c11] to-[#09090b] lg:col-span-7"
          >
            <div className="pointer-events-none absolute inset-x-4 top-4 z-10 flex items-center justify-between gap-2 sm:inset-x-5 sm:top-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#09090b]/75 px-3 py-1.5 text-[11px] font-medium tracking-wider text-[#c4c4cc] backdrop-blur-md">
                <Rotate3d className="h-3.5 w-3.5 text-[#d4af37]" />
                <span>Drag 360° inside model</span>
              </div>
              <span className="rounded-full border border-[#d4af37]/30 bg-[#09090b]/75 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#ebd38d] backdrop-blur-md">
                {viewMode === 'xray' ? 'Blueprint' : 'Solid'} ·{' '}
                {exploded ? 'Exploded' : 'Assembled'}
              </span>
            </div>

            <div className="relative h-[340px] sm:h-[430px] lg:flex-1 lg:min-h-[450px]">
              <Anatomy3DCanvas
                activeZoneId={activeZoneId}
                onSelectZone={(id) => {
                  setActiveZoneId(id);
                  setAutoRotate(false);
                }}
                exploded={exploded}
                autoRotate={autoRotate}
                viewMode={viewMode}
                reducedMotion={reducedMotion}
              />
            </div>

            <div className="border-t border-white/10 bg-[#09090b]/90 p-5 sm:px-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#d4af37]">
                    Zone {activeZone.code} · {activeZone.subtitle}
                  </span>
                  <h3 className="font-serif-display mt-0.5 text-2xl font-medium text-[#f5f2eb]">
                    {activeZone.title}
                  </h3>
                </div>
                <div className="rounded-xl border border-[#d4af37]/30 bg-[#d4af37]/10 px-4 py-2 text-right">
                  <span className="block text-[10px] uppercase tracking-[0.18em] text-[#a1a1aa]">
                    {activeZone.metricLabel}
                  </span>
                  <span className="font-serif-display text-xl font-semibold text-[#ebd38d] tabular-nums">
                    {activeZone.metricValue}
                  </span>
                </div>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-[#a1a1aa]">
                {activeZone.description}
              </p>
            </div>
          </div>

          {/* Right Column: Focus-on-Scroll Feature Blocks */}
          <div ref={listRef} className="flex flex-col justify-between gap-3 lg:col-span-5">
            {HIGHLIGHT_ZONES.map((zone) => {
              const active = zone.id === activeZoneId;
              return (
                <button
                  key={zone.id}
                  type="button"
                  data-focus-block
                  data-zone-id={zone.id}
                  onClick={() => {
                    setActiveZoneId(zone.id);
                    setAutoRotate(false);
                  }}
                  className={`focus-block group flex min-h-[72px] w-full items-center justify-between gap-4 rounded-xl border p-4 text-left sm:p-5 ${
                    active
                      ? 'on border-[#d4af37]/70 bg-gradient-to-r from-[#d4af37]/14 to-[#111116] shadow-[0_12px_32px_rgba(212,175,55,0.12)]'
                      : 'border-white/8 bg-[#111116]/65 hover:border-white/25 hover:bg-[#111116]'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border text-xs font-semibold tracking-wider tabular-nums transition-colors ${
                        active
                          ? 'border-[#d4af37] bg-[#d4af37] text-[#09090b]'
                          : 'border-white/12 bg-[#09090b] text-[#d4af37] group-hover:border-[#d4af37]/50'
                      }`}
                    >
                      {zone.code}
                    </span>
                    <div className="min-w-0">
                      <h4 className="truncate text-sm font-semibold tracking-wide text-[#f5f2eb] sm:text-base">
                        {zone.title}
                      </h4>
                      <p className="truncate text-xs text-[#a1a1aa]">{zone.subtitle}</p>
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <span className="block text-xs font-semibold text-[#ebd38d] tabular-nums">
                      {zone.metricValue}
                    </span>
                    <span className="block text-[10px] uppercase tracking-wider text-[#71717a]">
                      {zone.metricLabel}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
