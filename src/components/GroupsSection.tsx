import React, { useState } from 'react';
import { MinistryGroup } from '../types/church';
import { filterGroups } from '../utils/churchLogic';

interface GroupsSectionProps {
  groups: MinistryGroup[];
  onRequestPrayer: () => void;
  onJoinGroup: (groupName: string) => void;
}

const GROUP_CATEGORIES = [
  'All',
  'Worship & Prayer',
  'Bible Study',
  'Community',
] as const;

export const GroupsSection: React.FC<GroupsSectionProps> = ({
  groups,
  onRequestPrayer,
  onJoinGroup,
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const visibleGroups = filterGroups(groups, activeCategory);

  return (
    <section id="groups" className="bg-[#F7F5F1] py-20 lg:py-24">
      <div className="max-w-6xl mx-auto px-6 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-8">
          <div className="max-w-xl">
            <p className="text-xs uppercase tracking-[0.18em] text-[#85613E] font-medium mb-2">
              Prayer & Fellowship
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-normal text-[#231F1D] text-balance">
              Weekly Prayer & Church Fellowships
            </h2>
            <p className="mt-3 text-[15px] text-[#4A433E] leading-relaxed">
              Our congregation gathers for Sunday School every Sunday, Tuesday Ladies Prayer, Wednesday Cottage Meetings in member homes, Friday Fasting Prayer, and 2nd Sunday Youth Meetings.
            </p>
          </div>

          <button
            type="button"
            onClick={onRequestPrayer}
            className="self-start md:self-end px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.13em] text-[#231F1D] border border-[#A07850] hover:bg-[#A07850] hover:text-white rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A07850]"
          >
            Request Prayer
          </button>
        </div>

        <div
          role="tablist"
          aria-label="Filter church fellowship groups"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-white border border-[#E5DFD6] rounded-lg mb-8"
        >
          {GROUP_CATEGORIES.map((category) => {
            const active = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategory(category)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#231F1D] text-white'
                    : 'text-[#6D635B] hover:text-[#231F1D]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {visibleGroups.map((group) => (
            <div
              key={group.id}
              className="bg-white border border-[#E5DFD6] p-7 flex flex-col justify-between transition-colors hover:border-[#C7B9A5]"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#6D635B] mb-2">
                  <span className="font-medium text-[#85613E]">{group.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{group.schedule}</span>
                  <span aria-hidden="true">·</span>
                  <span>{group.location}</span>
                </div>
                <h3 className="font-serif text-2xl text-[#231F1D] font-normal">
                  {group.name}
                </h3>
                <p className="mt-2.5 text-sm text-[#4A433E] leading-relaxed">
                  {group.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-[#F0ECE4] flex items-center justify-between gap-4">
                {group.leader ? (
                  <span className="text-xs text-[#6D635B]">
                    Led by <strong className="font-medium text-[#231F1D]">{group.leader}</strong>
                  </span>
                ) : (
                  <span />
                )}
                <button
                  type="button"
                  onClick={() => onJoinGroup(group.name)}
                  className="text-xs font-semibold uppercase tracking-[0.13em] text-[#85613E] hover:text-[#231F1D] underline underline-offset-4 transition-colors whitespace-nowrap cursor-pointer"
                >
                  Inquire
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
