import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  CalendarPlus,
  Check,
  Download,
  ExternalLink,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { ChurchEvent, MinistryGroup, ServiceTime } from '../types/church';
import { CHURCH_IMAGES } from '../data/defaultChurch';
import {
  buildGoogleCalendarUrl,
  buildIcsContent,
  buildUnifiedScheduleAndEvents,
  filterUnifiedSchedule,
  getEventIcsFilename,
} from '../utils/churchLogic';
import { EditorialArchRule, SectionCurveDivider } from './ModernOrnaments';

interface ServiceTimesSectionProps {
  services: ServiceTime[];
  groups: MinistryGroup[];
  events: ChurchEvent[];
  churchName?: string;
  rsvpedEventIds: string[];
  onToggleRsvp: (eventId: string) => void;
  onPlanVisitForService: (serviceId: string) => void;
  onJoinGroup: (groupName: string) => void;
  onRequestPrayer: () => void;
  onAddEventClick?: () => void;
  selectedCategory?: string;
  onSelectCategory?: (category: string) => void;
}

const UNIFIED_CATEGORIES = [
  'All',
  'Sunday Meeting',
  'Weekly Meeting',
  'Worship & Prayer',
  'Bible Study',
  'Community',
  'Special Events',
] as const;

export const ServiceTimesSection: React.FC<ServiceTimesSectionProps> = ({
  services,
  groups,
  events,
  churchName = 'Malankara Christian Church Athinilam',
  rsvpedEventIds,
  onToggleRsvp,
  onPlanVisitForService,
  onJoinGroup,
  onRequestPrayer,
  onAddEventClick,
  selectedCategory,
  onSelectCategory,
}) => {
  const [internalCategory, setInternalCategory] = useState<string>('All');
  const activeCategory = selectedCategory ?? internalCategory;
  const setActiveCategory = (category: string) => {
    setInternalCategory(category);
    onSelectCategory?.(category);
  };
  const [downloadedId, setDownloadedId] = useState<string | null>(null);
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const unifiedItems = buildUnifiedScheduleAndEvents(services, groups, events, now);
  const visibleItems = filterUnifiedSchedule(unifiedItems, activeCategory);
  const specialCount = unifiedItems.filter((item) => item.isSpecialEvent).length;

  const handleDownloadIcs = (entryId: string, calendarEvent: ChurchEvent) => {
    const icsContent = buildIcsContent(calendarEvent, churchName);
    const blob = new Blob([icsContent], {
      type: 'text/calendar;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = getEventIcsFilename(calendarEvent);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setDownloadedId(entryId);
    window.setTimeout(() => {
      setDownloadedId((current) => (current === entryId ? null : current));
    }, 2500);
  };

  return (
    <section
      id="services"
      className="relative scroll-mt-20 py-28 lg:py-36 bg-[#161311] text-white overflow-hidden"
    >
      {/* Top Curved Arch Transition from Warm Parchment (#F7F5F1) */}
      <SectionCurveDivider
        fillClassName="text-[#F7F5F1]"
        variant="arch"
        flip
        className="absolute top-0 inset-x-0 z-10"
      />

      {/* Worship Hall Backdrop */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#2B231C] to-[#14110F]">
        <img
          src={CHURCH_IMAGES.serviceSanctuary}
          alt="Warmly lit wooden Pentecostal church worship hall and open Bible"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center opacity-50"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#14110F]/90 via-[#14110F]/76 to-[#14110F]/92"
          aria-hidden="true"
        />
        <div
          className="absolute left-1/2 top-1/4 -translate-x-1/2 w-[560px] h-[280px] rounded-full bg-[#A07850]/14 blur-3xl pointer-events-none"
          aria-hidden="true"
        />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-6 lg:px-10">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-xs uppercase tracking-[0.18em] text-[#D4B48E] font-medium mb-2">
            Pentecostal Worship & Prayer Schedule
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-[44px] font-normal tracking-tight text-white">
            Sunday & Weekly Meeting Times
          </h2>
          <p className="mt-3 text-sm sm:text-[15px] text-white/78 leading-relaxed">
            Auto-updated weekly schedule and special church events in Indian Standard Time—save any gathering directly to your calendar or RSVP.
          </p>
          <EditorialArchRule className="mt-5" />
        </div>

        {/* Category Filter Tabs */}
        <div className="flex justify-center mb-10">
          <div
            role="tablist"
            aria-label="Filter worship, prayer schedule, and special events"
            className="inline-flex flex-wrap items-center justify-center gap-1 p-1.5 bg-white/[0.06] backdrop-blur-md border border-white/15 rounded-2xl"
          >
            {UNIFIED_CATEGORIES.map((category) => {
              const active = activeCategory === category;
              const label =
                category === 'Special Events' && specialCount > 0
                  ? `${category} (${specialCount})`
                  : category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(category)}
                  className={`px-4 py-1.5 text-xs font-medium rounded-xl transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B48E] ${
                    active
                      ? 'bg-[#A07850] text-white shadow-xs'
                      : 'text-white/75 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {visibleItems.length === 0 ? (
          <div className="max-w-lg mx-auto py-12 px-6 text-center rounded-3xl bg-white/[0.05] backdrop-blur-md border border-white/15">
            <Calendar className="w-7 h-7 text-[#D4B48E] mx-auto mb-3" aria-hidden="true" />
            <p className="font-serif text-2xl text-white">
              No upcoming special events posted
            </p>
            <p className="mt-2 text-sm text-white/75 leading-relaxed">
              Regular weekly services are always running under All. Church leadership can add special conferences or conventions in the Events tab.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => setActiveCategory('All')}
                className="btn-modern px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.13em] text-white bg-white/10 hover:bg-white/20 border border-white/20 rounded-full cursor-pointer"
              >
                Show Weekly Schedule
              </button>
              {onAddEventClick && (
                <button
                  type="button"
                  onClick={onAddEventClick}
                  className="btn-modern btn-sheen px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.13em] text-white bg-[#A07850] hover:bg-[#85613E] rounded-full cursor-pointer"
                >
                  Add Special Event
                </button>
              )}
            </div>
          </div>
        ) : (
          <div
            className={`grid grid-cols-1 gap-5 ${
              visibleItems.length === 2
                ? 'md:grid-cols-2 max-w-4xl mx-auto'
                : visibleItems.length === 1
                ? 'max-w-md mx-auto'
                : 'md:grid-cols-2 lg:grid-cols-3'
            }`}
          >
            {visibleItems.map((item) => {
              const isRsvped = rsvpedEventIds.includes(item.rsvpEventId);
              const displayRsvpCount = item.rsvpCount + (isRsvped ? 1 : 0);
              const googleCalUrl = buildGoogleCalendarUrl(item.calendarEvent, churchName);
              const wasDownloaded = downloadedId === item.id;

              return (
                <article
                  key={item.id}
                  className={`group relative flex flex-col justify-between text-center px-6 py-7 rounded-2xl backdrop-blur-md border card-modern overflow-hidden ${
                    item.isSpecialEvent
                      ? 'bg-[#2A2018]/90 border-[#D4B48E]/60 hover:border-[#E5C9A8]'
                      : 'bg-white/[0.05] border-white/15 hover:border-[#D4B48E]/55 hover:bg-white/[0.08]'
                  }`}
                >
                  {/* Subtle Curved Top Rim Accent */}
                  <div
                    aria-hidden="true"
                    className={`absolute inset-x-8 top-0 h-[1.5px] bg-gradient-to-r from-transparent ${
                      item.isSpecialEvent ? 'via-[#E5C9A8]/85' : 'via-[#D4B48E]/60'
                    } to-transparent`}
                  />

                  <div className="w-full">
                    {/* Unboxed Upcoming IST Date + Frequency Line */}
                    <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[11px] uppercase tracking-[0.14em]">
                      <span className="font-semibold text-[#E5C9A8] tabular-nums inline-flex items-center gap-1">
                        {item.isSpecialEvent && (
                          <Sparkles className="w-3 h-3 text-[#E5C9A8]" aria-hidden="true" />
                        )}
                        <span>
                          {item.monthShort} {item.dayNum}
                          {item.weekdayShort ? ` · ${item.weekdayShort}` : ''}
                        </span>
                      </span>
                      <span aria-hidden="true" className="text-white/30">
                        |
                      </span>
                      <span className="font-medium text-[#D4B48E]">
                        {item.isSpecialEvent ? 'Special Event' : item.duration}
                      </span>
                    </div>

                    <h3 className="mt-2.5 font-serif text-2xl sm:text-[27px] font-normal text-white tabular-nums tracking-tight">
                      {item.time}
                    </h3>

                    <p className="mt-1.5 text-base font-medium text-[#F5EFE6]">
                      {item.title}
                    </p>

                    {item.description && (
                      <p className="mt-2 text-xs tracking-wide text-white/75 leading-relaxed">
                        {item.description}
                      </p>
                    )}

                    {(item.location || item.leader) && (
                      <div className="mt-4 pt-3 border-t border-white/10 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[11px] text-white/70">
                        {item.location && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-[#D4B48E] shrink-0" aria-hidden="true" />
                            <span>{item.location}</span>
                          </span>
                        )}
                        {item.location && item.leader && (
                          <span aria-hidden="true" className="text-white/35">
                            ·
                          </span>
                        )}
                        {item.leader && (
                          <span>
                            Led by <strong className="font-medium text-[#F0DEC7]">{item.leader}</strong>
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Interactive Card Footer: Plan a Visit + Calendar + RSVP */}
                  <div className="mt-5 pt-4 border-t border-white/10 space-y-3 w-full">
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          item.serviceId
                            ? onPlanVisitForService(item.serviceId)
                            : onJoinGroup(item.title)
                        }
                        className="btn-modern btn-sheen inline-flex items-center gap-1.5 px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-white bg-[#A07850] hover:bg-[#85613E] rounded-full whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B48E]"
                      >
                        <span>Plan a Visit</span>
                        <ArrowRight
                          className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleRsvp(item.rsvpEventId)}
                        aria-pressed={isRsvped}
                        className={`btn-modern inline-flex items-center gap-1.5 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] rounded-full border whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B48E] ${
                          isRsvped
                            ? 'bg-white text-[#1B1816] border-white'
                            : 'bg-white/[0.06] text-white/90 border-white/25 hover:border-[#D4B48E] hover:text-[#E5C9A8]'
                        }`}
                      >
                        {isRsvped ? (
                          <>
                            <Check className="w-3 h-3" aria-hidden="true" />
                            <span>Going ({displayRsvpCount})</span>
                          </>
                        ) : (
                          <span>RSVP ({displayRsvpCount})</span>
                        )}
                      </button>
                    </div>

                    {/* Compact Calendar Links */}
                    <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] text-white/75">
                      <a
                        href={googleCalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Add ${item.title} to Google Calendar`}
                        className="inline-flex items-center gap-1 hover:text-[#E5C9A8] transition-colors"
                      >
                        <CalendarPlus className="w-3 h-3 text-[#D4B48E]" aria-hidden="true" />
                        <span>Google Cal</span>
                        <ExternalLink className="w-2.5 h-2.5 opacity-75" aria-hidden="true" />
                      </a>

                      <span aria-hidden="true" className="text-white/25">
                        ·
                      </span>

                      <button
                        type="button"
                        onClick={() => handleDownloadIcs(item.id, item.calendarEvent)}
                        aria-label={`Download iCal file for ${item.title}`}
                        className="inline-flex items-center gap-1 hover:text-[#E5C9A8] transition-colors cursor-pointer"
                      >
                        {wasDownloaded ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" aria-hidden="true" />
                            <span className="text-emerald-300">iCal Saved</span>
                          </>
                        ) : (
                          <>
                            <Download className="w-3 h-3 text-[#D4B48E]" aria-hidden="true" />
                            <span>iCal (.ics)</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Bottom Prayer Request Action */}
        <div className="mt-11 text-center">
          <button
            type="button"
            onClick={onRequestPrayer}
            className="btn-modern btn-sheen group inline-flex items-center gap-2.5 px-7 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#F5EFE6] bg-white/[0.08] hover:bg-[#A07850] border border-[#D4B48E]/45 hover:border-[#A07850] rounded-full whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B48E]"
          >
            <span>Request Prayer</span>
            <ArrowRight
              className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {/* Bottom Curved Wave Transition into White Pastor Section */}
      <SectionCurveDivider
        fillClassName="text-white"
        variant="wave"
        className="absolute bottom-0 inset-x-0 z-10"
      />
    </section>
  );
};
