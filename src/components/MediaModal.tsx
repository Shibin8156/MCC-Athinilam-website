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
} from 'lucide-react';
import { ChurchConfig, MediaResource } from '../types/church';
import { CHURCH_IMAGES } from '../data/defaultChurch';
import {
  MCC_COORDINATES,
  MCC_DIRECTIONS_MAPS_URL,
  resolveChurchMapsUrl,
} from '../utils/churchLogic';
import { DirectorySection } from './DirectorySection';

export type InfoModalMode =
  | { kind: 'about' }
  | { kind: 'clergy' }
  | { kind: 'livestream' }
  | { kind: 'location' }
  | { kind: 'resource'; resource: MediaResource }
  | null;

interface MediaModalProps {
  mode: InfoModalMode;
  church: ChurchConfig;
  isAdminSignedIn?: boolean;
  onClose: () => void;
  onPlanVisit: () => void;
}

export const MediaModal: React.FC<MediaModalProps> = ({
  mode,
  church,
  isAdminSignedIn = false,
  onClose,
  onPlanVisit,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(18);
  const [copiedMapLink, setCopiedMapLink] = useState(false);

  useEffect(() => {
    setIsPlaying(false);
    setProgress(18);
    setCopiedMapLink(false);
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

  const pastorPhones = [
    church.phone,
    ...(church.secondaryPhone ? [church.secondaryPhone] : []),
  ];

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
          mode.kind === 'about' ? 'max-w-5xl' : 'max-w-2xl'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 bg-white border-b border-[#EAE5DD] px-6 py-4 flex items-center justify-between gap-4">
          <h2 id="info-modal-title" className="font-serif text-2xl text-[#231F1D]">
            {mode.kind === 'about' && `About ${church.churchName}`}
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
          {mode.kind === 'about' && (
            <>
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
                    {church.churchName} · Est. {church.foundedYear} · {church.cityState}
                  </p>
                  <p className="text-base text-[#231F1D] leading-relaxed">
                    {church.welcomeBody}
                  </p>
                  <p className="text-sm text-[#4A433E] leading-relaxed">
                    Guided by our motto “{church.motto}”, our church gathers across {church.families.length} member households for Sunday worship (8:30 AM – 11:30 AM), Sunday School (11:45 AM – 12:30 PM), Tuesday Ladies Prayer, Wednesday cottage meetings, Friday fasting prayer, and 2nd Sunday youth meetings.
                  </p>
                  <div className="pt-1 flex flex-wrap items-center gap-3">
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
              </div>

              <DirectorySection
                embedded
                churchName={church.churchName}
                malayalamName={church.malayalamName}
                pastorName={church.clergy[0]?.name || 'Pr. Jose CM'}
                pastorPhones={pastorPhones}
                families={church.families}
                privacyEnabled={church.directoryPrivacyEnabled !== false}
                passcodeHash={church.directoryPasscodeHash}
                isAdminSignedIn={isAdminSignedIn}
              />
            </>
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
              <div className="relative aspect-video bg-[#161311] overflow-hidden">
                <img
                  src={CHURCH_IMAGES.heroSanctuary}
                  alt="Sanctuary livestream preview"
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

                <div className="aspect-[16/10] w-full overflow-hidden border border-[#E5DFD6] bg-[#F7F5F1]">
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

                <div className="p-3 bg-[#FAF8F4] border border-[#E5DFD6] text-xs text-[#4A433E] break-all select-all">
                  {directMapsUrl}
                </div>
              </div>
            );
          })()}

          {mode.kind === 'resource' && (
            <div className="space-y-5">
              <div className="relative aspect-video bg-[#161311] overflow-hidden">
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
