import React from 'react';
import { ArrowRight, Phone, Mail, MessageCircle } from 'lucide-react';
import { ClergyMember } from '../types/church';
import { buildWhatsAppUrl } from '../utils/churchLogic';
import { LiquidMetalButton } from './ui/liquid-metal-button';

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
    <section id="pastor" className="relative scroll-mt-20 bg-transparent pt-16 lg:pt-20 pb-16 lg:pb-20 border-b border-[#1A1D2E]/10 overflow-hidden">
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
            <p className="text-xs uppercase tracking-[0.18em] text-[#6B4C2E] font-semibold mb-2">
              Pastoral Leadership · Est. {foundedYear}
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] leading-[1.15] font-normal text-[#1A1D2E]">
              {pastor.name}
            </h2>
            <p className="mt-1.5 text-sm font-medium text-[#2E3446]">
              {pastor.role} · {churchName}
            </p>

            <p className="mt-5 text-base leading-relaxed text-[#252A3D] max-w-2xl mx-auto lg:mx-0">
              {pastor.bio}
            </p>

            <p className="mt-3 text-base md:text-sm leading-relaxed text-[#32384F] max-w-2xl mx-auto lg:mx-0">
              Leading Sunday Worship Service, Wednesday Cottage Meetings, and Friday Fasting Prayer across our church family.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 text-base md:text-sm text-[#231F1D] tabular-nums">
              {phones.map((phone) => (
                <a
                  key={phone}
                  href={`tel:${phone.replace(/[^\d+]/g, '')}`}
                  className="min-h-[44px] md:min-h-0 px-2 md:px-0 inline-flex items-center gap-2 hover:text-[#85613E] transition-colors"
                >
                  <span className="w-7 h-7 rounded-xl bg-[#F7F3EC] border border-[#E5DDD0] inline-flex items-center justify-center shrink-0">
                    <Phone className="w-3.5 h-3.5 text-[#A07850]" aria-hidden="true" />
                  </span>
                  <span>{phone}</span>
                </a>
              ))}
              <a
                href={`mailto:${pastor.email}`}
                className="min-h-[44px] md:min-h-0 px-2 md:px-0 inline-flex items-center gap-2 hover:text-[#85613E] transition-colors break-all"
              >
                <span className="w-7 h-7 rounded-xl bg-[#F7F3EC] border border-[#E5DDD0] inline-flex items-center justify-center shrink-0">
                  <Mail className="w-3.5 h-3.5 text-[#A07850]" aria-hidden="true" />
                </span>
                <span>{pastor.email}</span>
              </a>
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-center lg:justify-start gap-3">
              <LiquidMetalButton onClick={onRequestPrayer}>
                <span>Request Prayer</span>
                <ArrowRight
                  className="w-3.5 h-3.5 transition-transform duration-200 group-hover/lm:translate-x-0.5"
                  aria-hidden="true"
                />
              </LiquidMetalButton>

              <LiquidMetalButton onClick={onPlanVisit}>
                <span>Plan a Visit</span>
                <ArrowRight
                  className="w-3.5 h-3.5 transition-transform duration-200 group-hover/lm:translate-x-0.5"
                  aria-hidden="true"
                />
              </LiquidMetalButton>

              {phones[0] && (
                <LiquidMetalButton
                  href={buildWhatsAppUrl(
                    phones[0],
                    `Praise the Lord ${pastor.name}! I would like to connect with ${churchName}.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-[#D8B48A]" aria-hidden="true" />
                  <span>WhatsApp Pastor</span>
                </LiquidMetalButton>
              )}
            </div>
          </div>
        </div>
      </div>

    </section>
  );
};

