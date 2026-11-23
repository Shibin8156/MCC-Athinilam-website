import React, { useState } from 'react';
import { Calendar, CalendarPlus, Check, Download, ExternalLink } from 'lucide-react';
import { ChurchEvent } from '../types/church';
import {
  buildGoogleCalendarUrl,
  buildIcsContent,
  filterAndSortEvents,
  formatDisplayDate,
  getEventIcsFilename,
} from '../utils/churchLogic';

interface EventsSectionProps {
  events: ChurchEvent[];
  churchName?: string;
  rsvpedEventIds: string[];
  onToggleRsvp: (eventId: string) => void;
  onAddEventClick: () => void;
}

const EVENT_CATEGORIES = ['All', 'Worship', 'Study', 'Fellowship', 'Outreach'] as const;

export const EventsSection: React.FC<EventsSectionProps> = ({
  events,
  churchName = 'Malankara Christian Church Athinilam',
  rsvpedEventIds,
  onToggleRsvp,
  onAddEventClick,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [showAll, setShowAll] = useState<boolean>(false);
  const [downloadedEventId, setDownloadedEventId] = useState<string | null>(null);

  const filtered = filterAndSortEvents(events, selectedCategory);
  const visibleEvents = showAll ? filtered : filtered.slice(0, 3);

  const handleDownloadIcs = (event: ChurchEvent) => {
    const icsContent = buildIcsContent(event, churchName);
    const blob = new Blob([icsContent], {
      type: 'text/calendar;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = getEventIcsFilename(event);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setDownloadedEventId(event.id);
    window.setTimeout(() => {
      setDownloadedEventId((current) => (current === event.id ? null : current));
    }, 2500);
  };

  return (
    <section id="events" className="bg-white py-20 lg:py-24 border-b border-[#EAE5DD]">
      <div className="max-w-6xl mx-auto px-6 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[#85613E] font-medium mb-2">
              Church Calendar
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-normal text-[#231F1D]">
              Upcoming Events
            </h2>
          </div>

          {/* Interactive Category Filter Tabs */}
          <div
            role="tablist"
            aria-label="Filter events by category"
            className="flex flex-wrap items-center gap-1 p-1 bg-[#F7F5F1] border border-[#E5DFD6] rounded-lg self-start"
          >
            {EVENT_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A07850] ${
                    active
                      ? 'bg-white text-[#231F1D] shadow-xs'
                      : 'text-[#6D635B] hover:text-[#231F1D]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {visibleEvents.length === 0 ? (
          <div className="py-14 px-6 text-center bg-[#F7F5F1] border border-[#E5DFD6] rounded-lg">
            <Calendar className="w-7 h-7 text-[#A07850] mx-auto mb-3" aria-hidden="true" />
            <p className="font-serif text-2xl text-[#231F1D]">
              No upcoming events in this category
            </p>
            <p className="mt-2 text-sm text-[#6D635B] max-w-md mx-auto">
              Select another category above or add your church’s upcoming gatherings in the customizer.
            </p>
            <div className="mt-5 flex justify-center gap-3">
              {selectedCategory !== 'All' && (
                <button
                  type="button"
                  onClick={() => setSelectedCategory('All')}
                  className="px-5 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#231F1D] border border-[#D4C9BA] hover:border-[#A07850] rounded-full transition-colors cursor-pointer"
                >
                  Show All Events
                </button>
              )}
              <button
                type="button"
                onClick={onAddEventClick}
                className="px-5 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-white bg-[#A07850] hover:bg-[#85613E] rounded-full transition-colors cursor-pointer"
              >
                Add Church Event
              </button>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-[#EAE5DD] border-y border-[#EAE5DD]">
            {visibleEvents.map((event) => {
              const { monthShort, dayNum } = formatDisplayDate(event.date);
              const isRsvped = rsvpedEventIds.includes(event.id);
              const displayCount = event.rsvpCount + (isRsvped ? 1 : 0);
              const googleCalendarUrl = buildGoogleCalendarUrl(event, churchName);
              const wasDownloaded = downloadedEventId === event.id;

              return (
                <article
                  key={event.id}
                  className="py-7 flex flex-col md:flex-row md:items-center gap-6 md:gap-8"
                >
                  {/* Date Block */}
                  <div className="flex items-baseline md:flex-col md:items-center md:justify-center md:w-20 shrink-0 gap-2 md:gap-0">
                    <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#85613E]">
                      {monthShort}
                    </span>
                    <span className="font-serif text-3xl sm:text-4xl text-[#231F1D] tabular-nums leading-none mt-1">
                      {dayNum}
                    </span>
                  </div>

                  {/* Event Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#6D635B] mb-1.5">
                      <span className="font-medium text-[#85613E]">{event.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{event.time}</span>
                      <span aria-hidden="true">·</span>
                      <span>{event.location}</span>
                    </div>

                    <h3 className="font-serif text-2xl sm:text-[26px] text-[#231F1D] leading-snug">
                      {event.title}
                    </h3>
                    <p className="mt-2 text-sm sm:text-[15px] text-[#4A433E] leading-relaxed max-w-2xl">
                      {event.description}
                    </p>

                    <div className="mt-3.5 flex flex-wrap items-center gap-x-3.5 gap-y-2 text-xs">
                      <span className="inline-flex items-center gap-1.5 text-[#6D635B] font-medium">
                        <CalendarPlus className="w-3.5 h-3.5 text-[#A07850]" aria-hidden="true" />
                        <span>Add to calendar:</span>
                      </span>
                      <a
                        href={googleCalendarUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Add ${event.title} to Google Calendar`}
                        className="inline-flex items-center gap-1 font-semibold text-[#85613E] hover:text-[#231F1D] underline decoration-[#D4C9BA] underline-offset-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A07850]"
                      >
                        <span>Google Calendar</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                      <span aria-hidden="true" className="text-[#D4C9BA]">
                        ·
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDownloadIcs(event)}
                        aria-label={`Download iCal (.ics) file for ${event.title}`}
                        className="inline-flex items-center gap-1 font-semibold text-[#85613E] hover:text-[#231F1D] underline decoration-[#D4C9BA] underline-offset-4 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A07850]"
                      >
                        {wasDownloaded ? (
                          <>
                            <Check className="w-3 h-3 text-[#85613E]" aria-hidden="true" />
                            <span>iCal Downloaded</span>
                          </>
                        ) : (
                          <>
                            <span>iCal (.ics)</span>
                            <Download className="w-3 h-3" aria-hidden="true" />
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* RSVP Action */}
                  <div className="flex items-center justify-between md:flex-col md:items-end gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleRsvp(event.id)}
                      aria-pressed={isRsvped}
                      className={`inline-flex items-center gap-2 px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.13em] rounded-full border transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A07850] ${
                        isRsvped
                          ? 'bg-[#231F1D] border-[#231F1D] text-white'
                          : 'border-[#A07850] text-[#231F1D] hover:bg-[#A07850] hover:text-white'
                      }`}
                    >
                      {isRsvped && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                      <span>{isRsvped ? 'Attending' : 'RSVP'}</span>
                    </button>
                    <span className="text-xs text-[#6D635B] tabular-nums">
                      {displayCount} attending
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {filtered.length > 3 && (
          <div className="mt-10 text-center">
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="px-7 py-2.5 text-xs font-semibold uppercase tracking-[0.15em] text-[#231F1D] border border-[#A07850] hover:bg-[#A07850] hover:text-white rounded-full transition-colors cursor-pointer whitespace-nowrap"
            >
              {showAll ? 'Show Fewer Events' : `View All Events (${filtered.length})`}
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
