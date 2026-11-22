import React from 'react';
import { ChurchConfig } from '../types/church';
import { CHURCH_IMAGES } from '../data/defaultChurch';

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
    <section id="about" className="bg-white py-20 lg:py-28">
      <div className="max-w-6xl mx-auto px-6 lg:px-10 space-y-20 lg:space-y-28">
        {/* Row 1: Text Left, Real MCC Athinilam Front Photo Right with Bronze L-Frame */}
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
                className="px-7 py-2.5 text-xs font-semibold uppercase tracking-[0.15em] text-[#231F1D] border border-[#A07850] hover:bg-[#A07850] hover:text-white rounded-full transition-colors duration-200 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A07850]"
              >
                About Us
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="relative pb-4 pr-4">
              <div
                className="absolute right-0 bottom-0 w-3/4 h-3/4 bg-[#A07850]"
                aria-hidden="true"
              />
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EBE6DF]">
                <img
                  src={CHURCH_IMAGES.churchFrontWhite}
                  alt={`${church.churchName} sanctuary entrance in Athinilam`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Row 2: Real MCC Athinilam Angled Church Facade Left with Bronze L-Frame, Text Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div className="lg:col-span-7 order-2 lg:order-1">
            <div className="relative pb-4 pl-4">
              <div
                className="absolute left-0 bottom-0 w-3/4 h-3/4 bg-[#A07850]"
                aria-hidden="true"
              />
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EBE6DF]">
                <img
                  src={CHURCH_IMAGES.churchFacadeAngle}
                  alt={`${church.churchName} building facade showing Malayalam signage`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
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
              <span className="italic font-normal">{church.connectHeadingItalic}</span>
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
                className="px-7 py-2.5 text-xs font-semibold uppercase tracking-[0.15em] text-[#231F1D] border border-[#A07850] hover:bg-[#A07850] hover:text-white rounded-full transition-colors duration-200 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A07850]"
              >
                Connect With Us
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
