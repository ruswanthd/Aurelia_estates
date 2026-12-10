import { useState } from 'react';
import {
  ArrowDownRight,
  Camera,
  Compass,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Sun,
  Sunset,
} from 'lucide-react';
import { CameraPreset, HeroVilla3D, LightingMood } from './HeroVilla3D';

interface HeroSectionProps {
  onNavigate: (id: string) => void;
  reducedMotion: boolean;
}

const MOOD_OPTIONS: { id: LightingMood; label: string; icon: typeof Moon }[] = [
  { id: 'day', label: 'Day', icon: Sun },
  { id: 'dusk', label: 'Dusk', icon: Sunset },
  { id: 'night', label: 'Night', icon: Moon },
];

const CAMERA_ANGLE_OPTIONS: { id: CameraPreset; label: string }[] = [
  { id: 'aerial', label: 'Aerial' },
  { id: 'poolside', label: 'Poolside' },
  { id: 'cantilever', label: 'Cantilever' },
  { id: 'courtyard', label: 'Courtyard' },
];

const HERO_STATS = [
  {
    display: '₹3,400+ Cr',
    target: '3400',
    prefix: '₹',
    suffix: '+ Cr',
    decimals: '0',
    label: 'Curated Portfolio',
  },
  {
    display: '18',
    target: '18',
    prefix: '',
    suffix: '',
    decimals: '0',
    label: 'Iconic Estates',
  },
  {
    display: '8',
    target: '8',
    prefix: '',
    suffix: '',
    decimals: '0',
    label: 'Indian Destinations',
  },
  {
    display: '98%',
    target: '98',
    prefix: '',
    suffix: '%',
    decimals: '0',
    label: 'Private Retention',
  },
];

