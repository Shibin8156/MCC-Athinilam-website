import React from 'react';
import { ChurchConfig } from '../types/church';
import { CHURCH_IMAGES } from '../data/defaultChurch';

interface HeroSectionProps {
  church: ChurchConfig;
  onPlanVisit: () => void;
  onWatchOnline: () => void;
  onOpenLocation: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  church,
  onPlanVisit,
  onWatchOnline,
  onOpenLocation,
}) => {
  const sundayWorship = church.services[0]?.time || '8:30 AM – 11:30 AM';
  const sundaySchool = church.services[1]?.time || '11:45 AM – 12:30 PM';

  return (
    <section id="top" className="relative bg-[#1B1510]">
      {/* Full-bleed Sanctuary Hero Stage */}
      <div className="relative min-h-[600px] sm:min-h-[680px] lg:min-h-[770px] flex items-center overflow-hidden">
        <img
          src={CHURCH_IMAGES.heroSanctuary}
          alt={`${church.churchName} sanctuary with open Bible on wooden lectern`}
          className="absolute inset-0 w-full h-full object-cover object-center"
        />

        {/* Editorial Contrast Scrims (Preserves right-side pulpit & palms while ensuring WCAG AA contrast on left copy) */}
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#140F0B]/88 via-[#140F0B]/62 to-[#140F0B]/20"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#140F0B]/60 via-transparent to-[#140F0B]/55"
          aria-hidden="true"
        />

        <div className="relative z-10 w-full max-w-7xl mx-auto px-6 lg:px-10 pt-28 pb-20 lg:pt-32 lg:pb-24">
          <div className="max-w-2xl">
            <p className="text-[11px] sm:text-xs uppercase tracking-[0.18em] text-[#D8B48A] font-medium mb-4">
              {church.churchName}
              <span aria-hidden="true" className="mx-2 text-[#A07850]">·</span>
              <span>Pentecostal Church · Est. {church.foundedYear}</span>
            </p>

            <h1 className="font-serif text-4xl sm:text-6xl lg:text-[66px] leading-[1.06] font-normal text-white tracking-tight text-balance max-w-lg">
              {church.heroTitlePrefix}{' '}
              <span className="italic font-normal text-white">
                {church.heroTitleItalic}
              </span>
            </h1>

            <p className="mt-5 text-base sm:text-[17px] leading-relaxed text-white/88 max-w-lg font-normal">
              {church.heroSubtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={onPlanVisit}
                className="px-7 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-white bg-[#2E2218]/85 hover:bg-[#A07850] border border-[#B08962] rounded-full transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B48A]"
              >
                Plan a Visit
              </button>

              <button
                type="button"
                onClick={onWatchOnline}
                className="px-7 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-white bg-black/25 hover:bg-white/15 border border-white/45 rounded-full transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                Watch Online
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Institutional Operational Utility Ribbon */}
      <div className="bg-[#FAF8F4] border-b border-[#E5DFD6] text-[#231F1D]">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-3.5 flex items-center justify-center text-xs sm:text-[13px]">
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[#4A433E]">
            <span>
              <strong className="font-semibold text-[#231F1D]">Sunday Worship:</strong>{' '}
              <span className="tabular-nums">{sundayWorship}</span>
            </span>
            <span aria-hidden="true" className="hidden sm:inline text-[#B8AA99]">
              ·
            </span>
            <span>
              <strong className="font-semibold text-[#231F1D]">Sunday School:</strong>{' '}
              <span className="tabular-nums">{sundaySchool}</span>
            </span>
            <span aria-hidden="true" className="hidden sm:inline text-[#B8AA99]">
              /
            </span>
            <span>
              <strong className="font-semibold text-[#231F1D]">Pastor:</strong> Pr. Jose CM ({church.phone})
            </span>
            <span aria-hidden="true" className="hidden sm:inline text-[#B8AA99]">
              ·
            </span>
            <button
              type="button"
              onClick={onOpenLocation}
              className="font-semibold text-[#85613E] hover:text-[#231F1D] underline underline-offset-4 decoration-[#C7B9A5] transition-colors cursor-pointer"
            >
              Athinilam, Kerala (Map)
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
