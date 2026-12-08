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

const PENTECOSTAL_BELIEFS = [
  {
    title: 'Christ Crucified & Risen',
    ref: '1 Corinthians 1:23–24',
    body: 'We proclaim Jesus Christ, eternal Son of God, crucified for our sins, bodily risen from the dead, and returning in glory as Lord and Savior.',
  },
  {
    title: 'Authority of Holy Scripture',
    ref: '2 Timothy 3:16',
    body: 'We believe the 66 books of the Old and New Testaments are the inspired, infallible Word of God—our supreme guide for faith, holiness, and family life.',
  },
  {
    title: 'Salvation by Grace Through Faith',
    ref: 'Ephesians 2:8–9',
    body: 'Repentance toward God and faith in the Lord Jesus Christ bring new birth, forgiveness, and eternal life by God’s grace alone.',
  },
  {
    title: 'Baptism in the Holy Spirit & Worship',
    ref: 'Acts 2:4 · John 4:24',
    body: 'As a Pentecostal fellowship, we embrace Spirit-led worship, spiritual gifts, earnest intercession, and holy living empowered by the Holy Spirit.',
  },
  {
    title: 'Water Baptism & Breaking of Bread',
    ref: 'Matthew 28:19 · 1 Corinthians 11:24–26',
    body: 'We observe believer’s baptism by immersion in the name of the Father, Son, and Holy Spirit, and gather regularly around the Lord’s Table.',
  },
  {
    title: 'Fellowship, Prayer & Mission',
    ref: 'Acts 2:42 · Matthew 28:19–20',
    body: 'We are committed to praying together in church, cottage homes, and fasting gatherings while sharing the Gospel in Athinilam and beyond.',
  },
];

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
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="info-modal-title"
      onClick={onClose}
    >
      <div
        className={`relative w-full bg-white border border-[#E5DFD6] rounded-3xl shadow-xl max-h-[90vh] overflow-y-auto ${
          isWideModal ? 'max-w-5xl' : 'max-w-2xl'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 bg-white border-b border-[#EAE5DD] px-6 py-4 flex items-center justify-between gap-4">
          <h2 id="info-modal-title" className="font-serif text-2xl text-[#231F1D]">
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
            className="w-10 h-10 inline-flex items-center justify-center text-[#6D635B] hover:text-[#231F1D] hover:bg-[#F7F5F1] rounded-full cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* ABOUT: OUR HISTORY & WHAT WE BELIEVE */}
          {mode.kind === 'about' && (
            <div className="space-y-6">
              <div
                role="tablist"
                aria-label="About church sections"
                className="inline-flex items-center gap-1 p-1.5 bg-[#F7F5F1] border border-[#E5DDD0] rounded-2xl"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={aboutTab === 'history'}
                  onClick={() => setAboutTab('history')}
                  className={`px-5 py-2 text-xs font-semibold uppercase tracking-[0.12em] rounded-xl transition-colors whitespace-nowrap cursor-pointer ${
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
                  className={`px-5 py-2 text-xs font-semibold uppercase tracking-[0.12em] rounded-xl transition-colors whitespace-nowrap cursor-pointer ${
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
                      <p className="text-sm text-[#4A433E] leading-relaxed">
                        Founded in {church.foundedYear} in Athinilam, Wayanad, our congregation has gathered across generations for Spirit-led Sunday worship (8:30 AM – 11:30 AM), Children’s Sunday School (11:45 AM – 12:30 PM), Tuesday Ladies Prayer, Wednesday home cottage meetings, and Friday fasting prayer.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[#EAE5DD]">
                    <div className="p-4 rounded-2xl bg-[#FAF8F4] border border-[#E5DDD0]">
                      <p className="text-xs uppercase tracking-[0.14em] text-[#85613E] font-semibold">
                        1987 Foundation
                      </p>
                      <p className="mt-1.5 text-sm text-[#3F3833] leading-relaxed">
                        Established in Athinilam as a local Pentecostal congregation anchored in prayer and Scripture.
                      </p>
                    </div>
                    <div className="p-4 rounded-2xl bg-[#FAF8F4] border border-[#E5DDD0]">
                      <p className="text-xs uppercase tracking-[0.14em] text-[#85613E] font-semibold">
                        {church.families.length} Church Households
                      </p>
                      <p className="mt-1.5 text-sm text-[#3F3833] leading-relaxed">
                        A close-knit church family rotating midweek Wednesday cottage meetings across member homes.
                      </p>
                    </div>
                    <div className="p-4 rounded-2xl bg-[#FAF8F4] border border-[#E5DDD0]">
                      <p className="text-xs uppercase tracking-[0.14em] text-[#85613E] font-semibold">
                        Motto
                      </p>
                      <p className="mt-1.5 text-sm font-serif italic text-[#231F1D]">
                        “{church.motto}”
                      </p>
                    </div>
                  </div>

                  <div className="pt-2 flex flex-wrap justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setAboutTab('beliefs')}
                      className="px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#231F1D] border border-[#C7B9A5] hover:border-[#A07850] rounded-full cursor-pointer"
                    >
                      Read What We Believe
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onPlanVisit();
                      }}
                      className="px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white bg-[#A07850] hover:bg-[#85613E] rounded-full cursor-pointer"
                    >
                      Plan a Sunday Visit
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="p-5 sm:p-6 rounded-2xl bg-[#FAF8F4] border border-[#E5DDD0]">
                    <p className="text-xs uppercase tracking-[0.16em] text-[#85613E] font-medium">
                      Statement of Faith · {church.denomination}
                    </p>
                    <h3 className="mt-1.5 font-serif text-3xl text-[#231F1D]">
                      What We Believe at {church.shortName || church.churchName}
                    </h3>
                    <p className="mt-2 text-sm text-[#4A433E] leading-relaxed max-w-3xl">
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
                        <p className="mt-2 text-sm text-[#4A433E] leading-relaxed">
                          {belief.body}
                        </p>
                      </article>
                    ))}
                  </div>

                  <div className="pt-2 flex flex-wrap justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setAboutTab('history')}
                      className="px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#231F1D] border border-[#C7B9A5] hover:border-[#A07850] rounded-full cursor-pointer"
                    >
                      View Our History
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onPlanVisit();
                      }}
                      className="px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white bg-[#A07850] hover:bg-[#85613E] rounded-full cursor-pointer"
                    >
                      Plan a Sunday Visit
                    </button>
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
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onRequestPrayer();
                    }}
                    className="btn-modern inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.13em] text-white bg-[#A07850] hover:bg-[#85613E] rounded-full whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <HeartHandshake className="w-4 h-4" aria-hidden="true" />
                    <span>Request Prayer</span>
                  </button>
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
                      <p className="mt-3 text-sm text-[#4A433E] leading-relaxed">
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
                        className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#85613E] hover:text-[#231F1D]"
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
                  className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.13em] text-[#231F1D] hover:text-[#85613E]"
                >
                  <Users className="w-4 h-4 text-[#A07850]" aria-hidden="true" />
                  <span>Jump to Weekly Schedule Section</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onPlanVisit();
                  }}
                  className="px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white bg-[#231F1D] hover:bg-[#3A322C] rounded-full cursor-pointer"
                >
                  Plan a Visit
                </button>
              </div>
            </div>
          )}

          {/* MINISTRIES: WATCH SERMON LINKS */}
          {mode.kind === 'sermons' && (
            <div className="space-y-6">
              <div className="relative aspect-[16/7] rounded-2xl overflow-hidden bg-[#161311]">
                <img
                  src={CHURCH_IMAGES.heroSanctuary}
                  alt="Sunday Worship Livestream at the church"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover opacity-55"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/60 to-black/30 p-6 sm:p-8 flex flex-col justify-between text-white">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.16em] text-[#E4C29A] font-medium">
                        Live {church.livestreamSchedule}
                      </p>
                      <h3 className="mt-1 font-serif text-2xl sm:text-3xl">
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
                    <div className="flex items-center justify-between text-xs text-white/85">
                      <span className="inline-flex items-center gap-1.5">
                        <Volume2 className="w-3.5 h-3.5 text-[#D4B48E]" aria-hidden="true" />
                        <span>
                          {isPlaying
                            ? `Playing ${currentPlayingResource ? currentPlayingResource.title : 'Sunday Worship Service'}`
                            : 'Select a sermon below or press Play for Sunday stream'}
                        </span>
                      </span>
                      <span className="tabular-nums">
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
                              className="w-10 h-10 rounded-full bg-white/95 text-[#231F1D] hover:bg-[#A07850] hover:text-white flex items-center justify-center cursor-pointer transition-colors"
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

                      <button
                        type="button"
                        onClick={() => {
                          setActiveResource(res);
                          setIsPlaying(true);
                          setProgress(12);
                        }}
                        className="w-full py-2 px-4 text-xs font-semibold uppercase tracking-[0.12em] text-[#231F1D] border border-[#A07850] hover:bg-[#A07850] hover:text-white rounded-full cursor-pointer transition-colors"
                      >
                        {selected && isPlaying ? 'Playing Now' : res.playlistLabel}
                      </button>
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
                <a
                  href={buildWhatsAppUrl(
                    church.phone,
                    `Praise the Lord! Could you share the latest Sunday sermon link for ${church.shortName || church.churchName}?`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold uppercase tracking-[0.13em] text-white bg-[#231F1D] hover:bg-[#3A322C] rounded-full"
                >
                  <span>Request Sermon Link on WhatsApp</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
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
                    <a
                      href={`mailto:${member.email}`}
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#231F1D] border border-[#D4C9BA] hover:border-[#A07850] rounded-full shrink-0 self-start"
                    >
                      <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Email</span>
                    </a>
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

                <div className="aspect-[16/10] w-full overflow-hidden border border-[#E5DFD6] rounded-2xl bg-[#F7F5F1]">
                  <iframe
                    title={`${church.churchName} Location Map`}
                    src={osmEmbedUrl}
                    className="w-full h-full border-0"
                    loading="lazy"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={directMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.13em] text-white bg-[#A07850] hover:bg-[#85613E] rounded-full transition-colors"
                  >
                    <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Open in Google Maps</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>

                  <a
                    href={MCC_DIRECTIONS_MAPS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.13em] text-[#231F1D] border border-[#C7B9A5] hover:border-[#A07850] rounded-full transition-colors"
                  >
                    <Navigation className="w-3.5 h-3.5 text-[#85613E]" aria-hidden="true" />
                    <span>Get Directions</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyMapLink}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#4A433E] bg-[#F7F5F1] hover:bg-[#EDE8DF] border border-[#E5DFD6] rounded-full transition-colors cursor-pointer"
                  >
                    {copiedMapLink ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                        <span>Link Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Copy Map Link</span>
                      </>
                    )}
                  </button>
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
                <p className="text-[15px] text-[#231F1D] leading-relaxed">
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
