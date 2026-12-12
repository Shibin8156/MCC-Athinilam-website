import React from 'react';
import { BookOpen, Clock, Phone } from 'lucide-react';
import { ChurchConfig } from '../types/church';
import { CHURCH_IMAGES } from '../data/defaultChurch';

interface HeroSectionProps {
  church: ChurchConfig;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ church }) => {
  const sundayWorship = church.services[0]?.time || '8:30 AM – 11:30 AM';
  const sundaySchool = church.services[1]?.time || '11:45 AM – 12:30 PM';

  return (
    <section id="top" className="relative bg-transparent">
      {/* Full-bleed Church Hero Stage */}
      <div className="relative bg-[#1B1510] min-h-[520px] sm:min-h-[660px] lg:min-h-[740px] flex items-center overflow-hidden rounded-b-[2rem] lg:rounded-b-[2.75rem] shadow-lg">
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
      </div>

      {/* Redesigned Frosted Architectural Worship & Pastoral Strip */}
      <div className="max-w-6xl mx-auto px-5 sm:px-6 lg:px-10 -mt-10 sm:-mt-14 relative z-20">
        <div className="relative overflow-hidden rounded-[28px] bg-white/86 backdrop-blur-2xl border border-white/90 shadow-[0_24px_64px_-24px_rgba(61,78,198,0.24),0_8px_24px_-12px_rgba(26,29,46,0.08)]">
          {/* Luminous Mesh Tint & Top Specular Hairline */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#EEF0FF]/70 via-white/45 to-[#F4ECFF]/70"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 inset-x-10 h-[1.5px] bg-gradient-to-r from-transparent via-[#5B70FB]/55 to-transparent"
          />

          <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#1D1D1F]/8">
            {/* Column 1: Sunday Worship */}
            <div className="px-6 py-5 sm:px-8 sm:py-6 flex items-center gap-4">
              <div className="w-11 h-11 rounded-2xl bg-[#EEF1FF] border border-[#DCE1FA] text-[#3D4EC6] flex items-center justify-center shrink-0">
                <Clock className="w-[18px] h-[18px]" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-[0.16em] font-semibold text-[#3544B3]">
                  Sunday Worship
                </p>
                <p className="mt-0.5 font-display text-lg sm:text-[21px] font-semibold tracking-tight leading-snug text-[#1D1D1F] tabular-nums">
                  {sundayWorship}
                </p>
                <p className="mt-1 text-sm md:text-xs text-[#424863]">
                  <span>Malayalam Service</span>
                  <span aria-hidden="true" className="mx-1.5 text-[#8A92B2]">·</span>
                  <span>Main Church</span>
                </p>
              </div>
            </div>

            {/* Column 2: Sunday School */}
            <div className="px-6 py-5 sm:px-8 sm:py-6 flex items-center gap-4">
              <div className="w-11 h-11 rounded-2xl bg-[#EEF1FF] border border-[#DCE1FA] text-[#3D4EC6] flex items-center justify-center shrink-0">
                <BookOpen className="w-[18px] h-[18px]" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-[0.16em] font-semibold text-[#3544B3]">
                  Sunday School
                </p>
                <p className="mt-0.5 font-display text-lg sm:text-[21px] font-semibold tracking-tight leading-snug text-[#1D1D1F] tabular-nums">
                  {sundaySchool}
                </p>
                <p className="mt-1 text-sm md:text-xs text-[#424863]">
                  <span>Children &amp; Youth</span>
                  <span aria-hidden="true" className="mx-1.5 text-[#8A92B2]">·</span>
                  <span>Church Hall</span>
                </p>
              </div>
            </div>

            {/* Column 3: Senior Pastor */}
            <div className="px-6 py-5 sm:px-8 sm:py-6 flex items-center gap-4">
              <div className="w-11 h-11 rounded-2xl bg-[#EEF1FF] border border-[#DCE1FA] text-[#3D4EC6] flex items-center justify-center shrink-0">
                <Phone className="w-[18px] h-[18px]" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-[0.16em] font-semibold text-[#3544B3]">
                  Senior Pastor
                </p>
                <p className="mt-0.5 font-display text-lg sm:text-[21px] font-semibold tracking-tight leading-snug text-[#1D1D1F]">
                  Pr. Jose CM
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-x-1.5 text-sm md:text-xs text-[#424863]">
                  <a
                    href={`tel:${church.phone.replace(/\s+/g, '')}`}
                    className="min-h-[44px] md:min-h-0 inline-flex items-center font-medium text-[#3544B3] hover:text-[#1D1D1F] transition-colors tabular-nums"
                  >
                    {church.phone}
                  </a>
                  <span aria-hidden="true" className="text-[#8A92B2]">·</span>
                  <span>Est. {church.foundedYear}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
