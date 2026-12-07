import React from 'react';
import { Calendar, Phone, Users } from 'lucide-react';
import { CommitteeMember } from '../types/church';
import { SectionCurveDivider } from './ModernOrnaments';

interface CommitteeSectionProps {
  committeeMembers: CommitteeMember[];
  churchName: string;
}

export const CommitteeSection: React.FC<CommitteeSectionProps> = ({
  committeeMembers,
  churchName,
}) => {
  return (
    <section
      id="committee"
      className="relative scroll-mt-20 bg-[#F7F5F1] pt-14 lg:pt-18 pb-24 lg:pb-32 overflow-hidden"
    >
      <div className="max-w-6xl mx-auto px-6 lg:px-10">
        <div className="mb-10">
          <p className="text-xs uppercase tracking-[0.18em] text-[#85613E] font-medium mb-2">
            Church Administration & Stewardship
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-[40px] font-normal text-[#231F1D]">
            Church Committee Members
          </h2>
          <p className="mt-2 text-sm text-[#6D635B] max-w-2xl">
            Elected office bearers and committee members serving {churchName} in administration, fellowship, and church care.
          </p>
        </div>

        {committeeMembers.length === 0 ? (
          <div className="bg-white border border-[#E5DDD0] rounded-3xl p-8 text-center shadow-xs">
            <Users className="w-7 h-7 text-[#85613E] mx-auto mb-2.5" aria-hidden="true" />
            <p className="font-serif text-xl text-[#231F1D]">
              No committee members listed yet
            </p>
            <p className="mt-1 text-sm text-[#6D635B]">
              Church administrators can add committee members from the Edit Church Info portal (Committee tab) at the bottom of the page.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {committeeMembers.map((member) => {
              const cleanPhone = member.phone?.trim();
              const cleanMalayalam = member.nameMalayalam?.trim();
              const cleanTerm = member.term?.trim();

              return (
                <article
                  key={member.id}
                  className="relative overflow-hidden rounded-2xl bg-white border border-[#E5DDD0] p-6 flex flex-col justify-between card-modern"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#A07850]/45 to-transparent"
                  />
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#85613E]">
                      {member.role || 'Committee Member'}
                    </p>
                    <h3 className="mt-2 font-serif text-xl sm:text-[22px] text-[#231F1D] leading-snug">
                      {member.name}
                    </h3>
                    {cleanMalayalam && (
                      <p className="mt-1 text-sm text-[#6D635B]">
                        {cleanMalayalam}
                      </p>
                    )}
                  </div>

                  {(cleanTerm || cleanPhone) && (
                    <div className="mt-5 pt-4 border-t border-[#F0EBE3] flex flex-wrap items-center justify-between gap-2 text-xs text-[#6D635B]">
                      {cleanTerm ? (
                        <span className="inline-flex items-center gap-1.5 tabular-nums">
                          <Calendar
                            className="w-3.5 h-3.5 text-[#A07850]"
                            aria-hidden="true"
                          />
                          <span>Term: {cleanTerm}</span>
                        </span>
                      ) : (
                        <span />
                      )}

                      {cleanPhone && (
                        <a
                          href={`tel:${cleanPhone.replace(/[^\d+]/g, '')}`}
                          className="inline-flex items-center gap-1.5 text-[#231F1D] hover:text-[#85613E] font-medium tabular-nums transition-colors"
                        >
                          <Phone
                            className="w-3.5 h-3.5 text-[#A07850]"
                            aria-hidden="true"
                          />
                          <span>{cleanPhone}</span>
                        </a>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>

      <SectionCurveDivider
        variant="arch"
        fillClassName="text-white"
        className="absolute bottom-0 inset-x-0 z-10"
      />
    </section>
  );
};

