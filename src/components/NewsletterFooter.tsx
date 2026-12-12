import React, { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  HeartHandshake,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { ChurchConfig } from '../types/church';
import {
  getSubmissionCooldownRemainingSeconds,
  isValidEmail,
  resolveChurchMapsUrl,
} from '../utils/churchLogic';
import { ChurchCrest } from './ChurchCrest';
import { submitNewsletterSubscription } from '../services/churchService';
import { LiquidMetalButton } from './ui/liquid-metal-button';

interface NewsletterFooterProps {
  church: ChurchConfig;
  isAdminSignedIn?: boolean;
  onOpenGiving: () => void;
  onOpenVisit: () => void;
  onOpenLocation: () => void;
  onOpenPrayer: () => void;
  onOpenAbout: () => void;
  onOpenAdmin: () => void;
  onNavigateHomeSection?: (hash: string) => void;
}

export const NewsletterFooter: React.FC<NewsletterFooterProps> = ({
  church,
  isAdminSignedIn = false,
  onOpenGiving,
  onOpenVisit,
  onOpenLocation,
  onOpenPrayer,
  onOpenAbout,
  onOpenAdmin,
  onNavigateHomeSection,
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
    <footer className="relative z-10 bg-transparent text-[#1A1E1C] border-t border-[#1A1D2E]/10">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 pt-12 lg:pt-14 pb-7">
        {/* Top Dual Action Cards (Visit + Newsletter) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Left Dark Forest Green Visit Card */}
          <div className="rounded-2xl bg-[#10322A] text-white p-5 sm:p-6 flex flex-col justify-between shadow-[0_14px_32px_-20px_rgba(16,50,42,0.45)]">
            <div>
              <div className="w-9 h-9 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center text-[#CFE0DA]">
                <MapPin className="w-4 h-4" aria-hidden="true" />
              </div>

              <h2 className="mt-4 font-sans text-xl sm:text-[22px] font-bold tracking-tight text-white">
                {`Visit ${church.shortName || church.churchName}`}
              </h2>
              <p className="mt-1.5 text-base lg:text-[13px] text-white/80 leading-relaxed">
                {church.address}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <LiquidMetalButton
                  size="sm"
                  onClick={onOpenVisit}
                  buttonClassName="text-[#12204A] hover:text-[#09122E] [&>span]:drop-shadow-none focus-visible:ring-[#A49FF9]"
                  rimClassName="bg-gradient-to-r from-[#8CA6FA] via-[#FFFFFF] to-[#A49FF9]"
                  coreClassName="bg-gradient-to-b from-[#E7F0FF] to-[#C5DAFF]"
                >
                  <span>Plan a visit</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </LiquidMetalButton>

                <LiquidMetalButton
                  size="sm"
                  href={directMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  buttonClassName="text-[#F1FAF6] hover:text-white focus-visible:ring-[#A7C7BC]"
                  rimClassName="bg-gradient-to-r from-[#7EB0A0] via-[#DFF3EC] to-[#5E9483]"
                  coreClassName="bg-gradient-to-b from-[#1E5649] to-[#123930]"
                >
                  <span>Open in Maps</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </LiquidMetalButton>
              </div>
            </div>

            <div className="mt-5 pt-3.5 border-t border-white/12 flex flex-wrap items-center gap-4 lg:gap-5 text-sm lg:text-xs font-medium text-white/85">
              <button
                type="button"
                onClick={onOpenLocation}
                className="min-h-[44px] lg:min-h-0 inline-flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:underline"
              >
                <MapPin className="w-3.5 h-3.5 text-[#A7C7BC]" aria-hidden="true" />
                <span>Interactive map</span>
              </button>

              <button
                type="button"
                onClick={handleCopyMapsLink}
                className="min-h-[44px] lg:min-h-0 inline-flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:underline"
              >
                {copiedLocation ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
                    <span className="text-emerald-200">Link copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[#A7C7BC]" aria-hidden="true" />
                    <span>Copy map link</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right Crisp White Updates Card */}
          <div className="rounded-2xl bg-white border border-[#E5E6E0] p-5 sm:p-6 flex flex-col justify-between shadow-xs">
            <div>
              <div className="w-9 h-9 rounded-lg bg-[#EDF3F0] flex items-center justify-center text-[#10322A]">
                <Mail className="w-4 h-4" aria-hidden="true" />
              </div>

              <h2 className="mt-4 font-sans text-xl sm:text-[22px] font-bold tracking-tight text-[#1A1E1C]">
                Get church updates
              </h2>
              <p className="mt-1.5 text-base lg:text-[13px] text-[#4F5752] leading-relaxed max-w-md">
                Receive church notices, meeting updates, and news about upcoming gatherings by email.
              </p>
            </div>

            <div className="mt-5">
              {subscribedEmail ? (
                <div className="flex items-start justify-between gap-3 p-3.5 bg-[#EDF3F0] border border-[#CFE0D8] rounded-xl">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="w-4 h-4 text-[#10322A] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-xs font-semibold text-[#10322A]">
                        Subscribed to Church Updates
                      </p>
                      <p className="text-[11px] text-[#3C4B44] mt-0.5">
                        {subscribedEmail} registered. {deliveryNote}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSubscribedEmail('')}
                    className="min-h-[44px] lg:min-h-0 inline-flex items-center text-xs font-semibold text-[#10322A] hover:underline shrink-0 cursor-pointer"
                  >
                    Add another
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} noValidate className="space-y-1.5">
                  <div className="sr-only" aria-hidden="true">
                    <label htmlFor="newsletter-company">Company</label>
                    <input
                      id="newsletter-company"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                      className="w-px h-px p-0 border-0"
                    />
                  </div>

                  <label
                    htmlFor="newsletter-email"
                    className="block text-xs font-semibold text-[#1A1E1C]"
                  >
                    Email address
                  </label>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <input
                      id="newsletter-email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (error) setError('');
                      }}
                      placeholder="you@example.com"
                      aria-invalid={Boolean(error)}
                      aria-describedby={error ? 'newsletter-error' : undefined}
                      className="flex-1 min-w-0 min-h-[44px] lg:min-h-0 px-3.5 py-2.5 lg:py-2 text-base lg:text-[13px] bg-white text-[#1A1E1C] placeholder:text-[#7C847E] rounded-xl border border-[#D4D8D2] focus:outline-none focus:ring-2 focus:ring-[#10322A]/25 focus:border-[#10322A]"
                    />
                    <LiquidMetalButton
                      size="sm"
                      type="submit"
                      disabled={submitting}
                      buttonClassName="text-[#F4FBF8] hover:text-white focus-visible:ring-[#10322A]"
                      rimClassName="bg-gradient-to-r from-[#7AA899] via-[#E5F4EF] to-[#5B8F7F]"
                      coreClassName="bg-gradient-to-b from-[#174B3E] to-[#0F322A]"
                    >
                      <span>{submitting ? 'Sending...' : 'Subscribe'}</span>
                    </LiquidMetalButton>
                  </div>

                  {error && (
                    <p id="newsletter-error" className="text-xs text-[#A8432A] font-medium pt-0.5">
                      {error}
                    </p>
                  )}
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Lower 3-Column Footer Directory */}
        <div className="pt-14 pb-12 border-b border-[#E2E4DD] grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Column 1: Brand Identity & Utility Buttons */}
          <div className="md:col-span-4">
            <div className="flex items-start gap-3">
              {church.logoUrl ? (
                <img
                  src={church.logoUrl}
                  alt={`${church.shortName || church.churchName} emblem`}
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-lg border border-[#E2E4DD] bg-white p-0.5 object-contain shrink-0"
                />
              ) : (
                <ChurchCrest
                  initials={church.shortInitials}
                  foundedYear={church.foundedYear}
                  churchName={church.shortName || church.churchName}
                  size="sm"
                  className="text-[#10322A] shrink-0"
                />
              )}
              <p className="font-sans text-[15px] font-bold leading-snug text-[#1A1E1C] max-w-[240px]">
                {church.churchName}
              </p>
            </div>

            <p className="mt-3 text-sm md:text-xs font-semibold text-[#10322A]">
              {church.malayalamName}
            </p>
            <p className="mt-1 text-sm md:text-xs font-medium text-[#2E3446]">
              {church.denomination}
            </p>
            <button
              type="button"
              onClick={onOpenGiving}
              className="mt-1.5 md:mt-3 min-h-[44px] md:min-h-0 inline-flex items-center gap-1.5 text-sm md:text-xs font-medium text-[#2A2F42] hover:text-[#10322A] transition-colors cursor-pointer whitespace-nowrap"
            >
              <HeartHandshake className="w-4 h-4 md:w-3.5 md:h-3.5 text-[#2A2F42]" aria-hidden="true" />
              <span>Tithes & offerings</span>
            </button>
          </div>

          {/* Column 2: Contact Info */}
          <div className="md:col-span-4">
            <h3 className="text-[11px] font-sans font-bold uppercase tracking-[0.14em] text-[#2B3144] mb-3">
              CONTACT
            </h3>
            <p className="text-base md:text-sm text-[#262B3C] leading-relaxed mb-3 md:mb-4 max-w-xs">
              Call or email the church with questions about visiting, meetings, or prayer.
            </p>
            <div className="space-y-0.5 md:space-y-2.5 text-base md:text-sm font-medium text-[#1A211E] tabular-nums">
              <div>
                <a
                  href={`tel:${church.phone.replace(/[^\d+]/g, '')}`}
                  className="min-h-[44px] md:min-h-0 inline-flex items-center gap-2.5 hover:text-[#10322A] transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#10322A] shrink-0" aria-hidden="true" />
                  <span>{church.phone}</span>
                </a>
              </div>
              {church.secondaryPhone && (
                <div>
                  <a
                    href={`tel:${church.secondaryPhone.replace(/[^\d+]/g, '')}`}
                    className="min-h-[44px] md:min-h-0 inline-flex items-center gap-2.5 hover:text-[#10322A] transition-colors"
                  >
                    <Phone className="w-4 h-4 text-[#10322A] shrink-0" aria-hidden="true" />
                    <span>{church.secondaryPhone}</span>
                  </a>
                </div>
              )}
              <div>
                <a
                  href={`mailto:${church.email}`}
                  className="min-h-[44px] md:min-h-0 inline-flex items-center gap-2.5 hover:text-[#10322A] transition-colors break-all"
                >
                  <Mail className="w-4 h-4 text-[#10322A] shrink-0" aria-hidden="true" />
                  <span>{church.email}</span>
                </a>
              </div>
            </div>
          </div>

          {/* Column 3: Church Pages (2-Column Grid) */}
          <div className="md:col-span-4">
            <h3 className="text-[11px] font-sans font-bold uppercase tracking-[0.14em] text-[#2B3144] mb-3">
              CHURCH PAGES
            </h3>
            <nav
              aria-label="Footer church pages"
              className="grid grid-cols-2 gap-x-4 sm:gap-x-8 gap-y-0.5 md:gap-y-2.5 text-base md:text-sm font-medium text-[#1F2433]"
            >
              <button
                type="button"
                onClick={onOpenAbout}
                className="min-h-[44px] md:min-h-0 inline-flex items-center text-left hover:text-[#10322A] transition-colors cursor-pointer"
              >
                About the church
              </button>
              <a
                href="#services"
                onClick={(e) => {
                  if (onNavigateHomeSection) {
                    e.preventDefault();
                    onNavigateHomeSection('#services');
                  }
                }}
                className="min-h-[44px] md:min-h-0 inline-flex items-center hover:text-[#10322A] transition-colors"
              >
                Worship & ministries
              </a>

              <a
                href="#services"
                onClick={(e) => {
                  if (onNavigateHomeSection) {
                    e.preventDefault();
                    onNavigateHomeSection('#services');
                  }
                }}
                className="min-h-[44px] md:min-h-0 inline-flex items-center hover:text-[#10322A] transition-colors"
              >
                Events
              </a>
              <button
                type="button"
                onClick={onOpenPrayer}
                className="min-h-[44px] md:min-h-0 inline-flex items-center text-left hover:text-[#10322A] transition-colors cursor-pointer"
              >
                Request prayer
              </button>

              <a
                href="#media"
                onClick={(e) => {
                  if (onNavigateHomeSection) {
                    e.preventDefault();
                    onNavigateHomeSection('#media');
                  }
                }}
                className="min-h-[44px] md:min-h-0 inline-flex items-center hover:text-[#10322A] transition-colors"
              >
                Sermons
              </a>
              <a
                href="#gallery"
                onClick={(e) => {
                  if (onNavigateHomeSection) {
                    e.preventDefault();
                    onNavigateHomeSection('#gallery');
                  }
                }}
                className="min-h-[44px] md:min-h-0 inline-flex items-center hover:text-[#10322A] transition-colors"
              >
                Photo gallery
              </a>

              <a
                href="#media"
                onClick={(e) => {
                  if (onNavigateHomeSection) {
                    e.preventDefault();
                    onNavigateHomeSection('#media');
                  }
                }}
                className="min-h-[44px] md:min-h-0 inline-flex items-center hover:text-[#10322A] transition-colors"
              >
                Media & resources
              </a>
              <a
                href="#committee"
                onClick={(e) => {
                  if (onNavigateHomeSection) {
                    e.preventDefault();
                    onNavigateHomeSection('#committee');
                  }
                }}
                className="min-h-[44px] md:min-h-0 inline-flex items-center hover:text-[#10322A] transition-colors"
              >
                Church committee
              </a>
            </nav>
          </div>
        </div>

        {/* Bottom Copyright & Admin Portal Strip */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm sm:text-xs font-medium text-[#2A2F42]">
          <p className="text-center sm:text-left">
            © {new Date().getFullYear()} {church.churchName} · Est. {church.foundedYear}
          </p>

          <button
            type="button"
            onClick={onOpenAdmin}
            className="min-h-[44px] md:min-h-0 inline-flex items-center gap-1.5 px-3.5 py-2 md:py-1.5 rounded-full bg-white/75 hover:bg-white border border-[#1A1D2E]/12 hover:border-[#10322A]/35 text-[#2A2F42] hover:text-[#10322A] shadow-2xs transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10322A]/35"
          >
            {isAdminSignedIn ? (
              <ShieldCheck className="w-3.5 h-3.5 text-[#10322A]" aria-hidden="true" />
            ) : (
              <Lock className="w-3.5 h-3.5 text-[#2A2F42]" aria-hidden="true" />
            )}
            <span>{isAdminSignedIn ? 'Admin Portal (Signed In)' : 'Admin Portal'}</span>
          </button>
        </div>
      </div>
    </footer>
  );
};
