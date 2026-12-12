import React, { useEffect, useState } from 'react';
import {
  X,
  Play,
  Pause,
  Volume2,
  Mail,
  MapPin,
  ExternalLink,
  Copy,
  Check,
  Navigation,
  Clock,
  Users,
  BookOpen,
  HeartHandshake,
  ArrowRight,
  Flame,
} from 'lucide-react';
import { ChurchConfig, MediaResource } from '../types/church';
import { CHURCH_IMAGES } from '../data/defaultChurch';
import {
  buildWhatsAppUrl,
  MCC_COORDINATES,
  MCC_DIRECTIONS_MAPS_URL,
  resolveChurchMapsUrl,
} from '../utils/churchLogic';
import { LiquidMetalButton } from './ui/liquid-metal-button';
import { PENTECOSTAL_BELIEFS } from './FullSectionViews';

export type InfoModalMode =
  | { kind: 'about'; tab?: 'history' | 'beliefs' }
  | { kind: 'ministries' }
  | { kind: 'sermons' }
  | { kind: 'clergy' }
  | { kind: 'livestream' }
  | { kind: 'location' }
  | { kind: 'resource'; resource: MediaResource }
  | null;

interface MediaModalProps {
  mode: InfoModalMode;
  church: ChurchConfig;
  onClose: () => void;
  onPlanVisit: () => void;
  onRequestPrayer?: () => void;
  onNavigateSection?: (hash: string) => void;
}


