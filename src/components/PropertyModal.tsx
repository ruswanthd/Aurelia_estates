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
  ChevronLeft,
  ChevronRight,
  Images,
  MapPin,
  Maximize2,
  X,
} from 'lucide-react';
import { ProjectGalleryImage, PropertyItem } from '../data/estates';
import { fetchProjectById } from '../services/api';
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
  const [viewTab, setViewTab] = useState<'photo' | 'gallery' | '3d'>('photo');
  const [liveProperty, setLiveProperty] = useState<PropertyItem | null>(property);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [loadingGallery, setLoadingGallery] = useState(false);

  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setViewTab('photo');
    setGalleryIndex(0);
    setLiveProperty(property);

    if (!property) return;

    let cancelled = false;
    setLoadingGallery(true);
    fetchProjectById(property.id)
      .then((fresh) => {
        if (!cancelled) {
          setLiveProperty(fresh);
        }
      })
      .catch(() => {
        // Keep existing prop data if running static preview without backend
      })
      .finally(() => {
        if (!cancelled) setLoadingGallery(false);
      });

    return () => {
      cancelled = true;
    };
  }, [property]);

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

  const displayProp = liveProperty ?? property;
  const galleryImages: ProjectGalleryImage[] =
    displayProp.gallery && displayProp.gallery.length > 0
      ? displayProp.gallery
      : [
          {
            id: 0,
            projectId: displayProp.id,
            imageUrl: displayProp.image,
            caption: displayProp.subtitle,
          },
        ];

  const activeGalleryImg =
    galleryImages[Math.min(galleryIndex, galleryImages.length - 1)] ?? galleryImages[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#09090b]/85 p-4 backdrop-blur-xl sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="property-modal-title"
      onClick={onClose}
    >
      <div
        data-lenis-prevent
        className="relative max-h-[90dvh] w-full max-w-4xl overflow-y-auto overscroll-contain rounded-2xl border border-white/15 bg-[#111116] shadow-[0_32px_100px_rgba(0,0,0,0.8)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cover Photo / Project Gallery / Interactive 3D Model Segmented Toggle */}
        <div className="absolute left-4 top-4 z-20 inline-flex flex-wrap items-center gap-1 rounded-full border border-white/15 bg-[#09090b]/85 p-1 backdrop-blur-md">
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
            <span>Cover</span>
          </button>

          <button
            type="button"
            onClick={() => setViewTab('gallery')}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider transition-colors ${
              viewTab === 'gallery'
                ? 'bg-[#d4af37] text-[#09090b]'
                : 'text-[#c4c4cc] hover:text-[#f5f2eb]'
            }`}
          >
            <Images className="h-3.5 w-3.5" />
            <span>Gallery ({galleryImages.length})</span>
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
          {viewTab === 'photo' && (
            <img
              src={displayProp.image}
              alt={displayProp.title}
              className="h-full w-full object-cover"
            />
          )}

          {viewTab === 'gallery' && (
            <div className="relative h-full w-full">
              <img
                src={activeGalleryImg.imageUrl}
                alt={activeGalleryImg.caption || displayProp.title}
                className="h-full w-full object-cover transition-opacity duration-300"
              />
              {galleryImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setGalleryIndex(
                        (prev) => (prev - 1 + galleryImages.length) % galleryImages.length
                      )
                    }
                    aria-label="Previous project image"
                    className="absolute left-4 top-1/2 z-20 flex min-h-[44px] min-w-[44px] -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-[#09090b]/80 text-[#f5f2eb] backdrop-blur-md hover:border-[#d4af37]"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setGalleryIndex((prev) => (prev + 1) % galleryImages.length)
                    }
                    aria-label="Next project image"
                    className="absolute right-4 top-1/2 z-20 flex min-h-[44px] min-w-[44px] -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-[#09090b]/80 text-[#f5f2eb] backdrop-blur-md hover:border-[#d4af37]"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>
          )}

          {viewTab === '3d' && <PropertyPreview3D category={displayProp.category} />}

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111116] via-[#111116]/25 to-transparent" />
          <div className="pointer-events-none absolute bottom-5 left-6 right-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-block rounded-full border border-[#d4af37]/45 bg-[#09090b]/80 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#ebd38d]">
                {viewTab === '3d'
                  ? 'Interactive 3D Maquette · Drag to Orbit'
                  : viewTab === 'gallery'
                  ? `${activeGalleryImg.caption || 'Project Gallery'} (${galleryIndex + 1}/${galleryImages.length})`
                  : displayProp.status}
              </span>
              <h3
                id="property-modal-title"
                className="font-serif-display mt-2 text-3xl font-medium text-[#f5f2eb] sm:text-4xl"
              >
                {displayProp.title}
              </h3>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-[#d4d4d8]">
                <MapPin className="h-4 w-4 text-[#d4af37]" />
                <span>
                  {displayProp.location}, {displayProp.country}
                </span>
              </p>
            </div>

            <div className="text-left sm:text-right">
              <span className="block text-[10px] uppercase tracking-[0.22em] text-[#a1a1aa]">
                Guide Valuation
              </span>
              <span className="font-serif-display text-3xl font-semibold text-[#ebd38d] tabular-nums">
                {displayProp.price}
              </span>
            </div>
          </div>
        </div>

        {/* Project Gallery Strip */}
        <div className="border-b border-white/10 bg-[#0d0d12] px-6 py-4 sm:px-8">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#d4af37]">
              Residence Gallery ({galleryImages.length})
            </span>
            {loadingGallery && (
              <span className="text-[11px] text-[#71717a]">Syncing gallery...</span>
            )}
          </div>
          <div className="flex items-center gap-3 overflow-x-auto pb-1">
            {galleryImages.map((img, idx) => {
              const active = viewTab === 'gallery' && idx === galleryIndex;
              return (
                <button
                  key={`${img.id}-${idx}`}
                  type="button"
                  onClick={() => {
                    setGalleryIndex(idx);
                    setViewTab('gallery');
                  }}
                  className={`group relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border transition-all ${
                    active
                      ? 'border-[#d4af37] ring-2 ring-[#d4af37]/40'
                      : 'border-white/15 opacity-75 hover:opacity-100'
                  }`}
                  title={img.caption}
                >
                  <img
                    src={img.imageUrl}
                    alt={img.caption || displayProp.title}
                    className="h-full w-full object-cover"
                  />
                </button>
              );
            })}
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
                {displayProp.beds} Suites
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-[#71717a]">
                <Bath className="h-3.5 w-3.5 text-[#d4af37]" /> Bathrooms
              </span>
              <span className="text-sm font-semibold text-[#f5f2eb] tabular-nums">
                {displayProp.baths} Full
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-[#71717a]">
                <Maximize2 className="h-3.5 w-3.5 text-[#d4af37]" /> Interior
              </span>
              <span className="text-sm font-semibold text-[#f5f2eb] tabular-nums">
                {displayProp.areaSqFt} Sq.Ft.
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-[#71717a]">
                <Building2 className="h-3.5 w-3.5 text-[#d4af37]" /> Architect
              </span>
              <span className="truncate text-sm font-semibold text-[#f5f2eb]">
                {displayProp.architect}
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-[#71717a]">
                <Calendar className="h-3.5 w-3.5 text-[#d4af37]" /> Completed
              </span>
              <span className="text-sm font-semibold text-[#f5f2eb] tabular-nums">
                {displayProp.year}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
            <div className="space-y-3 md:col-span-6">
              <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#d4af37]">
                Architectural Narrative
              </h4>
              <p className="text-sm leading-relaxed text-[#c4c4cc] sm:text-base">
                {displayProp.description}
              </p>
            </div>

            <div className="space-y-3 md:col-span-6">
              <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#d4af37]">
                Signature Specifications
              </h4>
              {displayProp.highlights.length > 0 ? (
                <ul className="space-y-2.5">
                  {displayProp.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-[#e4e4e7]"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#d4af37]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-[#a1a1aa]">{displayProp.subtitle}</p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
            <p className="text-xs text-[#71717a]">
              Private floorplans, engineering dossiers, and discreet viewings available
              upon qualification.
            </p>
            <button
              type="button"
              onClick={() => onRequestDossier(displayProp.title)}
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
