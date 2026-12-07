import React from 'react';
import { ArrowRight } from 'lucide-react';
import { ChurchConfig } from '../types/church';
import { CHURCH_IMAGES } from '../data/defaultChurch';
import { EditorialArchRule, SectionCurveDivider } from './ModernOrnaments';

interface WelcomeSectionProps {
  church: ChurchConfig;
  onAboutUs: () => void;
  onConnectUs: () => void;
}

export const WelcomeSection: React.FC<WelcomeSectionProps> = ({
  church,
  onAboutUs,
  onConnectUs,
}) => {
  return (
    <section id="about" className="relative bg-white pt-16 pb-24 lg:pt-20 lg:pb-32 overflow-hidden">
      <div className="max-w-6xl mx-auto px-6 lg:px-10 space-y-20 lg:space-y-28">
        {/* Row 1: Text Left, Real MCC Athinilam Front Photo Right with Curved Bronze Frame */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div className="lg:col-span-5 text-center lg:text-left">
            <p className="text-[14px] uppercase tracking-[0.16em] text-[#85613E] font-medium mb-2">
              {church.malayalamName}
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] leading-[1.15] font-normal text-[#231F1D] text-balance">
              {church.welcomeHeading}
            </h2>
            <p className="mt-5 text-[15px] sm:text-base leading-relaxed text-[#4A433E]">
              {church.welcomeBody}
            </p>
            <p className="mt-3 text-sm italic font-serif text-[#6D635B] text-[17px]">
              {church.welcomeSubtext}
            </p>
            <div className="mt-7">
              <button
                type="button"
                onClick={onAboutUs}
                className="group btn-modern inline-flex items-center gap-2.5 px-7 py-2.5 text-xs font-semibold uppercase tracking-[0.15em] text-[#231F1D] border border-[#A07850] hover:bg-[#A07850] hover:text-white rounded-full whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A07850]"
              >
                <span>About Us</span>
                <ArrowRight
                  className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="relative pb-4 pr-4 sm:pb-5 sm:pr-5">
              <div
                className="absolute right-0 bottom-0 w-3/4 h-3/4 rounded-3xl bg-gradient-to-br from-[#B58C63] to-[#85613E] opacity-90"
                aria-hidden="true"
              />
              <div className="group relative aspect-[4/3] w-full overflow-hidden rounded-3xl bg-[#EBE6DF] border border-[#E5DDD0] shadow-[0_18px_40px_-20px_rgba(27,21,16,0.28)]">
                <img
                  src={CHURCH_IMAGES.churchFrontWhite}
                  alt={`${church.churchName} sanctuary entrance in Athinilam`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              </div>
            </div>
          </div>
        </div>

        <EditorialArchRule />

        {/* Row 2: Real MCC Athinilam Angled Church Facade Left with Curved Bronze Frame, Text Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div className="lg:col-span-7 order-2 lg:order-1">
            <div className="relative pb-4 pl-4 sm:pb-5 sm:pl-5">
              <div
                className="absolute left-0 bottom-0 w-3/4 h-3/4 rounded-3xl bg-gradient-to-bl from-[#B58C63] to-[#85613E] opacity-90"
                aria-hidden="true"
              />
              <div className="group relative aspect-[4/3] w-full overflow-hidden rounded-3xl bg-[#EBE6DF] border border-[#E5DDD0] shadow-[0_18px_40px_-20px_rgba(27,21,16,0.28)]">
                <img
                  src={CHURCH_IMAGES.churchFacadeAngle}
                  alt={`${church.churchName} building facade showing Malayalam signage`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 order-1 lg:order-2 text-center lg:text-left">
            <p className="text-xs uppercase tracking-[0.16em] text-[#85613E] font-medium mb-2">
              Pastor Pr. Jose CM · Est. {church.foundedYear}
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] leading-[1.15] font-normal text-[#231F1D] text-balance">
              {church.connectHeadingPrefix}{' '}
              <span className="italic font-normal text-[#85613E]">
                {church.connectHeadingItalic}
              </span>
            </h2>
            <p className="mt-5 text-[15px] sm:text-base leading-relaxed text-[#4A433E]">
              {church.connectBody}
            </p>
            <p className="mt-3 text-sm italic font-serif text-[#6D635B] text-[17px]">
              {church.connectSubtext}
            </p>
            <div className="mt-7">
              <button
                type="button"
                onClick={onConnectUs}
                className="group btn-modern inline-flex items-center gap-2.5 px-7 py-2.5 text-xs font-semibold uppercase tracking-[0.15em] text-[#231F1D] border border-[#A07850] hover:bg-[#A07850] hover:text-white rounded-full whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A07850]"
              >
                <span>Connect With Us</span>
                <ArrowRight
                  className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>
        </div>
      </div>

      <SectionCurveDivider
        variant="wave"
        fillClassName="text-[#F7F5F1]"
        className="absolute bottom-0 inset-x-0 z-10"
      />
    </section>
  );
};
