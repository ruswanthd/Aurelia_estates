import { ArrowUpRight, Bath, BedDouble, MapPin, Maximize2 } from 'lucide-react';
import { PropertyItem } from '../data/estates';

interface PropertyCard3DProps {
  property: PropertyItem;
  onInspect: (property: PropertyItem) => void;
}

export function PropertyCard3D({ property, onInspect }: PropertyCard3DProps) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#111116] shadow-[0_20px_50px_rgba(0,0,0,0.45)] transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1.5 hover:border-[#d4af37]/50 hover:shadow-[0_28px_70px_rgba(212,175,55,0.14)]">
      {/* Image Hover Zoom (scale 1.08 over 1.1s) */}
      <div className="img-zoom-wrap relative aspect-[16/10] w-full bg-[#09090b]">
        <img
          src={property.image}
          alt={`${property.title} in ${property.location}`}
          decoding="async"
          loading="lazy"
          className="h-full w-full object-cover"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111116] via-[#111116]/20 to-transparent" />

        <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
          <span className="rounded-full border border-white/15 bg-[#09090b]/75 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#f5f2eb] backdrop-blur-md">
            {property.category}
          </span>
          <span className="rounded-full border border-[#d4af37]/45 bg-[#09090b]/80 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#ebd38d] backdrop-blur-md">
            {property.status}
          </span>
        </div>

        <div className="absolute bottom-3 left-4 flex items-center gap-1.5 text-xs font-medium text-[#e4e4e7]">
          <MapPin className="h-3.5 w-3.5 text-[#d4af37]" />
          <span>
            {property.location}, {property.country}
          </span>
        </div>
      </div>

      {/* Aligned Card Body */}
      <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
        <div>
          <h3 className="font-serif-display text-2xl font-medium leading-tight text-[#f5f2eb] transition-colors group-hover:text-[#ebd38d]">
            {property.title}
          </h3>
          <p className="mt-1 text-xs font-medium tracking-wide text-[#a1a1aa]">
            {property.subtitle}
          </p>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="font-serif-display text-2xl font-semibold tracking-tight text-[#ebd38d] tabular-nums">
              {property.price}
            </span>
            <span className="text-[11px] uppercase tracking-[0.16em] text-[#71717a]">
              {property.year}
            </span>
          </div>
        </div>

        <div className="mt-6 space-y-5">
          <div className="grid grid-cols-3 divide-x divide-white/10 rounded-xl border border-white/8 bg-[#09090b]/60 py-3">
            <div className="flex flex-col items-center justify-center px-2 text-center">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#f5f2eb] tabular-nums">
                <BedDouble className="h-3.5 w-3.5 text-[#d4af37]" />
                <span>{property.beds}</span>
              </div>
              <span className="mt-0.5 text-[10px] uppercase tracking-widest text-[#71717a]">
                Beds
              </span>
            </div>

            <div className="flex flex-col items-center justify-center px-2 text-center">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#f5f2eb] tabular-nums">
                <Bath className="h-3.5 w-3.5 text-[#d4af37]" />
                <span>{property.baths}</span>
              </div>
              <span className="mt-0.5 text-[10px] uppercase tracking-widest text-[#71717a]">
                Baths
              </span>
            </div>

            <div className="flex flex-col items-center justify-center px-2 text-center">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#f5f2eb] tabular-nums">
                <Maximize2 className="h-3.5 w-3.5 text-[#d4af37]" />
                <span>{property.areaSqFt}</span>
              </div>
              <span className="mt-0.5 text-[10px] uppercase tracking-widest text-[#71717a]">
                Sq.Ft.
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onInspect(property)}
            className="btn-sweep flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.03] px-4 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#f5f2eb]"
          >
            <span>Inspect Residence</span>
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