export const MediaModal: React.FC<MediaModalProps> = ({
  mode,
  church,
  onClose,
  onPlanVisit,
  onRequestPrayer,
  onNavigateSection,
}) => {
  const [aboutTab, setAboutTab] = useState<'history' | 'beliefs'>('history');
  const [activeResource, setActiveResource] = useState<MediaResource | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(18);
  const [copiedMapLink, setCopiedMapLink] = useState(false);

  useEffect(() => {
    setIsPlaying(false);
    setProgress(18);
    setCopiedMapLink(false);
    setActiveResource(null);
    if (mode?.kind === 'about') {
      setAboutTab(mode.tab || 'history');
    }
  }, [mode]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setProgress((prev) => (prev >= 100 ? 0 : prev + 2));
    }, 500);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  useEffect(() => {
    if (!mode) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [mode, onClose]);

  if (!mode) return null;

  const isWideModal =
    mode.kind === 'about' ||
    mode.kind === 'ministries' ||
    mode.kind === 'sermons';

  const currentPlayingResource =
    mode.kind === 'resource' ? mode.resource : activeResource;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="info-modal-title"
      onClick={onClose}
    >
      <div
        className={`relative w-full bg-white border border-[#E5DFD6] rounded-t-3xl sm:rounded-3xl shadow-xl max-h-[92dvh] sm:max-h-[90vh] overflow-y-auto pb-[max(0.75rem,env(safe-area-inset-bottom))] ${
          isWideModal ? 'max-w-5xl' : 'max-w-2xl'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 bg-white border-b border-[#EAE5DD] px-5 sm:px-6 py-3.5 sm:py-4 flex items-center justify-between gap-3">
          <h2 id="info-modal-title" className="font-serif text-xl sm:text-2xl text-[#231F1D] truncate">
            {mode.kind === 'about' && `About ${church.churchName}`}
            {mode.kind === 'ministries' && 'Ministries & Prayer Fellowships'}
            {mode.kind === 'sermons' && 'Watch Sermons & Worship Stream'}
            {mode.kind === 'clergy' && 'Our Pastor'}
            {mode.kind === 'livestream' && 'Sunday Worship Livestream'}
            {mode.kind === 'location' && 'Church Location & Directions'}
            {mode.kind === 'resource' && mode.resource.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-11 h-11 min-w-[44px] min-h-[44px] shrink-0 inline-flex items-center justify-center text-[#6D635B] hover:text-[#231F1D] hover:bg-[#F7F5F1] rounded-full cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-6">
          {/* ABOUT: OUR HISTORY & WHAT WE BELIEVE */}
          {mode.kind === 'about' && (
            <div className="space-y-6">
              <div
                role="tablist"
                aria-label="About church sections"
                className="inline-flex w-full sm:w-auto items-center gap-1 p-1.5 bg-[#F7F5F1] border border-[#E5DDD0] rounded-2xl"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={aboutTab === 'history'}
                  onClick={() => setAboutTab('history')}
                  className={`flex-1 sm:flex-initial min-h-[44px] md:min-h-0 px-4 sm:px-5 py-2 text-xs font-semibold uppercase tracking-[0.12em] rounded-xl transition-colors whitespace-nowrap cursor-pointer ${
                    aboutTab === 'history'
                      ? 'bg-[#231F1D] text-white shadow-xs'
                      : 'text-[#574D44] hover:text-[#231F1D]'
                  }`}
                >
                  Our History
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={aboutTab === 'beliefs'}
                  onClick={() => setAboutTab('beliefs')}
                  className={`flex-1 sm:flex-initial min-h-[44px] md:min-h-0 px-4 sm:px-5 py-2 text-xs font-semibold uppercase tracking-[0.12em] rounded-xl transition-colors whitespace-nowrap cursor-pointer ${
                    aboutTab === 'beliefs'
                      ? 'bg-[#231F1D] text-white shadow-xs'
                      : 'text-[#574D44] hover:text-[#231F1D]'
                  }`}
                >
                  What We Believe
                </button>
              </div>

              {aboutTab === 'history' ? (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                    <div className="md:col-span-5 aspect-[4/3] overflow-hidden rounded-2xl bg-[#EBE6DF] border border-[#E5DDD0]">
                      <img
                        src={CHURCH_IMAGES.churchFrontWhite}
                        alt={church.churchName}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="md:col-span-7 space-y-3.5">
                      <p className="text-xs uppercase tracking-[0.16em] text-[#85613E] font-medium">
                        {church.malayalamName} · Est. {church.foundedYear} · {church.cityState}
                      </p>
                      <h3 className="font-serif text-3xl text-[#231F1D]">
                        Faithful Pentecostal Witness Since {church.foundedYear}
                      </h3>
                      <p className="text-base text-[#231F1D] leading-relaxed">
                        {church.welcomeBody}
                      </p>
                      <p className="text-base md:text-sm text-[#4A433E] leading-relaxed">
                        Founded in {church.foundedYear} in Athinilam, Wayanad, our congregation has gathered across generations for Spirit-led Sunday worship (8:30 AM – 11:30 AM), Children’s Sunday School (11:45 AM – 12:30 PM), Tuesday Ladies Prayer, Wednesday home cottage meetings, and Friday fasting prayer.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[#EAE5DD]">
                    <div className="p-4 rounded-2xl bg-[#FAF8F4] border border-[#E5DDD0]">
                      <p className="text-xs uppercase tracking-[0.14em] text-[#85613E] font-semibold">
                        1987 Foundation
                      </p>
                      <p className="mt-1.5 text-base md:text-sm text-[#3F3833] leading-relaxed">
                        Established in Athinilam as a local Pentecostal congregation anchored in prayer and Scripture.
                      </p>
                    </div>
                    <div className="p-4 rounded-2xl bg-[#FAF8F4] border border-[#E5DDD0]">
                      <p className="text-xs uppercase tracking-[0.14em] text-[#85613E] font-semibold">
                        {church.families.length} Church Households
                      </p>
                      <p className="mt-1.5 text-base md:text-sm text-[#3F3833] leading-relaxed">
                        A close-knit church family rotating midweek Wednesday cottage meetings across member homes.
                      </p>
                    </div>
                    <div className="p-4 rounded-2xl bg-[#FAF8F4] border border-[#E5DDD0]">
                      <p className="text-xs uppercase tracking-[0.14em] text-[#85613E] font-semibold">
                        Motto
                      </p>
                      <p className="mt-1.5 text-base md:text-sm font-serif italic text-[#231F1D]">
                        “{church.motto}”
                      </p>
                    </div>
                  </div>

                  <div className="pt-2 flex flex-wrap justify-end gap-3">
                    <LiquidMetalButton
                      size="sm"
                      onClick={() => setAboutTab('beliefs')}
                      label="Read What We Believe"
                    />
                    <LiquidMetalButton
                      size="sm"
                      onClick={() => {
                        onClose();
                        onPlanVisit();
                      }}
                      label="Plan a Sunday Visit"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="p-5 sm:p-6 rounded-2xl bg-[#FAF8F4] border border-[#E5DDD0]">
                    <p className="text-xs uppercase tracking-[0.16em] text-[#85613E] font-medium">
                      Statement of Faith · {church.denomination}
                    </p>
                    <h3 className="mt-1.5 font-serif text-2xl sm:text-3xl text-[#231F1D]">
                      What We Believe at {church.shortName || church.churchName}
                    </h3>
                    <p className="mt-2 text-base md:text-sm text-[#4A433E] leading-relaxed max-w-3xl">
                      Our faith and worship are centered on Jesus Christ crucified and risen, the authority of Scripture, and the active fellowship of the Holy Spirit.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {PENTECOSTAL_BELIEFS.map((belief) => (
                      <article
                        key={belief.title}
                        className="p-5 rounded-2xl bg-white border border-[#E5DDD0]"
                      >
                        <p className="text-xs uppercase tracking-[0.14em] text-[#85613E] font-medium">
                          {belief.ref}
                        </p>
                        <h4 className="mt-1 font-serif text-2xl text-[#231F1D]">
                          {belief.title}
                        </h4>
                        <p className="mt-2 text-base md:text-sm text-[#4A433E] leading-relaxed">
                          {belief.body}
                        </p>
                      </article>
                    ))}
                  </div>

                  <div className="pt-2 flex flex-wrap justify-end gap-3">
                    <LiquidMetalButton
                      size="sm"
                      onClick={() => setAboutTab('history')}
                      label="View Our History"
                    />
                    <LiquidMetalButton
                      size="sm"
                      onClick={() => {
                        onClose();
                        onPlanVisit();
                      }}
                      label="Plan a Sunday Visit"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* MINISTRIES: PRAYER FELLOWSHIP DETAILS */}
          {mode.kind === 'ministries' && (
            <div className="space-y-6">
              <div className="p-5 rounded-2xl bg-[#FAF8F4] border border-[#E5DDD0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.16em] text-[#85613E] font-medium">
                    Pentecostal Fellowship & Intercession
                  </p>
                  <h3 className="mt-1 font-serif text-2xl sm:text-3xl text-[#231F1D]">
                    Prayer & Fellowship Ministries
                  </h3>
                  <p className="mt-1 text-sm text-[#4A433E] max-w-2xl">
                    Join our weekly church prayer gatherings, Wednesday rotating cottage meetings, Sunday School, and monthly youth fellowship.
                  </p>
                </div>
                {onRequestPrayer && (
                  <LiquidMetalButton
                    size="sm"
                    onClick={() => {
                      onClose();
                      onRequestPrayer();
                    }}
                  >
                    <HeartHandshake className="w-4 h-4 text-[#D8B48A]" aria-hidden="true" />
                    <span>Request Prayer</span>
                  </LiquidMetalButton>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {church.groups.map((grp) => (
                  <article
                    key={grp.id}
                    className="p-5 rounded-2xl bg-white border border-[#E5DDD0] flex flex-col justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[#85613E] font-medium uppercase tracking-[0.12em]">
                        <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{grp.category}</span>
                      </div>
                      <h4 className="mt-1.5 font-serif text-2xl text-[#231F1D]">
                        {grp.name}
                      </h4>
                      <div className="mt-2 space-y-1 text-xs text-[#574D44]">
                        <p className="inline-flex items-center gap-1.5 font-medium text-[#231F1D]">
                          <Clock className="w-3.5 h-3.5 text-[#A07850]" aria-hidden="true" />
                          <span>{grp.schedule}</span>
                        </p>
                        <p className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#A07850]" aria-hidden="true" />
                          <span>
                            {grp.location}
                            {grp.leader ? ` · Led by ${grp.leader}` : ''}
                          </span>
                        </p>
                      </div>
                      <p className="mt-3 text-base md:text-sm text-[#4A433E] leading-relaxed">
                        {grp.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#F0ECE4] flex flex-wrap items-center gap-3">
                      <a
                        href={buildWhatsAppUrl(
                          church.phone,
                          `Praise the Lord! I would like more details about ${grp.name} at ${church.shortName || church.churchName}.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[44px] md:min-h-0 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#85613E] hover:text-[#231F1D]"
                      >
                        <span>Ask Fellowship Details</span>
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </article>
                ))}
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[#EAE5DD]">
                <a
                  href="#services"
                  onClick={(e) => {
                    onClose();
                    if (onNavigateSection) {
                      e.preventDefault();
                      onNavigateSection('#services');
                    }
                  }}
                  className="min-h-[44px] md:min-h-0 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.13em] text-[#231F1D] hover:text-[#85613E]"
                >
                  <Users className="w-4 h-4 text-[#A07850]" aria-hidden="true" />
                  <span>Jump to Weekly Schedule Section</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
                <LiquidMetalButton
                  size="sm"
                  onClick={() => {
                    onClose();
                    onPlanVisit();
                  }}
                  label="Plan a Visit"
                />
              </div>
            </div>
          )}

          {/* MINISTRIES: WATCH SERMON LINKS */}
          {mode.kind === 'sermons' && (
            <div className="space-y-6">
              <div className="relative min-h-[240px] sm:min-h-[260px] aspect-[16/9] sm:aspect-[16/7] rounded-2xl overflow-hidden bg-[#161311]">
                <img
                  src={CHURCH_IMAGES.heroSanctuary}
                  alt="Sunday Worship Livestream at the church"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover opacity-55"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/60 to-black/30 p-5 sm:p-8 flex flex-col justify-between text-white">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.16em] text-[#E4C29A] font-medium">
                        Live {church.livestreamSchedule}
                      </p>
                      <h3 className="mt-1 font-serif text-xl sm:text-3xl">
                        {currentPlayingResource
                          ? currentPlayingResource.title
                          : 'Sunday Worship Livestream & Sermon Archive'}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsPlaying((p) => !p)}
                      aria-label={isPlaying ? 'Pause worship stream' : 'Play worship stream'}
                      className="w-13 h-13 rounded-full bg-[#A07850] hover:bg-[#85613E] text-white flex items-center justify-center shrink-0 cursor-pointer shadow-lg"
                    >
                      {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
                    </button>
                  </div>

                  <div className="space-y-2 max-w-xl">
                    <div className="flex items-center justify-between text-xs text-white/85 gap-2">
                      <span className="inline-flex items-center gap-1.5 min-w-0">
                        <Volume2 className="w-3.5 h-3.5 text-[#D4B48E] shrink-0" aria-hidden="true" />
                        <span className="truncate">
                          {isPlaying
                            ? `Playing ${currentPlayingResource ? currentPlayingResource.title : 'Sunday Worship Service'}`
                            : 'Select a sermon below or press Play for Sunday stream'}
                        </span>
                      </span>
                      <span className="tabular-nums shrink-0">
                        {currentPlayingResource ? currentPlayingResource.duration : 'Live Stream'}
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-white/25 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#D4B48E] transition-all duration-300"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {church.resources.map((res) => {
                  const selected = activeResource?.id === res.id;
                  return (
                    <article
                      key={res.id}
                      className={`rounded-2xl border p-4 flex flex-col justify-between gap-4 transition-colors ${
                        selected
                          ? 'bg-[#FAF7F2] border-[#A07850]'
                          : 'bg-white border-[#E5DDD0]'
                      }`}
                    >
                      <div>
                        <div className="relative aspect-video rounded-xl overflow-hidden bg-[#1D1916] mb-3">
                          <img
                            src={res.thumbnail}
                            alt={res.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-black/35 flex items-center justify-center">
                            <button
                              type="button"
                              onClick={() => {
                                setActiveResource(res);
                                setIsPlaying(true);
                                setProgress(12);
                              }}
                              aria-label={`Play ${res.title}`}
                              className="w-11 h-11 rounded-full bg-white/95 text-[#231F1D] hover:bg-[#A07850] hover:text-white flex items-center justify-center cursor-pointer transition-colors"
                            >
                              <Play className="w-4 h-4 fill-current ml-0.5" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                        <p className="text-xs text-[#85613E] font-medium uppercase tracking-[0.11em]">
                          {res.category} · {res.scriptureRef}
                        </p>
                        <h4 className="mt-1 font-serif text-xl text-[#231F1D]">
                          {res.title}
                        </h4>
                        <p className="mt-1.5 text-xs text-[#4A433E] leading-relaxed">
                          {res.summaryNotes}
                        </p>
                      </div>

                      <LiquidMetalButton
                        size="sm"
                        className="w-full"
                        onClick={() => {
                          setActiveResource(res);
                          setIsPlaying(true);
                          setProgress(12);
                        }}
                        label={selected && isPlaying ? 'Playing Now' : res.playlistLabel}
                      />
                    </article>
                  );
                })}
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[#EAE5DD]">
                <a
                  href="#media"
                  onClick={(e) => {
                    onClose();
                    if (onNavigateSection) {
                      e.preventDefault();
                      onNavigateSection('#media');
                    }
                  }}
                  className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.13em] text-[#231F1D] hover:text-[#85613E]"
                >
                  <BookOpen className="w-4 h-4 text-[#A07850]" aria-hidden="true" />
                  <span>View Popular Resources Section</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
                <LiquidMetalButton
                  size="sm"
                  href={buildWhatsAppUrl(
                    church.phone,
                    `Praise the Lord! Could you share the latest Sunday sermon link for ${church.shortName || church.churchName}?`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>Request Sermon Link on WhatsApp</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </LiquidMetalButton>
              </div>
            </div>
          )}

          {mode.kind === 'clergy' && (
            <div className="space-y-5">
              <p className="text-sm text-[#4A433E]">
                {church.connectBody} Reach out directly to our pastor:
              </p>
              <div className="divide-y divide-[#EAE5DD] border-y border-[#EAE5DD]">
                {church.clergy.map((member) => (
                  <div key={member.id} className="py-5 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                    <div className="flex items-start gap-4">
                      {member.photoUrl && (
                        <img
                          src={member.photoUrl}
                          alt={member.name}
                          referrerPolicy="no-referrer"
                          className="w-20 h-20 object-cover object-top border border-[#E5DFD6] shrink-0"
                        />
                      )}
                      <div>
                        <h3 className="font-serif text-2xl text-[#231F1D]">{member.name}</h3>
                        <p className="text-xs uppercase tracking-[0.12em] text-[#85613E] font-medium mt-0.5">
                          {member.role}
                        </p>
                        {member.phone && (
                          <p className="text-xs text-[#231F1D] font-medium mt-1 tabular-nums">
                            Ph: {member.phone}
                          </p>
                        )}
                        <p className="mt-2 text-sm text-[#4A433E] leading-relaxed max-w-md">
                          {member.bio}
                        </p>
                      </div>
                    </div>
                    <LiquidMetalButton
                      size="sm"
                      href={`mailto:${member.email}`}
                      className="self-start"
                    >
                      <Mail className="w-3.5 h-3.5 text-[#D8B48A]" aria-hidden="true" />
                      <span>Email</span>
                    </LiquidMetalButton>
                  </div>
                ))}
              </div>
            </div>
          )}

          {mode.kind === 'livestream' && (
            <div className="space-y-5">
              <div className="relative aspect-video bg-[#161311] overflow-hidden rounded-2xl">
                <img
                  src={CHURCH_IMAGES.heroSanctuary}
                  alt="Church livestream preview"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover opacity-70"
                />
                <div className="absolute inset-0 bg-black/45 flex flex-col items-center justify-center p-6 text-center text-white">
                  <button
                    type="button"
                    onClick={() => setIsPlaying((p) => !p)}
                    aria-label={isPlaying ? 'Pause stream preview' : 'Play stream preview'}
                    className="w-16 h-16 rounded-full bg-[#A07850] hover:bg-[#85613E] text-white flex items-center justify-center mb-4 transition-colors cursor-pointer"
                  >
                    {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
                  </button>
                  <p className="font-serif text-2xl">
                    {isPlaying ? 'Playing Recent Sunday Worship Archive' : 'Church Worship Stream'}
                  </p>
                  <p className="text-xs uppercase tracking-[0.15em] text-[#D4B48E] mt-2">
                    Live {church.livestreamSchedule}
                  </p>
                </div>
              </div>
              <p className="text-sm text-[#4A433E] leading-relaxed">
                Our Sunday worship service is broadcast weekly at {church.livestreamSchedule} for homebound church members and visitors joining from afar.
              </p>
            </div>
          )}

          {mode.kind === 'location' && (() => {
            const directMapsUrl = resolveChurchMapsUrl(
              church.mapsQuery,
              church.address
            );
            const handleCopyMapLink = async () => {
              try {
                await navigator.clipboard.writeText(directMapsUrl);
                setCopiedMapLink(true);
                window.setTimeout(() => setCopiedMapLink(false), 2500);
              } catch {
                // Ignore clipboard denial
              }
            };
            const { lat, lng } = MCC_COORDINATES;
            const osmEmbedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${lng - 0.006},${lat - 0.005},${lng + 0.006},${lat + 0.005}&layer=mapnik&marker=${lat},${lng}`;

            return (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-[0.15em] text-[#85613E] font-semibold">
                      {church.malayalamName}
                    </p>
                    <p className="text-base font-medium text-[#231F1D] mt-1">
                      {church.address}
                    </p>
                    <p className="text-xs text-[#6D635B] mt-1 tabular-nums">
                      GPS Pin: {lat.toFixed(6)}, {lng.toFixed(6)}
                    </p>
                  </div>
                </div>

                <div className="aspect-[4/3] sm:aspect-[16/10] w-full overflow-hidden border border-[#E5DFD6] rounded-2xl bg-[#F7F5F1]">
                  <iframe
                    title={`${church.churchName} Location Map`}
                    src={osmEmbedUrl}
                    className="w-full h-full border-0 block"
                    loading="lazy"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <LiquidMetalButton
                    size="sm"
                    href={directMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MapPin className="w-3.5 h-3.5 text-[#D8B48A]" aria-hidden="true" />
                    <span>Open in Google Maps</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </LiquidMetalButton>

                  <LiquidMetalButton
                    size="sm"
                    href={MCC_DIRECTIONS_MAPS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Navigation className="w-3.5 h-3.5 text-[#D8B48A]" aria-hidden="true" />
                    <span>Get Directions</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </LiquidMetalButton>

                  <LiquidMetalButton
                    size="sm"
                    onClick={handleCopyMapLink}
                  >
                    {copiedMapLink ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
                        <span className="text-emerald-200">Link Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-[#D8B48A]" aria-hidden="true" />
                        <span>Copy Map Link</span>
                      </>
                    )}
                  </LiquidMetalButton>
                </div>

                <div className="p-3 bg-[#FAF8F4] border border-[#E5DFD6] rounded-xl text-xs text-[#4A433E] break-all select-all">
                  {directMapsUrl}
                </div>
              </div>
            );
          })()}

          {mode.kind === 'resource' && (
            <div className="space-y-5">
              <div className="relative aspect-video bg-[#161311] overflow-hidden rounded-2xl">
                <img
                  src={mode.resource.thumbnail}
                  alt={mode.resource.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover opacity-75"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex flex-col justify-end p-5 text-white">
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => setIsPlaying((p) => !p)}
                      aria-label={isPlaying ? 'Pause teaching audio' : 'Play teaching audio'}
                      className="w-12 h-12 rounded-full bg-[#A07850] hover:bg-[#85613E] flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
                    </button>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between text-xs text-white/85 mb-1.5">
                        <span className="inline-flex items-center gap-1.5">
                          <Volume2 className="w-3.5 h-3.5 text-[#D4B48E]" aria-hidden="true" />
                          <span>{isPlaying ? 'Playing' : 'Ready to play'}</span>
                        </span>
                        <span className="tabular-nums">{mode.resource.duration}</span>
                      </div>
                      <div className="h-1.5 w-full bg-white/25 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#D4B48E] transition-all duration-300"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#6D635B]">
                  <span className="font-medium text-[#85613E]">{mode.resource.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{mode.resource.speaker}</span>
                  <span aria-hidden="true">·</span>
                  <span>{mode.resource.scriptureRef}</span>
                </div>
                <p className="text-base md:text-[15px] text-[#231F1D] leading-relaxed">
                  {mode.resource.summaryNotes}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
