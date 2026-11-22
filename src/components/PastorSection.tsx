import React from 'react';
import { Phone, Mail } from 'lucide-react';
import { ClergyMember } from '../types/church';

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
    <section id="pastor" className="bg-white py-20 lg:py-24 border-b border-[#EAE5DD]">
      <div className="max-w-6xl mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Pastor Portrait with Signature Bronze L-Frame */}
          <div className="lg:col-span-5">
            <div className="relative pb-4 pl-4 max-w-md mx-auto">
              <div
                className="absolute left-0 bottom-0 w-3/4 h-3/4 bg-[#A07850]"
                aria-hidden="true"
              />
              <div className="relative aspect-square w-full overflow-hidden bg-[#EBE6DF]">
                {pastor.photoUrl ? (
                  <img
                    src={pastor.photoUrl}
                    alt={`${pastor.name}, ${pastor.role}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-[#EBE6DF] text-[#85613E] font-serif text-4xl">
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

            <div className="mt-6 flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 text-sm text-[#231F1D] tabular-nums">
              {phones.map((phone) => (
                <a
                  key={phone}
                  href={`tel:${phone.replace(/[^\d+]/g, '')}`}
                  className="inline-flex items-center gap-2 hover:text-[#85613E] transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#A07850]" aria-hidden="true" />
                  <span>{phone}</span>
                </a>
              ))}
              <a
                href={`mailto:${pastor.email}`}
                className="inline-flex items-center gap-2 hover:text-[#85613E] transition-colors"
              >
                <Mail className="w-4 h-4 text-[#A07850]" aria-hidden="true" />
                <span>{pastor.email}</span>
              </a>
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-center lg:justify-start gap-3">
              <button
                type="button"
                onClick={onRequestPrayer}
                className="px-7 py-2.5 text-xs font-semibold uppercase tracking-[0.15em] text-white bg-[#A07850] hover:bg-[#85613E] rounded-full transition-colors duration-200 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A07850]"
              >
                Request Prayer
              </button>
              <button
                type="button"
                onClick={onPlanVisit}
                className="px-7 py-2.5 text-xs font-semibold uppercase tracking-[0.15em] text-[#231F1D] border border-[#A07850] hover:bg-[#A07850] hover:text-white rounded-full transition-colors duration-200 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A07850]"
              >
                Plan a Visit
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
