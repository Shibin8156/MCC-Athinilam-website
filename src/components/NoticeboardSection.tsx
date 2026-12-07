import React from 'react';
import {
  ArrowRight,
  Bell,
  BookOpen,
  Home,
  MessageCircle,
  Radio,
} from 'lucide-react';
import { ChurchConfig } from '../types/church';
import { buildWhatsAppUrl } from '../utils/churchLogic';
import { EditorialArchRule } from './ModernOrnaments';

interface NoticeboardSectionProps {
  church: ChurchConfig;
  onRequestPrayer: () => void;
  onWatchOnline: () => void;
}

export const NoticeboardSection: React.FC<NoticeboardSectionProps> = ({
  church,
  onRequestPrayer,
  onWatchOnline,
}) => {
  const whatsappHostUrl = buildWhatsAppUrl(
    church.phone,
    `Praise the Lord! Could you please share this Wednesday's Cottage Meeting host home location for ${church.shortName || church.churchName}?`
  );

  const verse =
    church.weeklyVerse?.trim() ||
    'We preach Christ crucified—Christ the power of God, and the wisdom of God.';
  const verseRef = church.weeklyVerseRef?.trim() || '1 Corinthians 1:23–24';
  const cottageNote =
    church.cottageHostNote?.trim() ||
    'Held every Wednesday at 7:00 PM in a church family home. Call or WhatsApp Pr. Jose CM for this week’s host location.';
  const noticeText =
    church.churchNotice?.trim() ||
    'All families and visitors are warmly invited to Sunday Worship (8:30 AM), Sunday School (11:45 AM), and Friday Morning Fasting Prayer (10:30 AM).';

  return (
    <section
      id="noticeboard"
      className="relative scroll-mt-20 bg-white pt-14 lg:pt-18 pb-10 lg:pb-14 overflow-hidden"
    >
      <div className="max-w-6xl mx-auto px-6 lg:px-10">
        {/* Editorial Weekly Bible Verse Highlight */}
        <div className="relative rounded-3xl bg-gradient-to-br from-[#FBF8F3] via-[#F7F2E9] to-[#F2E9DB] border border-[#E4D8C6] px-7 py-10 sm:px-12 sm:py-12 text-center shadow-xs overflow-hidden mb-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 inset-x-12 h-[1.5px] bg-gradient-to-r from-transparent via-[#A07850]/60 to-transparent"
          />
          <div className="inline-flex items-center justify-center gap-2 text-xs uppercase tracking-[0.18em] text-[#85613E] font-semibold mb-3">
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Weekly Bible Verse & Motto</span>
          </div>

          <blockquote className="font-serif text-2xl sm:text-3xl lg:text-[34px] leading-[1.3] text-[#231F1D] max-w-3xl mx-auto">
            “{verse}”
          </blockquote>

          <p className="mt-4 text-xs sm:text-sm font-medium text-[#6D635B] tracking-wide">
            <span className="font-semibold text-[#85613E]">{verseRef}</span>
            <span aria-hidden="true" className="mx-2 text-[#C4B49D]">
              ·
            </span>
            <span className="italic font-serif text-base text-[#4A433E]">
              {church.motto}
            </span>
          </p>
        </div>

        {/* Church Noticeboard & Cottage Host Locator */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[#85613E] font-medium mb-2">
              Weekly Parish Updates
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-normal text-[#231F1D]">
              Church Noticeboard
            </h2>
          </div>
          <p className="text-sm text-[#6D635B] max-w-md">
            Cottage meeting host information, parish notices, and weekly prayer focus kept up to date by church leadership.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: Wednesday Cottage Host */}
          <article className="relative rounded-2xl bg-[#FCFBF8] border border-[#E5DDD0] p-6 flex flex-col justify-between card-modern overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#A07850]/45 to-transparent"
            />
            <div>
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-[#85613E] font-semibold mb-3">
                <Home className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Wednesday Cottage Meeting</span>
              </div>
              <h3 className="font-serif text-2xl text-[#231F1D]">
                This Week’s Host Home
              </h3>
              <p className="mt-2.5 text-sm text-[#4A433E] leading-relaxed">
                {cottageNote}
              </p>
            </div>

            <div className="mt-5 pt-4 border-t border-[#EFE9DF]">
              <a
                href={whatsappHostUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#85613E] hover:text-[#231F1D] transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Ask for Host Address</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </article>

          {/* Card 2: Weekly Announcements */}
          <article className="relative rounded-2xl bg-[#FCFBF8] border border-[#E5DDD0] p-6 flex flex-col justify-between card-modern overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#A07850]/45 to-transparent"
            />
            <div>
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-[#85613E] font-semibold mb-3">
                <Bell className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Parish Announcements</span>
              </div>
              <h3 className="font-serif text-2xl text-[#231F1D]">
                Congregation Notice
              </h3>
              <p className="mt-2.5 text-sm text-[#4A433E] leading-relaxed">
                {noticeText}
              </p>
            </div>

            <div className="mt-5 pt-4 border-t border-[#EFE9DF]">
              <a
                href="#services"
                className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#85613E] hover:text-[#231F1D] transition-colors"
              >
                <span>View Full Schedule</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </article>

          {/* Card 3: Prayer & Sunday Livestream */}
          <article className="relative rounded-2xl bg-[#FCFBF8] border border-[#E5DDD0] p-6 flex flex-col justify-between card-modern overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#A07850]/45 to-transparent"
            />
            <div>
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-[#85613E] font-semibold mb-3">
                <Radio className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Worship & Intercession</span>
              </div>
              <h3 className="font-serif text-2xl text-[#231F1D]">
                Prayer Focus & Stream
              </h3>
              <p className="mt-2.5 text-sm text-[#4A433E] leading-relaxed">
                Sunday Worship gathers at <strong className="font-medium text-[#231F1D]">{church.livestreamSchedule}</strong>. Share your family’s prayer requests anytime with our pastoral team.
              </p>
            </div>

            <div className="mt-5 pt-4 border-t border-[#EFE9DF] flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onRequestPrayer}
                className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#85613E] hover:text-[#231F1D] transition-colors cursor-pointer"
              >
                <span>Request Prayer</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onWatchOnline}
                className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#6D635B] hover:text-[#231F1D] transition-colors cursor-pointer"
              >
                <span>Watch Stream</span>
              </button>
            </div>
          </article>
        </div>

        <EditorialArchRule className="mt-16" />
      </div>
    </section>
  );
};
