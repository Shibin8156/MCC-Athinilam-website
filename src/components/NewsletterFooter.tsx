import React, { useState } from 'react';
import {
  CheckCircle2,
  SlidersHorizontal,
  HeartHandshake,
  MapPin,
  ExternalLink,
  Copy,
  Check,
} from 'lucide-react';
import { ChurchConfig } from '../types/church';
import { CHURCH_IMAGES } from '../data/defaultChurch';
import {
  getSubmissionCooldownRemainingSeconds,
  isValidEmail,
  resolveChurchMapsUrl,
} from '../utils/churchLogic';
import { ChurchCrest } from './ChurchCrest';
import { submitNewsletterSubscription } from '../services/churchService';

interface NewsletterFooterProps {
  church: ChurchConfig;
  onOpenCustomize: () => void;
  onOpenGiving: () => void;
  onOpenVisit: () => void;
  onOpenLocation: () => void;
}

export const NewsletterFooter: React.FC<NewsletterFooterProps> = ({
  church,
  onOpenCustomize,
  onOpenGiving,
  onOpenVisit,
  onOpenLocation,
}) => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [subscribedEmail, setSubscribedEmail] = useState('');
  const [deliveryNote, setDeliveryNote] = useState('');
  const [copiedLocation, setCopiedLocation] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const [lastSubmittedMs, setLastSubmittedMs] = useState<number>(0);

  const directMapsUrl = resolveChurchMapsUrl(church.mapsQuery, church.address);

  const handleCopyMapsLink = async () => {
    try {
      await navigator.clipboard.writeText(directMapsUrl);
      setCopiedLocation(true);
      window.setTimeout(() => setCopiedLocation(false), 2500);
    } catch {
      // Ignore clipboard denial
    }
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (honeypot.trim()) {
      setSubscribedEmail(email.trim() || 'subscriber');
      return;
    }
    const cooldown = getSubmissionCooldownRemainingSeconds(lastSubmittedMs);
    if (cooldown > 0) {
      setError(`Please wait ${cooldown} second${cooldown === 1 ? '' : 's'} before subscribing again.`);
      return;
    }
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setSubmitting(true);
    const cleanEmail = email.trim();
    try {
      const result = await submitNewsletterSubscription(church.email, cleanEmail);
      setLastSubmittedMs(Date.now());
      setSubscribedEmail(cleanEmail);
      setDeliveryNote(
        result.emailed
          ? `Saved to church records and forwarded to ${church.email}.`
          : `Saved to church records for ${church.email} leadership.`
      );
      setEmail('');
    } catch {
      setError(`Unable to subscribe right now. Please try again or email ${church.email}.`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer>
      {/* Full-Bleed MCC Athinilam Exterior Newsletter Section */}
      <section className="relative py-20 lg:py-24 bg-[#1B1816] text-white overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={CHURCH_IMAGES.churchFacadeFront}
            alt={`${church.churchName} front sanctuary facade`}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center opacity-50"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#161311]/90 via-[#161311]/72 to-[#161311]/62"
            aria-hidden="true"
          />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6">
            <h2 className="font-serif text-3xl sm:text-4xl font-normal text-white">
              Stay Connected
            </h2>
            <p className="mt-3 text-[15px] text-white/85 leading-relaxed max-w-lg">
              Subscribe to weekly church announcements, cottage meeting locations, and prayer updates from {church.churchName}.
            </p>
          </div>

          <div className="lg:col-span-6">
            {subscribedEmail ? (
              <div className="flex items-start gap-3 p-5 bg-white/10 backdrop-blur-sm border border-[#A07850]/60 rounded-lg">
                <CheckCircle2
                  className="w-5 h-5 text-[#D4B48E] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-semibold text-white">
                    Subscribed to Church Updates
                  </p>
                  <p className="text-xs text-white/80 mt-1">
                    {subscribedEmail} registered. {deliveryNote}
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} noValidate className="space-y-2.5">
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="newsletter-company">Company</label>
                  <input
                    id="newsletter-company"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>
                <label htmlFor="newsletter-email" className="sr-only">
                  Email Address
                </label>
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    id="newsletter-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="Email Address *"
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? 'newsletter-error' : undefined}
                    className="flex-1 px-4 py-3 text-sm bg-white/95 text-[#231F1D] placeholder:text-[#6D635B] rounded-full border border-transparent focus:outline-none focus:ring-2 focus:ring-[#A07850]"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-7 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-white bg-[#A07850] hover:bg-[#85613E] disabled:opacity-60 rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    {submitting ? 'Sending...' : 'Subscribe'}
                  </button>
                </div>
                {error && (
                  <p id="newsletter-error" className="text-xs text-[#F5C29B] pl-3">
                    {error}
                  </p>
                )}
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Deep Charcoal Church Directory Footer */}
      <div className="bg-[#2B2F33] text-white/85 py-16">
        <div className="max-w-6xl mx-auto px-6 lg:px-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
            {/* Crest & Identity */}
            <div className="md:col-span-4 space-y-4">
              <div className="flex items-center gap-3 text-white">
                <ChurchCrest
                  initials={church.shortInitials}
                  foundedYear={church.foundedYear}
                  logoUrl={church.logoUrl}
                  churchName={church.shortName || church.churchName}
                  size="lg"
                  className="text-[#D4B48E]"
                />
              </div>
              <div>
                <p className="font-serif text-2xl text-white">{church.churchName}</p>
                <p className="text-xs text-[#D4B48E] mt-1">{church.malayalamName}</p>
              </div>
              <p className="text-xs text-white/65 leading-relaxed max-w-xs">
                {church.denomination}. Gathering weekly in worship, Scripture, and prayer across {church.families.length} church families.
              </p>
            </div>

            {/* Contact Info Columns */}
            <div className="md:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
              <div>
                <h3 className="text-xs font-sans font-semibold uppercase tracking-[0.15em] text-[#D4B48E] mb-2">
                  Pastor (Pr. Jose CM)
                </h3>
                <div className="space-y-1 tabular-nums">
                  <div>
                    <a
                      href={`tel:${church.phone.replace(/[^\d+]/g, '')}`}
                      className="text-white/90 hover:text-white"
                    >
                      {church.phone}
                    </a>
                  </div>
                  {church.secondaryPhone && (
                    <div>
                      <a
                        href={`tel:${church.secondaryPhone.replace(/[^\d+]/g, '')}`}
                        className="text-white/90 hover:text-white"
                      >
                        {church.secondaryPhone}
                      </a>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-sans font-semibold uppercase tracking-[0.15em] text-[#D4B48E] mb-2">
                  Email
                </h3>
                <a
                  href={`mailto:${church.email}`}
                  className="text-white/90 hover:text-white break-all"
                >
                  {church.email}
                </a>
              </div>

              <div className="sm:col-span-2 space-y-2.5">
                <h3 className="text-xs font-sans font-semibold uppercase tracking-[0.15em] text-[#D4B48E] mb-2">
                  Location
                </h3>
                <a
                  href={directMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-wrap items-center gap-2 text-white/90 hover:text-white underline underline-offset-4 decoration-white/30"
                >
                  <MapPin className="w-4 h-4 text-[#D4B48E] shrink-0" aria-hidden="true" />
                  <span>{church.address}</span>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#D4B48E] no-underline">
                    <span>(Open in Google Maps)</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </span>
                </a>
                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={onOpenLocation}
                    className="inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-medium text-white/90 bg-white/10 hover:bg-white/15 border border-white/15 rounded-full transition-colors cursor-pointer"
                  >
                    <MapPin className="w-3 h-3 text-[#D4B48E]" aria-hidden="true" />
                    <span>View Interactive Map</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyMapsLink}
                    className="inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-medium text-white/80 hover:text-white bg-white/5 hover:bg-white/10 border border-white/15 rounded-full transition-colors cursor-pointer"
                  >
                    {copiedLocation ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" aria-hidden="true" />
                        <span>Link Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3 text-[#D4B48E]" aria-hidden="true" />
                        <span>Copy Maps Link</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Church Actions */}
            <div className="md:col-span-3 flex flex-col items-start gap-3">
              <button
                type="button"
                onClick={onOpenVisit}
                className="w-full sm:w-auto px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white border border-white/30 hover:border-[#D4B48E] hover:text-[#D4B48E] rounded-full transition-colors whitespace-nowrap cursor-pointer"
              >
                Plan a Visit
              </button>

              <button
                type="button"
                onClick={onOpenGiving}
                className="inline-flex items-center gap-2 h-[40px] w-[141.6px] text-[13px] leading-[17px] font-medium text-white/85 hover:text-[#D4B48E] transition-colors whitespace-nowrap cursor-pointer"
              >
                <HeartHandshake className="w-[21px] h-[24px] text-[#D4B48E] shrink-0" aria-hidden="true" />
                <span>Tithes & Offerings</span>
              </button>

              <button
                type="button"
                onClick={onOpenCustomize}
                aria-label="Edit Church Info"
                title="Edit Church Info"
                className="inline-flex items-center justify-center w-10 h-10 text-[#D4B48E] border border-[#A07850]/60 hover:bg-[#A07850] hover:text-white rounded-full transition-colors cursor-pointer"
              >
                <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/55">
            <p>
              © {new Date().getFullYear()} {church.churchName} ({church.shortName}). Established {church.foundedYear}.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-6">
              <a href="#about" className="hover:text-white transition-colors">
                About
              </a>
              <a href="#services" className="hover:text-white transition-colors">
                Worship
              </a>
              <a href="#committee" className="hover:text-white transition-colors">
                Committee
              </a>
              <a href="#directory" className="hover:text-white transition-colors">
                Directory
              </a>
              <a href="#events" className="hover:text-white transition-colors">
                Events
              </a>
              <a href="#media" className="hover:text-white transition-colors">
                Media
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
