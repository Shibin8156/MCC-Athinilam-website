import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Clock,
  ExternalLink,
  Flame,
  HeartHandshake,
  MapPin,
  Pause,
  Play,
  Users,
  Volume2,
} from 'lucide-react';
import { ChurchConfig, MediaResource } from '../types/church';
import { CHURCH_IMAGES } from '../data/defaultChurch';
import { buildWhatsAppUrl } from '../utils/churchLogic';
import { LiquidMetalButton } from './ui/liquid-metal-button';

export const PENTECOSTAL_BELIEFS = [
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
] as const;

interface AboutFullSectionProps {
  church: ChurchConfig;
  initialTab?: 'history' | 'beliefs';
  onBackHome: () => void;
  onPlanVisit: () => void;
}

export const AboutFullSection: React.FC<AboutFullSectionProps> = ({
  church,
  initialTab = 'history',
  onBackHome,
  onPlanVisit,
}) => {
  const [aboutTab, setAboutTab] = useState<'history' | 'beliefs'>(initialTab);

  useEffect(() => {
    setAboutTab(initialTab);
  }, [initialTab]);

  return (
    <section
      id="about-full"
      className="relative bg-transparent pt-28 lg:pt-32 pb-20 lg:pb-24 min-h-[82vh] overflow-hidden"
    >
      <div className="max-w-6xl mx-auto px-6 lg:px-10">
        <div className="mb-6">
          <LiquidMetalButton size="sm" onClick={onBackHome}>
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Church Home</span>
          </LiquidMetalButton>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5 mb-8">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[#6B4C2E] font-semibold mb-1.5">
              {church.malayalamName} · Est. {church.foundedYear} · {church.cityState}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[44px] leading-[1.12] font-semibold text-[#1A1D2E]">
              About {church.churchName}
            </h1>
            <p className="mt-2.5 text-base text-[#252A3D] max-w-2xl leading-relaxed">
              Explore our Pentecostal heritage in Athinilam since {church.foundedYear} and the Biblical convictions that anchor our worship and church family.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="About church full view tabs"
            className="inline-flex flex-wrap items-center gap-1 p-1.5 bg-white/88 backdrop-blur-md border border-[#1A1D2E]/12 rounded-2xl shadow-xs self-start lg:self-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={aboutTab === 'history'}
              onClick={() => setAboutTab('history')}
              className={`min-h-[44px] md:min-h-0 px-4 sm:px-5 py-2 text-xs font-semibold uppercase tracking-[0.12em] rounded-xl transition-colors whitespace-nowrap cursor-pointer ${
                aboutTab === 'history'
                  ? 'bg-[#1A1D2E] text-white shadow-xs'
                  : 'text-[#32384F] hover:text-[#1A1D2E] hover:bg-[#EEF1FF]/70'
              }`}
            >
              Our History
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={aboutTab === 'beliefs'}
              onClick={() => setAboutTab('beliefs')}
              className={`min-h-[44px] md:min-h-0 px-4 sm:px-5 py-2 text-xs font-semibold uppercase tracking-[0.12em] rounded-xl transition-colors whitespace-nowrap cursor-pointer ${
                aboutTab === 'beliefs'
                  ? 'bg-[#1A1D2E] text-white shadow-xs'
                  : 'text-[#32384F] hover:text-[#1A1D2E] hover:bg-[#EEF1FF]/70'
              }`}
            >
              What We Believe
            </button>
          </div>
        </div>

        {aboutTab === 'history' ? (
          <div className="space-y-8">
            <div className="bg-white/88 backdrop-blur-md border border-[#1A1D2E]/12 rounded-3xl p-6 sm:p-8 lg:p-10 shadow-sm">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                <div className="lg:col-span-5 aspect-[4/3] overflow-hidden rounded-2xl bg-[#EBE6DF] border border-[#E5DDD0] shadow-md">
                  <img
                    src={CHURCH_IMAGES.churchFrontWhite}
                    alt={church.churchName}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="lg:col-span-7 space-y-4">
                  <p className="text-xs uppercase tracking-[0.16em] text-[#6B4C2E] font-semibold">
                    Pentecostal Witness Since {church.foundedYear}
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#1A1D2E] leading-tight">
                    Faithful Worship &amp; Prayer Across Generations
                  </h2>
                  <p className="text-base text-[#252A3D] leading-relaxed">
                    {church.welcomeBody}
                  </p>
                  <p className="text-base md:text-[15px] text-[#32384F] leading-relaxed">
                    Founded in {church.foundedYear} in Athinilam, Wayanad, our church has gathered across generations for Spirit-led Malayalam Sunday worship (8:30 AM – 11:30 AM), Children’s Sunday School (11:45 AM – 12:30 PM), Tuesday Ladies Prayer, Wednesday home cottage meetings, and Friday fasting prayer.
                  </p>
                  <div className="pt-2 flex flex-wrap gap-3">
                    <LiquidMetalButton
                      size="sm"
                      onClick={() => setAboutTab('beliefs')}
                      label="Read What We Believe"
                    />
                    <LiquidMetalButton
                      size="sm"
                      onClick={onPlanVisit}
                      label="Plan a Sunday Visit"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <article className="p-6 rounded-3xl bg-white/88 backdrop-blur-md border border-[#1A1D2E]/12 shadow-xs">
                <p className="text-xs uppercase tracking-[0.15em] text-[#6B4C2E] font-semibold">
                  {church.foundedYear} Foundation
                </p>
                <h3 className="mt-2 font-display text-xl font-semibold text-[#1A1D2E]">
                  Rooted in Athinilam
                </h3>
                <p className="mt-2 text-base md:text-sm text-[#32384F] leading-relaxed">
                  Established in Athinilam as a Pentecostal church anchored in prayer, Scripture, and Spirit-led worship.
                </p>
              </article>

              <article className="p-6 rounded-3xl bg-white/88 backdrop-blur-md border border-[#1A1D2E]/12 shadow-xs">
                <p className="text-xs uppercase tracking-[0.15em] text-[#6B4C2E] font-semibold">
                  {church.families.length} Church Households
                </p>
                <h3 className="mt-2 font-display text-xl font-semibold text-[#1A1D2E]">
                  Close-Knit Church Family
                </h3>
                <p className="mt-2 text-base md:text-sm text-[#32384F] leading-relaxed">
                  Growing together in faith while rotating midweek Wednesday night cottage meetings across member homes.
                </p>
              </article>

              <article className="p-6 rounded-3xl bg-white/88 backdrop-blur-md border border-[#1A1D2E]/12 shadow-xs">
                <p className="text-xs uppercase tracking-[0.15em] text-[#6B4C2E] font-semibold">
                  Our Church Motto
                </p>
                <h3 className="mt-2 font-display text-xl font-semibold text-[#1A1D2E]">
                  “{church.motto}”
                </h3>
                <p className="mt-2 text-base md:text-sm text-[#32384F] leading-relaxed">
                  1 Corinthians 1:23–24 guides every Sunday message, fellowship meal, and community outreach.
                </p>
              </article>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="p-6 sm:p-8 rounded-3xl bg-white/88 backdrop-blur-md border border-[#1A1D2E]/12 shadow-sm">
              <p className="text-xs uppercase tracking-[0.16em] text-[#6B4C2E] font-semibold">
                Statement of Faith · {church.denomination}
              </p>
              <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold text-[#1A1D2E]">
                What We Believe at {church.shortName || church.churchName}
              </h2>
              <p className="mt-2 text-base text-[#252A3D] leading-relaxed max-w-3xl">
                Our faith and worship are centered on Jesus Christ crucified and risen, the authority of Holy Scripture, and the active fellowship of the Holy Spirit.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {PENTECOSTAL_BELIEFS.map((belief) => (
                <article
                  key={belief.title}
                  className="p-6 rounded-3xl bg-white/88 backdrop-blur-md border border-[#1A1D2E]/12 shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <p className="text-xs uppercase tracking-[0.14em] text-[#6B4C2E] font-semibold">
                      {belief.ref}
                    </p>
                    <h3 className="mt-1.5 font-display text-2xl font-semibold text-[#1A1D2E]">
                      {belief.title}
                    </h3>
                    <p className="mt-2.5 text-base md:text-sm text-[#32384F] leading-relaxed">
                      {belief.body}
                    </p>
                  </div>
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
                onClick={onPlanVisit}
                label="Plan a Sunday Visit"
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

interface MinistriesFullSectionProps {
  church: ChurchConfig;
  onBackHome: () => void;
  onRequestPrayer: () => void;
  onPlanVisit: () => void;
  onOpenSchedule: () => void;
}

export const MinistriesFullSection: React.FC<MinistriesFullSectionProps> = ({
  church,
  onBackHome,
  onRequestPrayer,
  onPlanVisit,
  onOpenSchedule,
}) => {
  return (
    <section
      id="ministries-full"
      className="relative bg-transparent pt-28 lg:pt-32 pb-20 lg:pb-24 min-h-[82vh] overflow-hidden"
    >
      <div className="max-w-6xl mx-auto px-6 lg:px-10">
        <div className="mb-6">
          <LiquidMetalButton size="sm" onClick={onBackHome}>
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Church Home</span>
          </LiquidMetalButton>
        </div>

        <div className="p-6 sm:p-8 rounded-3xl bg-white/88 backdrop-blur-md border border-[#1A1D2E]/12 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-8">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[#6B4C2E] font-semibold">
              Pentecostal Fellowship &amp; Intercession
            </p>
            <h1 className="mt-1.5 font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[#1A1D2E]">
              Prayer &amp; Fellowship Ministries
            </h1>
            <p className="mt-2 text-base text-[#252A3D] max-w-2xl leading-relaxed">
              Join our weekly Malayalam church prayer gatherings, Wednesday rotating cottage meetings, Sunday School, and monthly youth fellowship.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <LiquidMetalButton size="sm" onClick={onRequestPrayer}>
              <HeartHandshake className="w-4 h-4 text-[#D8B48A]" aria-hidden="true" />
              <span>Request Prayer</span>
            </LiquidMetalButton>
            <LiquidMetalButton size="sm" onClick={onPlanVisit} label="Plan a Visit" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {church.groups.map((grp) => (
            <article
              key={grp.id}
              className="p-6 rounded-3xl bg-white/88 backdrop-blur-md border border-[#1A1D2E]/12 shadow-xs flex flex-col justify-between gap-5"
            >
              <div>
                <div className="flex items-center gap-2 text-xs text-[#6B4C2E] font-semibold uppercase tracking-[0.12em]">
                  <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{grp.category}</span>
                </div>
                <h2 className="mt-2 font-display text-2xl font-semibold text-[#1A1D2E]">
                  {grp.name}
                </h2>
                <div className="mt-3 space-y-1.5 text-sm md:text-xs text-[#32384F]">
                  <p className="inline-flex items-center gap-1.5 font-semibold text-[#1A1D2E]">
                    <Clock className="w-3.5 h-3.5 text-[#85613E]" aria-hidden="true" />
                    <span>{grp.schedule}</span>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#85613E] shrink-0" aria-hidden="true" />
                    <span>
                      {grp.location}
                      {grp.leader ? ` · Led by ${grp.leader}` : ''}
                    </span>
                  </p>
                </div>
                <p className="mt-3.5 text-base md:text-sm text-[#252A3D] leading-relaxed">
                  {grp.description}
                </p>
              </div>

              <div className="pt-4 border-t border-[#1A1D2E]/10 flex items-center justify-between gap-3">
                <a
                  href={buildWhatsAppUrl(
                    church.phone,
                    `Praise the Lord! I would like more details about ${grp.name} at ${church.shortName || church.churchName}.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 min-h-[44px] md:min-h-0 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-[#6B4C2E] hover:text-[#1A1D2E]"
                >
                  <span>Ask Fellowship Details</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-10 pt-6 border-t border-[#1A1D2E]/10 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onOpenSchedule}
            className="inline-flex items-center gap-2 min-h-[44px] md:min-h-0 py-1 text-xs font-semibold uppercase tracking-[0.13em] text-[#1A1D2E] hover:text-[#4A5CE2] cursor-pointer"
          >
            <Users className="w-4 h-4 text-[#6B4C2E]" aria-hidden="true" />
            <span>Open Full Weekly Schedule</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <LiquidMetalButton size="sm" onClick={onPlanVisit} label="Plan a Visit" />
        </div>
      </div>
    </section>
  );
};

interface SermonsFullSectionProps {
  church: ChurchConfig;
  onBackHome: () => void;
  onOpenResourcesSection: () => void;
}

export const SermonsFullSection: React.FC<SermonsFullSectionProps> = ({
  church,
  onBackHome,
  onOpenResourcesSection,
}) => {
  const [activeResource, setActiveResource] = useState<MediaResource | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(18);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setProgress((prev) => (prev >= 100 ? 0 : prev + 2));
    }, 500);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  return (
    <section
      id="sermons-full"
      className="relative bg-transparent pt-28 lg:pt-32 pb-20 lg:pb-24 min-h-[82vh] overflow-hidden"
    >
      <div className="max-w-6xl mx-auto px-6 lg:px-10 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <LiquidMetalButton size="sm" onClick={onBackHome}>
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Church Home</span>
          </LiquidMetalButton>
        </div>

        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-[#6B4C2E] font-semibold mb-1.5">
            Malayalam Teaching &amp; Worship Archive
          </p>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-[44px] font-semibold text-[#1A1D2E]">
            Watch Sermons &amp; Worship Stream
          </h1>
          <p className="mt-2 text-base text-[#252A3D] max-w-2xl leading-relaxed">
            Listen to weekly Malayalam sermons, Wednesday cottage meeting Bible reflections, and Sunday worship livestreams.
          </p>
        </div>

        {/* Widescreen Livestream / Active Sermon Banner */}
        <div className="relative aspect-[4/3] sm:aspect-[16/7] min-h-[260px] rounded-3xl overflow-hidden bg-[#161311] shadow-xl">
          <img
            src={CHURCH_IMAGES.heroSanctuary}
            alt="Sunday Worship Livestream at the church"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/60 to-black/30 p-6 sm:p-10 flex flex-col justify-between text-white">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-[#E4C29A] font-semibold">
                  Live {church.livestreamSchedule}
                </p>
                <h2 className="mt-1.5 font-display text-2xl sm:text-3xl lg:text-4xl font-semibold">
                  {activeResource
                    ? activeResource.title
                    : 'Sunday Worship Livestream & Sermon Archive'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                aria-label={isPlaying ? 'Pause worship stream' : 'Play worship stream'}
                className="w-14 h-14 rounded-full bg-[#A07850] hover:bg-[#85613E] text-white flex items-center justify-center shrink-0 cursor-pointer shadow-lg transition-colors"
              >
                {isPlaying ? (
                  <Pause className="w-5 h-5" />
                ) : (
                  <Play className="w-5 h-5 ml-0.5" />
                )}
              </button>
            </div>

            <div className="space-y-2.5 max-w-2xl">
              <div className="flex items-center justify-between text-xs sm:text-sm text-white/88">
                <span className="inline-flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-[#D4B48E]" aria-hidden="true" />
                  <span>
                    {isPlaying
                      ? `Playing ${activeResource ? activeResource.title : 'Sunday Worship Service'}`
                      : 'Select a sermon below or press Play for Sunday stream'}
                  </span>
                </span>
                <span className="tabular-nums font-medium">
                  {activeResource ? activeResource.duration : 'Live Stream'}
                </span>
              </div>
              <div className="h-2 w-full bg-white/25 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#D4B48E] transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Full-Size Resource Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {church.resources.map((res) => {
            const selected = activeResource?.id === res.id;
            return (
              <article
                key={res.id}
                className={`rounded-3xl border p-5 flex flex-col justify-between gap-5 transition-all backdrop-blur-md shadow-xs ${
                  selected
                    ? 'bg-[#FAF7F2] border-[#A07850] shadow-md'
                    : 'bg-white/88 border-[#1A1D2E]/12'
                }`}
              >
                <div>
                  <div className="relative aspect-video rounded-2xl overflow-hidden bg-[#1D1916] mb-4">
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
                        className="w-12 h-12 rounded-full bg-white/95 text-[#1A1D2E] hover:bg-[#A07850] hover:text-white flex items-center justify-center cursor-pointer transition-colors shadow-md"
                      >
                        <Play className="w-5 h-5 fill-current ml-0.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-[#6B4C2E] font-semibold uppercase tracking-[0.11em]">
                    {res.category} · {res.scriptureRef}
                  </p>
                  <h3 className="mt-1.5 font-display text-2xl font-semibold text-[#1A1D2E]">
                    {res.title}
                  </h3>
                  <p className="mt-2 text-base md:text-sm text-[#32384F] leading-relaxed">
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

        <div className="pt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#1A1D2E]/10">
          <button
            type="button"
            onClick={onOpenResourcesSection}
            className="inline-flex items-center gap-2 min-h-[44px] md:min-h-0 py-1 text-xs font-semibold uppercase tracking-[0.13em] text-[#1A1D2E] hover:text-[#4A5CE2] cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-[#6B4C2E]" aria-hidden="true" />
            <span>View Popular Resources on Home</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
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
    </section>
  );
};
