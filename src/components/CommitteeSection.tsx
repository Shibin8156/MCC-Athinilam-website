import React, { useState } from 'react';
import { ArrowLeft, Calendar, Phone, Search, Users } from 'lucide-react';
import { CommitteeMember } from '../types/church';
import { SectionCurveDivider } from './ModernOrnaments';

interface CommitteeSectionProps {
  committeeMembers: CommitteeMember[];
  churchName: string;
  onBackHome?: () => void;
}

export const CommitteeSection: React.FC<CommitteeSectionProps> = ({
  committeeMembers,
  churchName,
  onBackHome,
}) => {
  const [query, setQuery] = useState('');

  const trimmedQuery = query.trim().toLowerCase();
  const filteredMembers = trimmedQuery
    ? committeeMembers.filter((member) => {
        const nameMatch = member.name.toLowerCase().includes(trimmedQuery);
        const mlMatch = (member.nameMalayalam ?? '').toLowerCase().includes(trimmedQuery);
        const roleMatch = member.role.toLowerCase().includes(trimmedQuery);
        const phoneMatch = (member.phone ?? '').toLowerCase().includes(trimmedQuery);
        return nameMatch || mlMatch || roleMatch || phoneMatch;
      })
    : committeeMembers;

  const HeadingTag = onBackHome ? 'h1' : 'h2';

  return (
    <section
      id="committee"
      className={`relative scroll-mt-20 bg-[#F7F5F1] overflow-hidden ${
        onBackHome
          ? 'pt-28 lg:pt-32 pb-20 lg:pb-24 min-h-[75vh]'
          : 'pt-14 lg:pt-18 pb-24 lg:pb-32'
      }`}
    >
      <div className="max-w-6xl mx-auto px-6 lg:px-10">
        {onBackHome && (
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#85613E] hover:text-[#231F1D] mb-6 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A07850] rounded-sm"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Church Home</span>
          </button>
        )}

        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 mb-6">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[#85613E] font-medium mb-1.5">
              Church Administration & Stewardship · {committeeMembers.length} Office Bearers
            </p>
            <HeadingTag className="font-serif text-3xl sm:text-4xl lg:text-[42px] leading-[1.15] font-normal text-[#231F1D]">
              Church Committee Members
            </HeadingTag>
            <p className="mt-2 text-sm text-[#4A433E] max-w-2xl">
              Elected office bearers and committee members serving {churchName} in administration, fellowship, and church care.
            </p>
          </div>
        </div>

        {committeeMembers.length > 0 && (
          <div className="mb-6">
            <div className="relative max-w-md">
              <label htmlFor="committee-search" className="sr-only">
                Search church committee members by name, Malayalam name, or role
              </label>
              <Search
                className="w-4 h-4 text-[#6D635B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="committee-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search committee member by name or role..."
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#D4C9BA] focus:border-[#A07850] focus:outline-none rounded-xl shadow-xs"
              />
            </div>
          </div>
        )}

        {committeeMembers.length === 0 ? (
          <div className="bg-white border border-[#E5DDD0] rounded-3xl p-8 text-center shadow-xs">
            <Users className="w-7 h-7 text-[#85613E] mx-auto mb-2.5" aria-hidden="true" />
            <p className="font-serif text-xl text-[#231F1D]">
              No committee members listed yet
            </p>
            <p className="mt-1 text-sm text-[#6D635B]">
              Church administrators can add committee members from the Church admin portal (Committee tab) at the bottom of the page.
            </p>
          </div>
        ) : filteredMembers.length === 0 ? (
          <div className="py-10 px-6 text-center bg-white border border-[#E5DDD0] rounded-3xl shadow-xs">
            <p className="font-serif text-2xl text-[#231F1D]">No matching committee member found</p>
            <p className="mt-1.5 text-sm text-[#6D635B]">
              Try searching by role (e.g., President, Secretary, Treasurer) or member name.
            </p>
            <button
              type="button"
              onClick={() => setQuery('')}
              className="btn-modern mt-4 px-5 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#231F1D] bg-[#FAF7F2] border border-[#D4C9BA] hover:border-[#A07850] rounded-full cursor-pointer"
            >
              Clear Search
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredMembers.map((member) => {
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

      {!onBackHome && (
        <SectionCurveDivider
          variant="arch"
          fillClassName="text-white"
          className="absolute bottom-0 inset-x-0 z-10"
        />
      )}
    </section>
  );
};

