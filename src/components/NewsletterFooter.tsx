import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Globe,
  HeartHandshake,
  Mail,
  MapPin,
  Phone,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { ChurchConfig } from '../types/church';
import {
  getSubmissionCooldownRemainingSeconds,
  isValidEmail,
  resolveChurchMapsUrl,
  searchChurchInfo,
} from '../utils/churchLogic';
import { ChurchCrest } from './ChurchCrest';
import { submitNewsletterSubscription } from '../services/churchService';

interface NewsletterFooterProps {
  church: ChurchConfig;
  onOpenCustomize: () => void;
  onOpenGiving: () => void;
  onOpenVisit: () => void;
  onOpenLocation: () => void;
  onOpenPrayer: () => void;
  onOpenAbout: () => void;
  onNavigateHomeSection?: (hash: string) => void;
}

export const NewsletterFooter: React.FC<NewsletterFooterProps> = ({
  church,
  onOpenCustomize,
  onOpenGiving,
  onOpenVisit,
  onOpenLocation,
  onOpenPrayer,
  onOpenAbout,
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
  const [languageMode, setLanguageMode] = useState<'en' | 'ml'>('en');
  const [finderOpen, setFinderOpen] = useState(false);
  const [finderQuery, setFinderQuery] = useState('');

  const isMl = languageMode === 'ml';
  const directMapsUrl = resolveChurchMapsUrl(church.mapsQuery, church.address);
  const finderResults = searchChurchInfo(church, finderQuery);

  useEffect(() => {
    if (!finderOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFinderOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [finderOpen]);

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
      setError(isMl ? 'ദയവായി ശരിയായ ഇമെയിൽ വിലാസം നൽകുക.' : 'Please enter a valid email address.');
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
    <footer className="bg-gradient-to-b from-[#F7F5F1] via-[#F4F5F0] to-[#F4F5F0] text-[#1A1E1C]">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 pt-12 lg:pt-14 pb-7">
        {/* Top Dual Action Cards (Visit + Newsletter) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Dark Forest Green Visit Card */}
          <div className="rounded-3xl bg-[#10322A] text-white p-8 sm:p-10 flex flex-col justify-between shadow-[0_18px_40px_-24px_rgba(16,50,42,0.45)]">
            <div>
              <div className="w-11 h-11 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-[#CFE0DA]">
                <MapPin className="w-5 h-5" aria-hidden="true" />
              </div>

              <h2 className="mt-6 font-sans text-2xl sm:text-[30px] font-bold tracking-tight text-white">
                {isMl
                  ? `${church.shortName || 'MCC Athinilam'} സന്ദർശിക്കുക`
                  : `Visit ${church.shortName || church.churchName}`}
              </h2>
              <p className="mt-2 text-sm text-white/80 leading-relaxed">
                {church.address}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onOpenVisit}
                  className="btn-modern inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#A8432A] hover:bg-[#8E3620] text-white text-sm font-semibold whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <span>{isMl ? 'സന്ദർശനം പ്ലാൻ ചെയ്യുക' : 'Plan a visit'}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>

                <a
                  href={directMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-modern inline-flex items-center gap-2 px-6 py-3 rounded-full border border-white/25 hover:border-white/55 hover:bg-white/10 text-white text-sm font-semibold whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <span>{isMl ? 'മാപ്പിൽ തുറക്കുക' : 'Open in Maps'}</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="mt-8 pt-5 border-t border-white/12 flex flex-wrap items-center gap-6 text-[13px] font-medium text-white/85">
              <button
                type="button"
                onClick={onOpenLocation}
                className="inline-flex items-center gap-2 hover:text-white transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:underline"
              >
                <MapPin className="w-4 h-4 text-[#A7C7BC]" aria-hidden="true" />
                <span>{isMl ? 'ഇന്ററാക്ടീവ് മാപ്പ്' : 'Interactive map'}</span>
              </button>

              <button
                type="button"
                onClick={handleCopyMapsLink}
                className="inline-flex items-center gap-2 hover:text-white transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:underline"
              >
                {copiedLocation ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-300" aria-hidden="true" />
                    <span className="text-emerald-200">{isMl ? 'ലിങ്ക് പകർത്തി' : 'Link copied'}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-[#A7C7BC]" aria-hidden="true" />
                    <span>{isMl ? 'മാപ്പ് ലിങ്ക് പകർത്തുക' : 'Copy map link'}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right Crisp White Updates Card */}
          <div className="rounded-3xl bg-white border border-[#E5E6E0] p-8 sm:p-10 flex flex-col justify-between shadow-xs">
            <div>
              <div className="w-11 h-11 rounded-xl bg-[#EDF3F0] flex items-center justify-center text-[#10322A]">
                <Mail className="w-5 h-5" aria-hidden="true" />
              </div>

              <h2 className="mt-6 font-sans text-2xl sm:text-[30px] font-bold tracking-tight text-[#1A1E1C]">
                {isMl ? 'സഭാ അറിയിപ്പുകൾ ലഭിക്കാൻ' : 'Get church updates'}
              </h2>
              <p className="mt-2 text-sm text-[#4F5752] leading-relaxed max-w-md">
                {isMl
                  ? 'സഭാ അറിയിപ്പുകൾ, യോഗ സമയങ്ങൾ, വരാനിരിക്കുന്ന സമ്മേളന വിവരങ്ങൾ എന്നിവ ഇമെയിലിലൂടെ ലഭിക്കും.'
                  : 'Receive church notices, meeting updates, and news about upcoming gatherings by email.'}
              </p>
            </div>

            <div className="mt-7">
              {subscribedEmail ? (
                <div className="flex items-start justify-between gap-3 p-4 bg-[#EDF3F0] border border-[#CFE0D8] rounded-2xl">
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      className="w-5 h-5 text-[#10322A] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-sm font-semibold text-[#10322A]">
                        {isMl ? 'സബ്സ്ക്രിപ്ഷൻ പൂർത്തിയായി' : 'Subscribed to Church Updates'}
                      </p>
                      <p className="text-xs text-[#3C4B44] mt-1">
                        {subscribedEmail} registered. {deliveryNote}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSubscribedEmail('')}
                    className="text-xs font-semibold text-[#10322A] hover:underline shrink-0 cursor-pointer"
                  >
                    Add another
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} noValidate className="space-y-2">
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

                  <label
                    htmlFor="newsletter-email"
                    className="block text-xs font-semibold text-[#1A1E1C]"
                  >
                    {isMl ? 'ഇമെയിൽ വിലാസം' : 'Email address'}
                  </label>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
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
                      className="flex-1 min-w-0 px-4 py-3 text-sm bg-white text-[#1A1E1C] placeholder:text-[#7C847E] rounded-xl border border-[#D4D8D2] focus:outline-none focus:ring-2 focus:ring-[#10322A]/25 focus:border-[#10322A]"
                    />
                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn-modern px-6 py-3 text-sm font-semibold text-white bg-[#A8432A] hover:bg-[#8E3620] disabled:opacity-60 rounded-xl whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10322A]"
                    >
                      {submitting
                        ? isMl
                          ? 'അയയ്ക്കുന്നു...'
                          : 'Sending...'
                        : isMl
                        ? 'സബ്സ്ക്രൈബ്'
                        : 'Subscribe'}
                    </button>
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

            <p className="mt-3 text-xs font-medium text-[#2A5349]">
              {church.malayalamName}
            </p>
            <p className="mt-1 text-xs text-[#6B726D]">
              {church.denomination}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setFinderOpen(true)}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#D4D6CF] bg-white/80 hover:bg-white hover:border-[#10322A]/45 text-xs font-medium text-[#242926] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10322A]"
              >
                <Search className="w-3.5 h-3.5 text-[#49524D]" aria-hidden="true" />
                <span>{isMl ? 'വിവരങ്ങൾ തിരയുക' : 'Find information'}</span>
              </button>

              <button
                type="button"
                onClick={() => setLanguageMode((prev) => (prev === 'en' ? 'ml' : 'en'))}
                aria-pressed={isMl}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#D4D6CF] bg-white/80 hover:bg-white hover:border-[#10322A]/45 text-xs font-medium text-[#242926] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10322A]"
              >
                <Globe className="w-3.5 h-3.5 text-[#49524D]" aria-hidden="true" />
                <span>{isMl ? 'English' : 'മലയാളം'}</span>
              </button>
            </div>
          </div>

          {/* Column 2: Contact Info */}
          <div className="md:col-span-4">
            <h3 className="text-[11px] font-sans font-bold uppercase tracking-[0.14em] text-[#5B625D] mb-3">
              {isMl ? 'ബന്ധപ്പെടുക' : 'CONTACT'}
            </h3>
            <p className="text-sm text-[#4F5752] leading-relaxed mb-4 max-w-xs">
              {isMl
                ? 'സന്ദർശനം, ആരാധനാ യോഗങ്ങൾ, പ്രാർത്ഥനാ ആവശ്യങ്ങൾ എന്നിവയ്ക്കായി വിളിക്കുകയോ ഇമെയിൽ ചെയ്യുകയോ ചെയ്യാം.'
                : 'Call or email the church with questions about visiting, meetings, or prayer.'}
            </p>
            <div className="space-y-2.5 text-sm font-medium text-[#1A211E] tabular-nums">
              <div>
                <a
                  href={`tel:${church.phone.replace(/[^\d+]/g, '')}`}
                  className="inline-flex items-center gap-2.5 hover:text-[#10322A] transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#2A5349] shrink-0" aria-hidden="true" />
                  <span>{church.phone}</span>
                </a>
              </div>
              {church.secondaryPhone && (
                <div>
                  <a
                    href={`tel:${church.secondaryPhone.replace(/[^\d+]/g, '')}`}
                    className="inline-flex items-center gap-2.5 hover:text-[#10322A] transition-colors"
                  >
                    <Phone className="w-4 h-4 text-[#2A5349] shrink-0" aria-hidden="true" />
                    <span>{church.secondaryPhone}</span>
                  </a>
                </div>
              )}
              <div>
                <a
                  href={`mailto:${church.email}`}
                  className="inline-flex items-center gap-2.5 hover:text-[#10322A] transition-colors break-all"
                >
                  <Mail className="w-4 h-4 text-[#2A5349] shrink-0" aria-hidden="true" />
                  <span>{church.email}</span>
                </a>
              </div>
            </div>
          </div>

          {/* Column 3: Church Pages (2-Column Grid) */}
          <div className="md:col-span-4">
            <h3 className="text-[11px] font-sans font-bold uppercase tracking-[0.14em] text-[#5B625D] mb-3">
              {isMl ? 'സഭാ പേജുകൾ' : 'CHURCH PAGES'}
            </h3>
            <nav
              aria-label="Footer church pages"
              className="grid grid-cols-2 gap-x-8 gap-y-2.5 text-sm text-[#3F4742]"
            >
              <button
                type="button"
                onClick={onOpenAbout}
                className="text-left hover:text-[#10322A] transition-colors cursor-pointer"
              >
                {isMl ? 'സഭയെക്കുറിച്ച്' : 'About the church'}
              </button>
              <a
                href="#services"
                onClick={(e) => {
                  if (onNavigateHomeSection) {
                    e.preventDefault();
                    onNavigateHomeSection('#services');
                  }
                }}
                className="hover:text-[#10322A] transition-colors"
              >
                {isMl ? 'ആരാധനയും ശുശ്രൂഷകളും' : 'Worship & ministries'}
              </a>

              <a
                href="#services"
                onClick={(e) => {
                  if (onNavigateHomeSection) {
                    e.preventDefault();
                    onNavigateHomeSection('#services');
                  }
                }}
                className="hover:text-[#10322A] transition-colors"
              >
                {isMl ? 'പ്രത്യേക യോഗങ്ങൾ' : 'Events'}
              </a>
              <button
                type="button"
                onClick={onOpenPrayer}
                className="text-left hover:text-[#10322A] transition-colors cursor-pointer"
              >
                {isMl ? 'പ്രാർത്ഥനാ സഹായം' : 'Request prayer'}
              </button>

              <a
                href="#media"
                onClick={(e) => {
                  if (onNavigateHomeSection) {
                    e.preventDefault();
                    onNavigateHomeSection('#media');
                  }
                }}
                className="hover:text-[#10322A] transition-colors"
              >
                {isMl ? 'സന്ദേശങ്ങൾ' : 'Sermons'}
              </a>
              <a
                href="#gallery"
                onClick={(e) => {
                  if (onNavigateHomeSection) {
                    e.preventDefault();
                    onNavigateHomeSection('#gallery');
                  }
                }}
                className="hover:text-[#10322A] transition-colors"
              >
                {isMl ? 'ഫോട്ടോ ഗാലറി' : 'Photo gallery'}
              </a>

              <a
                href="#media"
                onClick={(e) => {
                  if (onNavigateHomeSection) {
                    e.preventDefault();
                    onNavigateHomeSection('#media');
                  }
                }}
                className="hover:text-[#10322A] transition-colors"
              >
                {isMl ? 'പഠന വിഭവങ്ങൾ' : 'Media & resources'}
              </a>
              <a
                href="#committee"
                onClick={(e) => {
                  if (onNavigateHomeSection) {
                    e.preventDefault();
                    onNavigateHomeSection('#committee');
                  }
                }}
                className="hover:text-[#10322A] transition-colors"
              >
                {isMl ? 'സഭാ കമ്മിറ്റി' : 'Church committee'}
              </a>
            </nav>
          </div>
        </div>

        {/* Bottom Copyright & Utility Strip */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#656C67]">
          <p>
            © {new Date().getFullYear()} {church.churchName} · Est. {church.foundedYear}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-6">
            <button
              type="button"
              onClick={onOpenGiving}
              className="inline-flex items-center gap-1.5 hover:text-[#10322A] transition-colors cursor-pointer whitespace-nowrap"
            >
              <HeartHandshake className="w-3.5 h-3.5 text-[#5B625D]" aria-hidden="true" />
              <span>{isMl ? 'ദശാംശവും സ്തോത്രകാഴ്ചയും' : 'Tithes & offerings'}</span>
            </button>
            <button
              type="button"
              onClick={onOpenCustomize}
              className="inline-flex items-center gap-1.5 hover:text-[#10322A] transition-colors cursor-pointer whitespace-nowrap"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#5B625D]" aria-hidden="true" />
              <span>{isMl ? 'സഭാ അഡ്മിൻ' : 'Church admin'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Quick Information Finder Modal */}
      {finderOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="church-finder-title"
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setFinderOpen(false)}
        >
          <div
            className="w-full max-w-lg bg-white border border-[#E5E6E0] rounded-3xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-[#EAECE6] flex items-center justify-between gap-3">
              <div>
                <h3 id="church-finder-title" className="font-sans text-lg font-bold text-[#1A1E1C]">
                  {isMl ? 'സഭാ വിവരങ്ങൾ തിരയുക' : 'Find Church Information'}
                </h3>
                <p className="text-xs text-[#6B726D]">
                  Search meeting times, cottage prayer notices, sermons, or pages
                </p>
              </div>
              <button
                type="button"
                onClick={() => setFinderOpen(false)}
                aria-label="Close information search"
                className="w-9 h-9 rounded-full hover:bg-[#F4F5F0] text-[#4F5752] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="relative">
                <Search
                  className="w-4 h-4 text-[#6B726D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  autoFocus
                  value={finderQuery}
                  onChange={(e) => setFinderQuery(e.target.value)}
                  placeholder="Type Sunday, Fasting, Cottage, Gallery, Committee..."
                  aria-label="Search church information"
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#F9FAF7] border border-[#D4D8D2] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#10322A]/25 focus:border-[#10322A]"
                />
              </div>

              {finderResults.length === 0 ? (
                <p className="py-6 text-center text-sm text-[#6B726D]">
                  No matching items found. Try “Sunday”, “Cottage”, “Prayer”, or “Committee”.
                </p>
              ) : (
                <div className="max-h-72 overflow-y-auto divide-y divide-[#F0F1EC]">
                  {finderResults.map((item) => (
                    <a
                      key={item.id}
                      href={item.href}
                      onClick={(e) => {
                        setFinderOpen(false);
                        if (onNavigateHomeSection) {
                          e.preventDefault();
                          onNavigateHomeSection(item.href);
                        }
                      }}
                      className="flex items-center justify-between gap-3 py-3 px-2 rounded-xl hover:bg-[#F4F5F0] transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#1A1E1C] truncate">
                          {item.title}
                        </p>
                        <p className="text-xs text-[#5B625D] truncate">
                          {item.category} · {item.subtitle}
                        </p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#A8432A] shrink-0" aria-hidden="true" />
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </footer>
  );
};
