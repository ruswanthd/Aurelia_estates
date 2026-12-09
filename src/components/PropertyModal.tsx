import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Bath,
  BedDouble,
  Box,
  Building2,
  Calendar,
  Camera,
  CheckCircle2,
  MapPin,
  Maximize2,
  X,
} from 'lucide-react';
import { PropertyItem } from '../data/estates';
import { PropertyPreview3D } from './PropertyPreview3D';

interface PropertyModalProps {
  property: PropertyItem | null;
  onClose: () => void;
  onRequestDossier: (propertyTitle: string) => void;
  onLockScroll: (locked: boolean) => void;
}

export function PropertyModal({
  property,
  onClose,
  onRequestDossier,
  onLockScroll,
}: PropertyModalProps) {
  const [viewTab, setViewTab] = useState<'photo' | '3d'>('photo');
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setViewTab('photo');
  }, [property?.id]);

  useEffect(() => {
    if (!property) return;

    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    onLockScroll(true);
    requestAnimationFrame(() => closeBtnRef.current?.focus());

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      onLockScroll(false);
      lastFocusedRef.current?.focus();
    };
  }, [property, onClose, onLockScroll]);

  if (!property) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#09090b]/85 p-4 backdrop-blur-xl sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="property-modal-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90dvh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-white/15 bg-[#111116] shadow-[0_32px_100px_rgba(0,0,0,0.8)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Photography / Interactive 3D Model Segmented Toggle */}
        <div className="absolute left-4 top-4 z-20 inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#09090b]/85 p-1 backdrop-blur-md">
          <button
            type="button"
            onClick={() => setViewTab('photo')}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider transition-colors ${
              viewTab === 'photo'
                ? 'bg-[#d4af37] text-[#09090b]'
                : 'text-[#c4c4cc] hover:text-[#f5f2eb]'
            }`}
          >
            <Camera className="h-3.5 w-3.5" />
            <span>Photography</span>
          </button>
          <button
            type="button"
            onClick={() => setViewTab('3d')}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider transition-colors ${
              viewTab === '3d'
                ? 'bg-[#d4af37] text-[#09090b]'
                : 'text-[#c4c4cc] hover:text-[#f5f2eb]'
            }`}
          >
            <Box className="h-3.5 w-3.5" />
            <span>3D Maquette</span>
          </button>
        </div>

        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          aria-label="Close property details"
          className="absolute right-4 top-4 z-20 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-white/15 bg-[#09090b]/80 text-[#f5f2eb] backdrop-blur-md transition-colors hover:border-[#d4af37] hover:text-[#d4af37]"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Visual Showcase Stage */}
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#09090b]">
          {viewTab === 'photo' ? (
            <img
              src={property.image}
              alt={property.title}
              className="h-full w-full object-cover"
            />
          ) : (
            <PropertyPreview3D category={property.category} />
          )}

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111116] via-[#111116]/20 to-transparent" />
          <div className="pointer-events-none absolute bottom-5 left-6 right-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-block rounded-full border border-[#d4af37]/45 bg-[#09090b]/80 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#ebd38d]">
                {viewTab === '3d'
                  ? 'Interactive 3D Maquette · Drag to Orbit'
                  : property.status}
              </span>
              <h3
                id="property-modal-title"
                className="font-serif-display mt-2 text-3xl font-medium text-[#f5f2eb] sm:text-4xl"
              >
                {property.title}
              </h3>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-[#d4d4d8]">
                <MapPin className="h-4 w-4 text-[#d4af37]" />
                <span>
                  {property.location}, {property.country}
                </span>
              </p>
            </div>

            <div className="text-left sm:text-right">
              <span className="block text-[10px] uppercase tracking-[0.22em] text-[#a1a1aa]">
                Guide Valuation
              </span>
              <span className="font-serif-display text-3xl font-semibold text-[#ebd38d] tabular-nums">
                {property.price}
              </span>
            </div>
          </div>
        </div>

        {/* Details Body */}
        <div className="space-y-8 p-6 sm:p-8">
          <div className="grid grid-cols-2 gap-4 rounded-xl border border-white/10 bg-[#09090b]/70 p-4 sm:grid-cols-5">
            <div className="flex flex-col gap-1">
              <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-[#71717a]">
                <BedDouble className="h-3.5 w-3.5 text-[#d4af37]" /> Bedrooms
              </span>
              <span className="text-sm font-semibold text-[#f5f2eb] tabular-nums">
                {property.beds} Suites
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-[#71717a]">
                <Bath className="h-3.5 w-3.5 text-[#d4af37]" /> Bathrooms
              </span>
              <span className="text-sm font-semibold text-[#f5f2eb] tabular-nums">
                {property.baths} Full
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-[#71717a]">
                <Maximize2 className="h-3.5 w-3.5 text-[#d4af37]" /> Interior
              </span>
              <span className="text-sm font-semibold text-[#f5f2eb] tabular-nums">
                {property.areaSqFt} Sq.Ft.
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-[#71717a]">
                <Building2 className="h-3.5 w-3.5 text-[#d4af37]" /> Architect
              </span>
              <span className="truncate text-sm font-semibold text-[#f5f2eb]">
                {property.architect}
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-[#71717a]">
                <Calendar className="h-3.5 w-3.5 text-[#d4af37]" /> Completed
              </span>
              <span className="text-sm font-semibold text-[#f5f2eb] tabular-nums">
                {property.year}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
            <div className="space-y-3 md:col-span-6">
              <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#d4af37]">
                Architectural Narrative
              </h4>
              <p className="text-sm leading-relaxed text-[#c4c4cc] sm:text-base">
                {property.description}
              </p>
            </div>

            <div className="space-y-3 md:col-span-6">
              <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#d4af37]">
                Signature Specifications
              </h4>
              <ul className="space-y-2.5">
                {property.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-[#e4e4e7]"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#d4af37]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
            <p className="text-xs text-[#71717a]">
              Private floorplans, engineering dossiers, and discreet viewings available
              upon qualification.
            </p>
            <button
              type="button"
              onClick={() => onRequestDossier(property.title)}
              className="btn-sweep btn-sweep-gold inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#d4af37] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#09090b]"
            >
              <span>Request Private Dossier</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
