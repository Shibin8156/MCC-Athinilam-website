import React from 'react';
import { ArrowRight, Play } from 'lucide-react';
import { ChurchConfig } from '../types/church';
import { CHURCH_IMAGES } from '../data/defaultChurch';
import { SectionCurveDivider } from './ModernOrnaments';

interface HeroSectionProps {
  church: ChurchConfig;
  onPlanVisit: () => void;
  onWatchOnline: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  church,
  onPlanVisit,
  onWatchOnline,
}) => {
  const sundayWorship = church.services[0]?.time || '8:30 AM – 11:30 AM';
  const sundaySchool = church.services[1]?.time || '11:45 AM – 12:30 PM';

  return (
    <section id="top" className="relative bg-white">
      {/* Full-bleed Church Hero Stage */}
      <div className="relative bg-[#1B1510] min-h-[610px] sm:min-h-[690px] lg:min-h-[780px] flex items-center overflow-hidden">
        <img
          src={CHURCH_IMAGES.heroSanctuary}
          alt={`${church.churchName} worship hall with open Bible on wooden lectern`}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center scale-[1.01]"
        />

        {/* Editorial Contrast Scrims */}
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#140F0B]/90 via-[#140F0B]/64 to-[#140F0B]/20"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#140F0B]/62 via-transparent to-[#140F0B]/65"
          aria-hidden="true"
        />
        {/* Subtle Warm Radial Glow */}
        <div
          className="absolute -left-24 top-1/3 w-[440px] h-[440px] rounded-full bg-[#A07850]/18 blur-3xl pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative z-10 w-full max-w-7xl mx-auto px-6 lg:px-10 pt-28 pb-28 lg:pt-32 lg:pb-32">
          <div className="max-w-2xl">
            <p className="text-[11px] sm:text-xs uppercase tracking-[0.18em] text-[#D8B48A] font-medium mb-4">
              {church.churchName}
              <span aria-hidden="true" className="mx-2 text-[#A07850]">·</span>
              <span>Pentecostal Church · Est. {church.foundedYear}</span>
            </p>

            <h1 className="font-serif text-4xl sm:text-6xl lg:text-[66px] leading-[1.06] font-normal text-white tracking-tight text-balance max-w-lg">
              {church.heroTitlePrefix}{' '}
              <span className="italic font-normal text-[#F0D9BD]">
                {church.heroTitleItalic}
              </span>
            </h1>

            <p className="mt-5 text-base sm:text-[17px] leading-relaxed text-white/88 max-w-lg font-normal">
              {church.heroSubtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onPlanVisit}
                className="group btn-modern btn-sheen inline-flex items-center gap-2.5 px-7 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-white bg-gradient-to-r from-[#A07850] to-[#85613E] border border-[#C6A077]/60 rounded-full whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B48A]"
              >
                <span>Plan a Visit</span>
                <ArrowRight
                  className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>

              <button
                type="button"
                onClick={onWatchOnline}
                className="group btn-modern inline-flex items-center gap-2.5 px-7 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-white bg-white/10 backdrop-blur-md hover:bg-white/20 border border-white/35 hover:border-white/65 rounded-full whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <Play
                  className="w-3.5 h-3.5 text-[#E5C69F] fill-current transition-transform duration-200 group-hover:scale-110"
                  aria-hidden="true"
                />
                <span>Watch Online</span>
              </button>
            </div>
          </div>
        </div>

        {/* Sculpted Architectural Arch Divider into Page Canvas */}
        <SectionCurveDivider
          fillClassName="text-white"
          variant="arch"
          className="absolute bottom-0 inset-x-0 z-10"
        />
      </div>

      {/* Modern Curved Institutional Utility Bar */}
      <div className="max-w-5xl mx-auto px-6 lg:px-10 -mt-5 sm:-mt-7 relative z-20">
        <div className="bg-[#FAF7F2]/95 backdrop-blur-md border border-[#E5DDD0] rounded-2xl shadow-[0_12px_32px_-16px_rgba(27,21,16,0.16)] px-5 sm:px-8 py-3.5 flex items-center justify-center text-xs sm:text-[13px]">
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-[#4A433E]">
            <span>
              <strong className="font-semibold text-[#231F1D]">Sunday Worship:</strong>{' '}
              <span className="tabular-nums">{sundayWorship}</span>
            </span>
            <span aria-hidden="true" className="hidden sm:inline text-[#C9BAA5]">
              ·
            </span>
            <span>
              <strong className="font-semibold text-[#231F1D]">Sunday School:</strong>{' '}
              <span className="tabular-nums">{sundaySchool}</span>
            </span>
            <span aria-hidden="true" className="hidden sm:inline text-[#C9BAA5]">
              ·
            </span>
            <span>
              <strong className="font-semibold text-[#231F1D]">Pastor:</strong> Pr. Jose CM ({church.phone})
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
