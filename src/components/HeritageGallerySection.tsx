import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { CHURCH_IMAGES } from '../data/defaultChurch';
import { EditorialArchRule } from './ModernOrnaments';

interface GalleryItem {
  id: string;
  src: string;
  title: string;
  subtitle: string;
  alt: string;
}

interface HeritageGallerySectionProps {
  churchName: string;
  foundedYear: string;
}

export const HeritageGallerySection: React.FC<HeritageGallerySectionProps> = ({
  churchName,
  foundedYear,
}) => {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const galleryItems: GalleryItem[] = [
    {
      id: 'gal-front-white',
      src: CHURCH_IMAGES.churchFrontWhite,
      title: 'Church Entrance · Athinilam',
      subtitle: `Serving church families in worship and prayer since ${foundedYear}`,
      alt: `${churchName} front entrance`,
    },
    {
      id: 'gal-facade-angle',
      src: CHURCH_IMAGES.churchFacadeAngle,
      title: 'Malayalam Church Facade',
      subtitle: 'മലങ്കര ക്രിസ്ത്യൻ ചർച്ച്, അത്തിനിലം',
      alt: `${churchName} facade showing Malayalam church signboard`,
    },
    {
      id: 'gal-facade-front',
      src: CHURCH_IMAGES.churchFacadeFront,
      title: 'Church Exterior & Courtyard',
      subtitle: 'Place of Sunday gathering and fellowship',
      alt: `${churchName} front view in Athinilam`,
    },
    {
      id: 'gal-sunday-worship',
      src: CHURCH_IMAGES.eventWorship,
      title: 'Sunday Morning Praise & Word',
      subtitle: 'Every Sunday · 8:30 AM – 11:30 AM IST',
      alt: 'Sunday morning Pentecostal worship gathering',
    },
    {
      id: 'gal-cottage-fellowship',
      src: CHURCH_IMAGES.eventStudy,
      title: 'Wednesday Cottage Prayer Homes',
      subtitle: 'Midweek fellowship across 35 church families',
      alt: 'Midweek home cottage prayer and Bible study fellowship',
    },
  ];

  useEffect(() => {
    if (activeIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveIndex(null);
      } else if (e.key === 'ArrowRight') {
        setActiveIndex((prev) =>
          prev === null ? 0 : (prev + 1) % galleryItems.length
        );
      } else if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev === null
            ? 0
            : (prev - 1 + galleryItems.length) % galleryItems.length
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [activeIndex, galleryItems.length]);

  const activePhoto = activeIndex !== null ? galleryItems[activeIndex] : null;

  return (
    <section
      id="gallery"
      className="relative scroll-mt-20 bg-transparent pt-6 lg:pt-10 pb-8 lg:pb-12 overflow-hidden"
    >
      <div className="max-w-6xl mx-auto px-6 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[#6B4C2E] font-semibold mb-2">
              Faithful Since {foundedYear}
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[40px] font-normal text-[#1A1D2E]">
              Church & Heritage Gallery
            </h2>
          </div>
          <p className="text-base md:text-sm text-[#252A3D] max-w-md">
            Glimpses of our church in Athinilam, Sunday worship life, and midweek family fellowship.
          </p>
        </div>

        {/* Balanced Bento Gallery Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          {galleryItems.map((item, idx) => {
            const isTopRow = idx < 2;
            const spanClass = isTopRow
              ? idx === 0
                ? 'md:col-span-7 aspect-[16/10] md:aspect-auto md:h-[340px]'
                : 'md:col-span-5 aspect-[16/10] md:aspect-auto md:h-[340px]'
              : 'md:col-span-4 aspect-[4/3]';

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`View photo: ${item.title}`}
                className={`group relative ${spanClass} w-full overflow-hidden rounded-3xl bg-gradient-to-br from-[#2B231C] to-[#171310] border border-[#E5DDD0] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A07850] shadow-xs`}
              >
                <img
                  src={item.src}
                  alt={item.alt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#14100D]/85 via-[#14100D]/20 to-transparent opacity-90 group-hover:opacity-100 transition-opacity"
                />

                <span className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-black/45 backdrop-blur-md border border-white/20 text-white flex items-center justify-center opacity-90 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-200">
                  <Expand className="w-4 h-4" aria-hidden="true" />
                </span>

                <div className="absolute bottom-4 left-5 right-5 text-white">
                  <p className="font-serif text-xl sm:text-[22px] leading-snug">
                    {item.title}
                  </p>
                  <p className="text-xs text-white/80 mt-0.5 truncate">
                    {item.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        <EditorialArchRule className="mt-16" />
      </div>

      {/* Accessible Lightbox Dialog */}
      {activePhoto && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
          onClick={() => setActiveIndex(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-[#171310] border border-white/15 rounded-3xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              aria-label="Close gallery preview"
              className="absolute top-3 right-3 sm:top-4 sm:right-4 z-10 w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-black/60 hover:bg-black/80 text-white border border-white/20 flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>

            <div className="relative aspect-[16/10] w-full bg-gradient-to-br from-[#2B231C] to-[#14110F]">
              <img
                src={activePhoto.src}
                alt={activePhoto.alt}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </div>

            <div className="px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-white/10 text-white">
              <div className="min-w-0">
                <p className="font-serif text-xl truncate">{activePhoto.title}</p>
                <p className="text-xs text-white/75 truncate">{activePhoto.subtitle}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                <button
                  type="button"
                  aria-label="Previous photo"
                  onClick={() =>
                    setActiveIndex(
                      (activeIndex - 1 + galleryItems.length) % galleryItems.length
                    )
                  }
                  className="w-11 h-11 md:w-9 md:h-9 min-w-[44px] min-h-[44px] md:min-w-0 md:min-h-0 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                </button>
                <span className="text-xs text-white/70 tabular-nums px-1">
                  {activeIndex + 1} / {galleryItems.length}
                </span>
                <button
                  type="button"
                  aria-label="Next photo"
                  onClick={() =>
                    setActiveIndex((activeIndex + 1) % galleryItems.length)
                  }
                  className="w-11 h-11 md:w-9 md:h-9 min-w-[44px] min-h-[44px] md:min-w-0 md:min-h-0 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
