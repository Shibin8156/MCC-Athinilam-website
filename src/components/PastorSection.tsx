import React from 'react';
import { ArrowRight, Phone, Mail, MessageCircle } from 'lucide-react';
import { ClergyMember } from '../types/church';
import { buildWhatsAppUrl } from '../utils/churchLogic';
import { SectionCurveDivider } from './ModernOrnaments';

interface PastorSectionProps {
  pastor: ClergyMember;
  churchName: string;
  foundedYear: string;
  phones: string[];
  onPlanVisit: () => void;
  onRequestPrayer: () => void;
}

export const PastorSection: React.FC<PastorSectionProps> = ({
  pastor,
  churchName,
  foundedYear,
  phones,
  onPlanVisit,
  onRequestPrayer,
}) => {
  return (
    <section id="pastor" className="relative bg-white pt-16 lg:pt-20 pb-24 lg:pb-32 overflow-hidden">
      <div className="max-w-6xl mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Pastor Portrait with Modern Curved Bronze Backdrop */}
          <div className="lg:col-span-5">
            <div className="group relative pb-5 pl-5 max-w-md mx-auto">
              <div
                className="absolute left-0 bottom-0 w-3/4 h-3/4 rounded-3xl bg-gradient-to-tr from-[#85613E] to-[#C29B70] opacity-90 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
              <div className="relative aspect-square w-full overflow-hidden rounded-3xl bg-[#EBE6DF] ring-1 ring-[#E4DDD2] shadow-lg">
                {pastor.photoUrl ? (
                  <img
                    src={pastor.photoUrl}
                    alt={`${pastor.name}, ${pastor.role}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#EFEAE2] to-[#DDD2C2] text-[#85613E] font-serif text-4xl">
                    {pastor.name}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Pastoral Leadership Copy & Contact */}
          <div className="lg:col-span-7 text-center lg:text-left">
            <p className="text-xs uppercase tracking-[0.18em] text-[#85613E] font-medium mb-2">
              Pastoral Leadership · Est. {foundedYear}
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] leading-[1.15] font-normal text-[#231F1D]">
              {pastor.name}
            </h2>
            <p className="mt-1.5 text-sm font-medium text-[#6D635B]">
              {pastor.role} · {churchName}
            </p>

            <p className="mt-5 text-[15px] sm:text-base leading-relaxed text-[#4A433E] max-w-2xl mx-auto lg:mx-0">
              {pastor.bio}
            </p>

            <p className="mt-3 text-sm leading-relaxed text-[#6D635B] max-w-2xl mx-auto lg:mx-0">
              Leading Sunday Worship Service, Wednesday Cottage Meetings, and Friday Fasting Prayer across our church family.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2.5 text-sm text-[#231F1D] tabular-nums">
              {phones.map((phone) => (
                <a
                  key={phone}
                  href={`tel:${phone.replace(/[^\d+]/g, '')}`}
                  className="inline-flex items-center gap-2 hover:text-[#85613E] transition-colors"
                >
                  <span className="w-7 h-7 rounded-xl bg-[#F7F3EC] border border-[#E5DDD0] inline-flex items-center justify-center shrink-0">
                    <Phone className="w-3.5 h-3.5 text-[#A07850]" aria-hidden="true" />
                  </span>
                  <span>{phone}</span>
                </a>
              ))}
              <a
                href={`mailto:${pastor.email}`}
                className="inline-flex items-center gap-2 hover:text-[#85613E] transition-colors"
              >
                <span className="w-7 h-7 rounded-xl bg-[#F7F3EC] border border-[#E5DDD0] inline-flex items-center justify-center shrink-0">
                  <Mail className="w-3.5 h-3.5 text-[#A07850]" aria-hidden="true" />
                </span>
                <span>{pastor.email}</span>
              </a>
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-center lg:justify-start gap-3">
              <button
                type="button"
                onClick={onRequestPrayer}
                className="btn-modern btn-sheen group inline-flex items-center gap-2 px-7 py-2.5 text-xs font-semibold uppercase tracking-[0.15em] text-white bg-[#A07850] hover:bg-[#85613E] rounded-full whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A07850]"
              >
                <span>Request Prayer</span>
                <ArrowRight
                  className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
              <button
                type="button"
                onClick={onPlanVisit}
                className="btn-modern group inline-flex items-center gap-2 px-7 py-2.5 text-xs font-semibold uppercase tracking-[0.15em] text-[#231F1D] bg-white border border-[#A07850] hover:bg-[#A07850] hover:text-white rounded-full whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A07850]"
              >
                <span>Plan a Visit</span>
                <ArrowRight
                  className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
              {phones[0] && (
                <a
                  href={buildWhatsAppUrl(
                    phones[0],
                    `Praise the Lord ${pastor.name}! I would like to connect with ${churchName}.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-modern inline-flex items-center gap-2 px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#231F1D] bg-[#F7F3EC] border border-[#DFD2C0] hover:border-[#A07850] hover:text-[#85613E] rounded-full whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A07850]"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-[#85613E]" aria-hidden="true" />
                  <span>WhatsApp Pastor</span>
                </a>
              )}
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

