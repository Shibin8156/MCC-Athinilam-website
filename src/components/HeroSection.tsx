import React from 'react';
import { ArrowRight, BookOpen, Clock, Phone, Play } from 'lucide-react';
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
      <div className="relative bg-[#1B1510] min-h-[590px] sm:min-h-[660px] lg:min-h-[740px] flex items-center overflow-hidden">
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

        <div className="relative z-10 w-full max-w-7xl mx-auto px-6 lg:px-10 pt-24 pb-24 lg:pt-28 lg:pb-28">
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
          </div>
        </div>

        {/* Sculpted Architectural Arch Divider into Page Canvas */}
        <SectionCurveDivider
          fillClassName="text-white"
          variant="arch"
          className="absolute bottom-0 inset-x-0 z-10"
        />
      </div>

      {/* Redesigned 3-Column Architectural Worship & Pastoral Bar */}
      <div className="max-w-6xl mx-auto px-6 lg:px-10 -mt-8 sm:-mt-12 relative z-20">
        <div className="relative overflow-hidden bg-[#FAF7F2]/98 backdrop-blur-md border border-[#E2D8C8] rounded-3xl shadow-[0_22px_50px_-24px_rgba(27,21,16,0.2)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 inset-x-10 h-[1.5px] bg-gradient-to-r from-transparent via-[#A07850]/65 to-transparent"
          />

          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#E6DDD0]">
            {/* Column 1: Sunday Malayalam Worship */}
            <div className="px-6 py-5 sm:px-7 sm:py-6 flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-white border border-[#E4DACB] text-[#85613E] flex items-center justify-center shrink-0 shadow-2xs mt-0.5">
                <Clock className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-[0.16em] font-semibold text-[#85613E]">
                  Sunday Worship
                </p>
                <p className="mt-0.5 font-serif text-xl sm:text-[22px] leading-snug text-[#231F1D] tabular-nums">
                  {sundayWorship}
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#6D635B]">
                  <span>Malayalam Service</span>
                  <span aria-hidden="true" className="text-[#C7B9A5]">·</span>
                  <button
                    type="button"
                    onClick={onWatchOnline}
                    className="inline-flex items-center gap-1 font-semibold text-[#85613E] hover:text-[#231F1D] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A07850] rounded-sm"
                  >
                    <Play className="w-3 h-3 fill-current" aria-hidden="true" />
                    <span>Watch Live</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Column 2: Sunday School */}
            <div className="px-6 py-5 sm:px-7 sm:py-6 flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-white border border-[#E4DACB] text-[#85613E] flex items-center justify-center shrink-0 shadow-2xs mt-0.5">
                <BookOpen className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-[0.16em] font-semibold text-[#85613E]">
                  Sunday School
                </p>
                <p className="mt-0.5 font-serif text-xl sm:text-[22px] leading-snug text-[#231F1D] tabular-nums">
                  {sundaySchool}
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#6D635B]">
                  <span>Children &amp; Youth</span>
                  <span aria-hidden="true" className="text-[#C7B9A5]">·</span>
                  <a
                    href="#services"
                    className="inline-flex items-center gap-1 font-semibold text-[#85613E] hover:text-[#231F1D] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A07850] rounded-sm"
                  >
                    <span>All Meetings</span>
                    <ArrowRight className="w-3 h-3" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>

            {/* Column 3: Senior Pastor */}
            <div className="px-6 py-5 sm:px-7 sm:py-6 flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-white border border-[#E4DACB] text-[#85613E] flex items-center justify-center shrink-0 shadow-2xs mt-0.5">
                <Phone className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-[0.16em] font-semibold text-[#85613E]">
                  Senior Pastor
                </p>
                <p className="mt-0.5 font-serif text-xl sm:text-[22px] leading-snug text-[#231F1D]">
                  Pr. Jose CM
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#6D635B]">
                  <a
                    href={`tel:${church.phone.replace(/\s+/g, '')}`}
                    className="tabular-nums hover:text-[#231F1D] transition-colors"
                  >
                    {church.phone}
                  </a>
                  <span aria-hidden="true" className="text-[#C7B9A5]">·</span>
                  <button
                    type="button"
                    onClick={onPlanVisit}
                    className="inline-flex items-center gap-1 font-semibold text-[#85613E] hover:text-[#231F1D] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A07850] rounded-sm"
                  >
                    <span>Plan a Visit</span>
                    <ArrowRight className="w-3 h-3" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