export function HeroSection({ onNavigate, reducedMotion }: HeroSectionProps) {
  const [mood, setMood] = useState<LightingMood>('dusk');
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('aerial');
  const [autoRotate, setAutoRotate] = useState(true);
  const [resetSignal, setResetSignal] = useState(0);

  return (
    <section
      id="hero"
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-[#09090b] pt-20 pb-8 sm:pt-24 lg:pt-28 lg:pb-10"
    >
      {/* 3D Villa Canvas: dedicated unobstructed stage on mobile/tablet; full-bleed background on desktop (lg:) */}
      <div className="relative h-[300px] w-full shrink-0 sm:h-[380px] lg:absolute lg:inset-0 lg:z-0 lg:h-full">
        <HeroVilla3D
          mood={mood}
          cameraPreset={cameraPreset}
          autoRotate={autoRotate}
          resetSignal={resetSignal}
          reducedMotion={reducedMotion}
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#09090b] to-transparent lg:hidden" />
        <div className="pointer-events-none absolute bottom-3 right-4 rounded-full border border-white/10 bg-[#09090b]/70 px-3 py-1 text-[10px] font-medium tracking-wider text-[#d4d4d8] backdrop-blur-md lg:hidden">
          Drag 360° to Orbit
        </div>
      </div>

      {/* Desktop Contrast Scrims (unchanged on desktop web view) */}
      <div className="pointer-events-none hidden bg-gradient-to-r from-[#09090b]/88 via-[#09090b]/30 to-transparent lg:absolute lg:inset-0 lg:z-[1] lg:block" />
      <div className="pointer-events-none hidden h-52 bg-gradient-to-t from-[#09090b] via-[#09090b]/70 to-transparent lg:absolute lg:inset-x-0 lg:bottom-0 lg:z-[1] lg:block" />

      {/* Main Content Grid */}
      <div className="relative z-10 mx-auto my-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-4 pt-3 pb-6 sm:px-8 lg:px-12 lg:py-8">
        <div className="pointer-events-none max-w-xl space-y-6">
          <div className="inline-flex items-center gap-2.5 rounded-full border border-[#d4af37]/35 bg-[#111116]/80 px-4 py-1.5 backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-[#d4af37] shadow-[0_0_8px_#d4af37]" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#ebd38d]">
              Real-Time WebGL Architecture · 2026
            </span>
          </div>

          {/* TEXT EFFECT 1: Split Headline into display:block spans rising from y: 46 */}
          <h1 className="font-serif-display text-[2.5rem] font-medium leading-[1.06] tracking-tight text-[#f5f2eb] sm:text-6xl lg:text-[4.5rem]">
            <span className="block overflow-hidden pb-1 pr-2">
              <span data-hero-line className="block">
                Living Sculptures
              </span>
            </span>
            <span className="block overflow-hidden pb-1.5 pr-2">
              <span data-hero-line className="block italic text-[#ebd38d]">
                Above the Horizon.
              </span>
            </span>
          </h1>

          <p className="max-w-md text-base leading-relaxed text-[#c4c4cc] sm:text-lg">
            India’s finest cliffside sanctuaries, sea-facing penthouses, and Himalayan
            estates crafted by visionary architects—experienced in real-time 3D.
          </p>

          {/* Dual Magnetic Sweep CTA Buttons (44px+ tap target) */}
          <div className="pointer-events-auto flex flex-wrap items-center gap-4 pt-2">
            <button
              type="button"
              data-magnetic
              onClick={() => onNavigate('properties')}
              className="btn-sweep btn-sweep-gold inline-flex min-h-[46px] items-center gap-2.5 rounded-full bg-[#d4af37] px-7 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#09090b] shadow-[0_8px_30px_rgba(212,175,55,0.28)]"
            >
              <span>Explore Residences</span>
              <ArrowDownRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              data-magnetic
              onClick={() => onNavigate('highlights')}
              className="btn-sweep inline-flex min-h-[46px] items-center gap-2.5 rounded-full border border-white/25 bg-[#111116]/75 px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#f5f2eb] backdrop-blur-md"
            >
              <Compass className="h-4 w-4 text-current" />
              <span>3D Property Anatomy</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Bar: Camera Presets + Day/Dusk/Night Toggle + Animated Counters */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-8 lg:px-12">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          {/* Camera Angle Presets */}
          <div className="glass-panel inline-flex flex-wrap items-center gap-1 rounded-full p-1">
            <span className="inline-flex items-center gap-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a1a1aa]">
              <Camera className="h-3.5 w-3.5 text-[#d4af37]" />
              <span className="hidden sm:inline">View</span>
            </span>
            {CAMERA_ANGLE_OPTIONS.map((cam) => {
              const active = cameraPreset === cam.id;
              return (
                <button
                  key={cam.id}
                  type="button"
                  onClick={() => setCameraPreset(cam.id)}
                  className={`min-h-[40px] rounded-full px-3 py-1.5 text-[11px] font-medium tracking-wide transition-all duration-300 ${
                    active
                      ? 'border border-[#d4af37]/40 bg-white/15 text-[#ebd38d]'
                      : 'text-[#a1a1aa] hover:text-[#f5f2eb]'
                  }`}
                >
                  {cam.label}
                </button>
              );
            })}
          </div>

          {/* Day / Dusk / Night Toggle & Orbit Controls */}
          <div className="glass-panel inline-flex flex-wrap items-center gap-1 rounded-full p-1">
            {MOOD_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const active = mood === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setMood(opt.id)}
                  className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-medium tracking-wide transition-all duration-300 ${
                    active
                      ? 'bg-[#d4af37] font-semibold text-[#09090b] shadow-sm'
                      : 'text-[#a1a1aa] hover:text-[#f5f2eb]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{opt.label}</span>
                </button>
              );
            })}

            <div className="mx-1 h-4 w-[1px] bg-white/15" />

            <button
              type="button"
              onClick={() => setAutoRotate((prev) => !prev)}
              aria-label={autoRotate ? 'Pause 3D rotation' : 'Play 3D rotation'}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium text-[#d4af37] transition-colors hover:bg-white/5"
            >
              {autoRotate ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{autoRotate ? 'Orbiting' : 'Paused'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setCameraPreset('aerial');
                setResetSignal((s) => s + 1);
              }}
              aria-label="Reset 3D camera angle"
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full text-[#a1a1aa] transition-colors hover:bg-white/10 hover:text-[#f5f2eb]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Aligned Architectural Stats Strip (Final values in HTML + Animated Counters) */}
        <div className="glass-panel grid grid-cols-2 divide-y divide-white/10 rounded-2xl sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          {HERO_STATS.map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col justify-center px-5 py-4 sm:px-6 sm:py-5"
            >
              <span
                data-counter
                data-counter-target={stat.target}
                data-counter-prefix={stat.prefix}
                data-counter-suffix={stat.suffix}
                data-counter-decimals={stat.decimals}
                className="font-serif-display text-2xl font-semibold tracking-tight text-[#f5f2eb] tabular-nums sm:text-3xl"
              >
                {stat.display}
              </span>
              <span className="mt-1 text-[11px] font-medium uppercase tracking-[0.18em] text-[#a1a1aa]">
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
