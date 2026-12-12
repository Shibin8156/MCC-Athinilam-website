import React, { useState, useEffect } from 'react';
import {
  X,
  CheckCircle2,
  HeartHandshake,
  MapPin,
  ExternalLink,
  Copy,
  Check,
  Landmark,
  ShieldCheck,
  Phone,
  Mail,
} from 'lucide-react';
import {
  ChurchConfig,
  PrayerRequestData,
  VisitFormData,
} from '../types/church';
import {
  getNextUpcomingSundayIso,
  getSubmissionCooldownRemainingSeconds,
  resolveChurchMapsUrl,
  validatePrayerRequest,
  validateVisitForm,
} from '../utils/churchLogic';
import {
  FormDeliveryResult,
  submitPrayerRequest,
  submitVisitPlan,
} from '../services/churchService';
import { LiquidMetalButton } from './ui/liquid-metal-button';

export type VisitModalTab = 'visit' | 'prayer' | 'giving';

interface VisitModalProps {
  isOpen: boolean;
  initialTab: VisitModalTab;
  preselectedServiceId?: string;
  initialNote?: string;
  church: ChurchConfig;
  onClose: () => void;
}

export const VisitModal: React.FC<VisitModalProps> = ({
  isOpen,
  initialTab,
  preselectedServiceId,
  initialNote,
  church,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<VisitModalTab>(initialTab);

  // Visit Form State
  const [visitForm, setVisitForm] = useState<VisitFormData>({
    name: '',
    email: '',
    phone: '',
    serviceId: preselectedServiceId || church.services[0]?.id || '',
    visitDate: getNextUpcomingSundayIso(),
    guests: '1',
    childcareNeeded: false,
    notes: initialNote || '',
  });
  const [visitErrors, setVisitErrors] = useState<Record<string, string>>({});
  const [visitConfirmed, setVisitConfirmed] = useState<VisitFormData | null>(null);
  const [visitDelivery, setVisitDelivery] = useState<FormDeliveryResult | null>(null);
  const [visitSubmitting, setVisitSubmitting] = useState(false);
  const [visitSubmitError, setVisitSubmitError] = useState('');

  // Prayer Request State
  const [prayerForm, setPrayerForm] = useState<PrayerRequestData>({
    name: '',
    email: '',
    isConfidential: true,
    requestText: '',
  });
  const [prayerErrors, setPrayerErrors] = useState<Record<string, string>>({});
  const [prayerConfirmed, setPrayerConfirmed] = useState<boolean>(false);
  const [prayerDelivery, setPrayerDelivery] = useState<FormDeliveryResult | null>(null);
  const [prayerSubmitting, setPrayerSubmitting] = useState(false);
  const [prayerSubmitError, setPrayerSubmitError] = useState('');

  // Giving copy feedback state
  const [copiedField, setCopiedField] = useState<'account' | 'ifsc' | 'upi' | null>(null);
  const [copiedMapLink, setCopiedMapLink] = useState<boolean>(false);

  // Anti-spam cooldown & honeypot state
  const [visitHp, setVisitHp] = useState('');
  const [prayerHp, setPrayerHp] = useState('');
  const [lastVisitSubmitMs, setLastVisitSubmitMs] = useState<number>(0);
  const [lastPrayerSubmitMs, setLastPrayerSubmitMs] = useState<number>(0);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setVisitConfirmed(null);
      setVisitDelivery(null);
      setVisitSubmitError('');
      setPrayerConfirmed(false);
      setPrayerDelivery(null);
      setPrayerSubmitError('');
      setCopiedField(null);
      setCopiedMapLink(false);
      setVisitErrors({});
      setPrayerErrors({});
      setVisitForm((prev) => ({
        ...prev,
        serviceId: preselectedServiceId || prev.serviceId || church.services[0]?.id || '',
        notes: initialNote !== undefined ? initialNote : prev.notes,
      }));
    }
  }, [isOpen, initialTab, preselectedServiceId, initialNote, church.services]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const selectedService = church.services.find((s) => s.id === visitForm.serviceId);
  const directMapsUrl = resolveChurchMapsUrl(church.mapsQuery, church.address);

  const handleCopyMapLink = async () => {
    try {
      await navigator.clipboard.writeText(directMapsUrl);
      setCopiedMapLink(true);
      window.setTimeout(() => setCopiedMapLink(false), 2500);
    } catch {
      // Ignore clipboard denial
    }
  };

  const handleCopyGivingField = async (
    field: 'account' | 'ifsc' | 'upi',
    value: string
  ) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 2500);
    } catch {
      // Ignore clipboard denial
    }
  };

  const treasurerMember = church.committeeMembers.find((m) =>
    m.role.toLowerCase().includes('treasurer')
  );
  const sundayWorshipTime = church.services[0]?.time || '8:30 AM – 11:30 AM';
  const hasBankTransfer = Boolean(
    church.givingBankName?.trim() ||
      church.givingAccountNumber?.trim() ||
      church.givingIfsc?.trim()
  );
  const hasUpi = Boolean(church.givingUpiId?.trim());

  const handleVisitSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (visitHp.trim()) {
      setVisitConfirmed(visitForm);
      return;
    }
    const cooldown = getSubmissionCooldownRemainingSeconds(lastVisitSubmitMs);
    if (cooldown > 0) {
      setVisitSubmitError(
        `Please wait ${cooldown} second${cooldown === 1 ? '' : 's'} before sending another visit request.`
      );
      return;
    }
    const res = validateVisitForm(visitForm);
    if (!res.valid) {
      setVisitErrors(res.errors);
      return;
    }
    setVisitErrors({});
    setVisitSubmitError('');
    setVisitSubmitting(true);
    try {
      const delivery = await submitVisitPlan(
        church.email,
        visitForm,
        selectedService ? `${selectedService.title} (${selectedService.time})` : ''
      );
      setLastVisitSubmitMs(Date.now());
      setVisitDelivery(delivery);
      setVisitConfirmed(visitForm);
    } catch {
      setVisitSubmitError(
        `Could not send your visit notice right now. Please try again or reach ${church.email}.`
      );
    } finally {
      setVisitSubmitting(false);
    }
  };

  const handlePrayerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (prayerHp.trim()) {
      setPrayerConfirmed(true);
      return;
    }
    const cooldown = getSubmissionCooldownRemainingSeconds(lastPrayerSubmitMs);
    if (cooldown > 0) {
      setPrayerSubmitError(
        `Please wait ${cooldown} second${cooldown === 1 ? '' : 's'} before sending another prayer request.`
      );
      return;
    }
    const res = validatePrayerRequest(prayerForm);
    if (!res.valid) {
      setPrayerErrors(res.errors);
      return;
    }
    setPrayerErrors({});
    setPrayerSubmitError('');
    setPrayerSubmitting(true);
    try {
      const delivery = await submitPrayerRequest(church.email, prayerForm);
      setLastPrayerSubmitMs(Date.now());
      setPrayerDelivery(delivery);
      setPrayerConfirmed(true);
    } catch {
      setPrayerSubmitError(
        `Could not submit your prayer request right now. Please try again or email ${church.email}.`
      );
    } finally {
      setPrayerSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="visit-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-xl bg-white border border-[#E5DFD6] rounded-t-3xl sm:rounded-3xl shadow-xl max-h-[92dvh] sm:max-h-[90vh] overflow-y-auto pb-[max(0.75rem,env(safe-area-inset-bottom))]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 bg-white border-b border-[#EAE5DD] px-5 sm:px-6 py-3.5 sm:py-4 flex items-center justify-between gap-3">
          <h2 id="visit-modal-title" className="font-serif text-xl sm:text-2xl text-[#231F1D] truncate">
            {church.churchName}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="w-11 h-11 min-w-[44px] min-h-[44px] shrink-0 inline-flex items-center justify-center text-[#6D635B] hover:text-[#231F1D] hover:bg-[#F7F5F1] rounded-full cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="px-5 sm:px-6 pt-4">
          <div
            role="tablist"
            aria-label="Church forms"
            className="grid grid-cols-3 gap-1 p-1 bg-[#F7F5F1] border border-[#E5DFD6] rounded-xl"
          >
            {(
              [
                { id: 'visit', label: 'Plan a Visit' },
                { id: 'prayer', label: 'Prayer Request' },
                { id: 'giving', label: 'Tithes & Offerings' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[44px] sm:min-h-0 px-1.5 sm:px-2 py-2 text-[11px] sm:text-xs font-semibold leading-tight rounded-lg transition-colors text-center cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-white text-[#231F1D] shadow-xs'
                    : 'text-[#6D635B] hover:text-[#231F1D]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-5 sm:p-6">
          {activeTab === 'visit' && (
            <>
              {visitConfirmed ? (
                <div className="py-6 text-center space-y-4">
                  <CheckCircle2 className="w-10 h-10 text-[#85613E] mx-auto" />
                  <h3 className="font-serif text-3xl text-[#231F1D]">
                    We look forward to welcoming you
                  </h3>
                  <p className="text-sm text-[#4A433E] max-w-md mx-auto leading-relaxed">
                    Thank you, <strong>{visitConfirmed.name}</strong>. Our hospitality team will greet you at{' '}
                    <strong>{selectedService ? `${selectedService.time} (${selectedService.title})` : 'Sunday worship'}</strong>{' '}
                    on <span className="tabular-nums">{visitConfirmed.visitDate}</span> at {church.address}.
                  </p>
                  <p className="text-xs text-[#6D635B] max-w-md mx-auto">
                    {visitDelivery?.emailed
                      ? `Notice saved to church records and forwarded to ${church.email}.`
                      : `Saved to church records for Pr. Jose CM (${church.email}).`}
                  </p>
                  {directMapsUrl && (
                    <div className="flex flex-wrap items-center justify-center gap-3">
                      <a
                        href={directMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#85613E] hover:text-[#231F1D] underline underline-offset-4"
                      >
                        <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Get Directions on Google Maps</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                      <button
                        type="button"
                        onClick={handleCopyMapLink}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#6D635B] hover:text-[#231F1D] cursor-pointer"
                      >
                        {copiedMapLink ? <Check className="w-3 h-3 text-emerald-700" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedMapLink ? 'Copied' : 'Copy Link'}</span>
                      </button>
                    </div>
                  )}
                  <div className="mt-4 flex justify-center">
                    <LiquidMetalButton
                      onClick={onClose}
                      label="Done"
                    />
                  </div>
                </div>
              ) : (
                <form onSubmit={handleVisitSubmit} noValidate className="space-y-4">
                  <div className="sr-only" aria-hidden="true">
                    <label htmlFor="visit-company-site">Website</label>
                    <input
                      id="visit-company-site"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={visitHp}
                      onChange={(e) => setVisitHp(e.target.value)}
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#EAE5DD]">
                    <p className="text-base md:text-sm text-[#4A433E]">
                      Let us know when you plan to join us so a member of our church can greet you and answer any questions.
                    </p>
                    {directMapsUrl && (
                      <div className="flex flex-wrap items-center gap-3">
                        <a
                          href={directMapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[44px] md:min-h-0 inline-flex items-center gap-1.5 text-xs font-semibold text-[#85613E] hover:text-[#231F1D] underline underline-offset-4"
                        >
                          <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>View Church Location on Google Maps</span>
                          <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                        </a>
                        <button
                          type="button"
                          onClick={handleCopyMapLink}
                          className="min-h-[44px] md:min-h-0 inline-flex items-center gap-1 text-xs font-medium text-[#6D635B] hover:text-[#231F1D] cursor-pointer"
                        >
                          {copiedMapLink ? <Check className="w-3 h-3 text-emerald-700" /> : <Copy className="w-3 h-3" />}
                          <span>{copiedMapLink ? 'Copied' : 'Copy Link'}</span>
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="visit-name" className="block text-xs font-semibold text-[#231F1D] mb-1">
                        Full Name *
                      </label>
                      <input
                        id="visit-name"
                        type="text"
                        value={visitForm.name}
                        onChange={(e) => setVisitForm({ ...visitForm, name: e.target.value })}
                        className="w-full min-h-[44px] px-3.5 py-2.5 text-base md:text-sm border border-[#D4C9BA] rounded-lg focus:border-[#A07850] focus:outline-none"
                        placeholder="Clara Dawson"
                      />
                      {visitErrors.name && (
                        <p className="mt-1 text-xs text-red-700">{visitErrors.name}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="visit-email" className="block text-xs font-semibold text-[#231F1D] mb-1">
                        Email Address *
                      </label>
                      <input
                        id="visit-email"
                        type="email"
                        value={visitForm.email}
                        onChange={(e) => setVisitForm({ ...visitForm, email: e.target.value })}
                        className="w-full min-h-[44px] px-3.5 py-2.5 text-base md:text-sm border border-[#D4C9BA] rounded-lg focus:border-[#A07850] focus:outline-none"
                        placeholder="clara@example.com"
                      />
                      {visitErrors.email && (
                        <p className="mt-1 text-xs text-red-700">{visitErrors.email}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="visit-service" className="block text-xs font-semibold text-[#231F1D] mb-1">
                        Service Time *
                      </label>
                      <select
                        id="visit-service"
                        value={visitForm.serviceId}
                        onChange={(e) => setVisitForm({ ...visitForm, serviceId: e.target.value })}
                        className="w-full min-h-[44px] px-3.5 py-2.5 text-base md:text-sm border border-[#D4C9BA] rounded-lg bg-white focus:border-[#A07850] focus:outline-none"
                      >
                        {church.services.map((svc) => (
                          <option key={svc.id} value={svc.id}>
                            {svc.time} — {svc.title}
                          </option>
                        ))}
                      </select>
                      {visitErrors.serviceId && (
                        <p className="mt-1 text-xs text-red-700">{visitErrors.serviceId}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="visit-date" className="block text-xs font-semibold text-[#231F1D] mb-1">
                        Sunday Date *
                      </label>
                      <input
                        id="visit-date"
                        type="date"
                        value={visitForm.visitDate}
                        onChange={(e) => setVisitForm({ ...visitForm, visitDate: e.target.value })}
                        className="w-full min-h-[44px] px-3.5 py-2.5 text-base md:text-sm border border-[#D4C9BA] rounded-lg focus:border-[#A07850] focus:outline-none tabular-nums"
                      />
                      {visitErrors.visitDate && (
                        <p className="mt-1 text-xs text-red-700">{visitErrors.visitDate}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 min-h-[44px]">
                    <input
                      id="visit-childcare"
                      type="checkbox"
                      checked={visitForm.childcareNeeded}
                      onChange={(e) =>
                        setVisitForm({ ...visitForm, childcareNeeded: e.target.checked })
                      }
                      className="w-5 h-5 accent-[#A07850] shrink-0"
                    />
                    <label htmlFor="visit-childcare" className="text-base md:text-sm text-[#4A433E] cursor-pointer">
                      I would like Sunday School information for children
                    </label>
                  </div>

                  <div>
                    <label htmlFor="visit-phone" className="block text-xs font-semibold text-[#231F1D] mb-1">
                      Phone Number (Optional)
                    </label>
                    <input
                      id="visit-phone"
                      type="tel"
                      value={visitForm.phone}
                      onChange={(e) => setVisitForm({ ...visitForm, phone: e.target.value })}
                      className="w-full min-h-[44px] px-3.5 py-2.5 text-base md:text-sm border border-[#D4C9BA] rounded-lg focus:border-[#A07850] focus:outline-none tabular-nums"
                      placeholder="For WhatsApp or callback"
                    />
                  </div>

                  <div>
                    <label htmlFor="visit-notes" className="block text-xs font-semibold text-[#231F1D] mb-1">
                      Questions or Notes (Optional)
                    </label>
                    <textarea
                      id="visit-notes"
                      rows={3}
                      value={visitForm.notes}
                      onChange={(e) => setVisitForm({ ...visitForm, notes: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-base md:text-sm border border-[#D4C9BA] rounded-lg focus:border-[#A07850] focus:outline-none"
                      placeholder="Parking, accessibility, or group interests..."
                    />
                  </div>

                  {visitSubmitError && (
                    <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-3 py-2">
                      {visitSubmitError}
                    </p>
                  )}

                  <div className="pt-2 flex flex-wrap justify-end gap-3">
                    <LiquidMetalButton
                      size="sm"
                      onClick={onClose}
                      label="Cancel"
                    />
                    <LiquidMetalButton
                      type="submit"
                      size="sm"
                      disabled={visitSubmitting}
                      label={visitSubmitting ? 'Sending...' : 'Confirm Visit'}
                    />
                  </div>
                </form>
              )}
            </>
          )}

          {activeTab === 'prayer' && (
            <>
              {prayerConfirmed ? (
                <div className="py-6 text-center space-y-4">
                  <CheckCircle2 className="w-10 h-10 text-[#85613E] mx-auto" />
                  <h3 className="font-serif text-3xl text-[#231F1D]">
                    Prayer Request Received
                  </h3>
                  <p className="text-sm text-[#4A433E] max-w-md mx-auto leading-relaxed">
                    Our pastors and prayer fellowship at {church.churchName} will lift your request in Tuesday Ladies Prayer and Friday Fasting Prayer.
                  </p>
                  <p className="text-xs text-[#6D635B] max-w-md mx-auto">
                    {prayerDelivery?.emailed
                      ? `Saved confidentially and forwarded to ${church.email}.`
                      : `Saved confidentially in church records for Pr. Jose CM (${church.email}).`}
                  </p>
                  <div className="mt-4 flex justify-center">
                    <LiquidMetalButton
                      onClick={onClose}
                      label="Close"
                    />
                  </div>
                </div>
              ) : (
                <form onSubmit={handlePrayerSubmit} noValidate className="space-y-4">
                  <div className="sr-only" aria-hidden="true">
                    <label htmlFor="prayer-company-site">Website</label>
                    <input
                      id="prayer-company-site"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={prayerHp}
                      onChange={(e) => setPrayerHp(e.target.value)}
                    />
                  </div>
                  <p className="text-base md:text-sm text-[#4A433E]">
                    Share a prayer intention with our pastors and church prayer fellowship.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="prayer-name" className="block text-xs font-semibold text-[#231F1D] mb-1">
                        Your Name *
                      </label>
                      <input
                        id="prayer-name"
                        type="text"
                        value={prayerForm.name}
                        onChange={(e) => setPrayerForm({ ...prayerForm, name: e.target.value })}
                        placeholder="Name or Anonymous"
                        className="w-full min-h-[44px] px-3.5 py-2.5 text-base md:text-sm border border-[#D4C9BA] rounded-lg focus:border-[#A07850] focus:outline-none"
                      />
                      {prayerErrors.name && (
                        <p className="mt-1 text-xs text-red-700">{prayerErrors.name}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="prayer-email" className="block text-xs font-semibold text-[#231F1D] mb-1">
                        Email (Optional)
                      </label>
                      <input
                        id="prayer-email"
                        type="email"
                        value={prayerForm.email}
                        onChange={(e) => setPrayerForm({ ...prayerForm, email: e.target.value })}
                        placeholder="For pastoral follow-up"
                        className="w-full min-h-[44px] px-3.5 py-2.5 text-base md:text-sm border border-[#D4C9BA] rounded-lg focus:border-[#A07850] focus:outline-none"
                      />
                      {prayerErrors.email && (
                        <p className="mt-1 text-xs text-red-700">{prayerErrors.email}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="prayer-text" className="block text-xs font-semibold text-[#231F1D] mb-1">
                      Prayer Intention *
                    </label>
                    <textarea
                      id="prayer-text"
                      rows={4}
                      value={prayerForm.requestText}
                      onChange={(e) =>
                        setPrayerForm({ ...prayerForm, requestText: e.target.value })
                      }
                      placeholder="How may our church pray with you this week?"
                      className="w-full px-3.5 py-2.5 text-base md:text-sm border border-[#D4C9BA] rounded-lg focus:border-[#A07850] focus:outline-none"
                    />
                    {prayerErrors.requestText && (
                      <p className="mt-1 text-xs text-red-700">{prayerErrors.requestText}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-3 min-h-[44px]">
                    <input
                      id="prayer-conf"
                      type="checkbox"
                      checked={prayerForm.isConfidential}
                      onChange={(e) =>
                        setPrayerForm({ ...prayerForm, isConfidential: e.target.checked })
                      }
                      className="w-5 h-5 accent-[#A07850] shrink-0"
                    />
                    <label htmlFor="prayer-conf" className="text-base md:text-sm text-[#4A433E] cursor-pointer">
                      Keep confidential (pastors only)
                    </label>
                  </div>

                  {prayerSubmitError && (
                    <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-3 py-2">
                      {prayerSubmitError}
                    </p>
                  )}

                  <div className="pt-2 flex flex-wrap justify-end gap-3">
                    <LiquidMetalButton
                      size="sm"
                      onClick={onClose}
                      label="Cancel"
                    />
                    <LiquidMetalButton
                      type="submit"
                      size="sm"
                      disabled={prayerSubmitting}
                      label={prayerSubmitting ? 'Submitting...' : 'Submit Request'}
                    />
                  </div>
                </form>
              )}
            </>
          )}

          {activeTab === 'giving' && (
            <div className="space-y-5">
              <div className="flex items-start gap-3 pb-3 border-b border-[#EAE5DD]">
                <HeartHandshake
                  className="w-6 h-6 text-[#A07850] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div>
                  <h3 className="font-serif text-2xl text-[#231F1D]">
                    Tithes &amp; Offerings Guidance
                  </h3>
                  <p className="mt-1 text-sm text-[#4A433E] leading-relaxed">
                    {church.givingNote}
                  </p>
                </div>
              </div>

              {/* Option 1: In-Person Offerings */}
              <div className="p-4 bg-[#F7F5F1] border border-[#E5DFD6] rounded-xl space-y-2">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#85613E]">
                  1. In-Person Sunday &amp; Church Offerings
                </p>
                <p className="text-base md:text-sm text-[#231F1D] leading-relaxed">
                  Tithes and offerings may be given in person during{' '}
                  <strong>Sunday Worship ({sundayWorshipTime})</strong> at{' '}
                  {church.address}, or handed directly to the{' '}
                  <strong>Senior Pastor ({church.clergy[0]?.name || 'Pr. Jose CM'})</strong>{' '}
                  or the <strong>Church Treasurer</strong>.
                </p>
              </div>

              {/* Option 2: Official Bank Transfer / UPI */}
              <div className="p-4 bg-white border border-[#E5DFD6] rounded-xl space-y-3">
                <div className="flex items-center gap-2">
                  <Landmark className="w-4 h-4 text-[#A07850]" aria-hidden="true" />
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#85613E]">
                    2. Official Bank Transfer &amp; UPI
                  </p>
                </div>

                {hasBankTransfer || hasUpi ? (
                  <div className="space-y-2.5 text-sm">
                    {church.givingAccountName?.trim() && (
                      <div className="flex flex-wrap items-center justify-between gap-2 py-1 border-b border-[#F0EBE3]">
                        <span className="text-xs text-[#6D635B]">Account Name</span>
                        <span className="font-medium text-[#231F1D]">
                          {church.givingAccountName.trim()}
                        </span>
                      </div>
                    )}
                    {church.givingBankName?.trim() && (
                      <div className="flex flex-wrap items-center justify-between gap-2 py-1 border-b border-[#F0EBE3]">
                        <span className="text-xs text-[#6D635B]">Bank &amp; Branch</span>
                        <span className="font-medium text-[#231F1D]">
                          {church.givingBankName.trim()}
                        </span>
                      </div>
                    )}
                    {church.givingAccountNumber?.trim() && (
                      <div className="flex flex-wrap items-center justify-between gap-2 py-1 border-b border-[#F0EBE3]">
                        <span className="text-xs text-[#6D635B]">Account Number</span>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-[#231F1D] tabular-nums">
                            {church.givingAccountNumber.trim()}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopyGivingField(
                                'account',
                                church.givingAccountNumber!.trim()
                              )
                            }
                            className="inline-flex items-center gap-1 min-h-[44px] md:min-h-0 px-3 md:px-2 py-1 md:py-0.5 text-xs md:text-[11px] font-medium text-[#85613E] border border-[#D4C9BA] hover:border-[#85613E] rounded cursor-pointer"
                          >
                            {copiedField === 'account' ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-700" aria-hidden="true" />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" aria-hidden="true" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    )}
                    {church.givingIfsc?.trim() && (
                      <div className="flex flex-wrap items-center justify-between gap-2 py-1 border-b border-[#F0EBE3]">
                        <span className="text-xs text-[#6D635B]">IFSC Code</span>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-[#231F1D] tabular-nums uppercase">
                            {church.givingIfsc.trim()}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopyGivingField('ifsc', church.givingIfsc!.trim())
                            }
                            className="inline-flex items-center gap-1 min-h-[44px] md:min-h-0 px-3 md:px-2 py-1 md:py-0.5 text-xs md:text-[11px] font-medium text-[#85613E] border border-[#D4C9BA] hover:border-[#85613E] rounded cursor-pointer"
                          >
                            {copiedField === 'ifsc' ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-700" aria-hidden="true" />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" aria-hidden="true" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    )}
                    {church.givingUpiId?.trim() && (
                      <div className="flex flex-wrap items-center justify-between gap-2 py-1">
                        <span className="text-xs text-[#6D635B]">Official Church UPI ID</span>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-[#231F1D]">
                            {church.givingUpiId.trim()}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopyGivingField('upi', church.givingUpiId!.trim())
                            }
                            className="inline-flex items-center gap-1 min-h-[44px] md:min-h-0 px-3 md:px-2 py-1 md:py-0.5 text-xs md:text-[11px] font-medium text-[#85613E] border border-[#D4C9BA] hover:border-[#85613E] rounded cursor-pointer"
                          >
                            {copiedField === 'upi' ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-700" aria-hidden="true" />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" aria-hidden="true" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-base md:text-sm text-[#4A433E] leading-relaxed">
                    Official church bank account and UPI details are shared directly by the{' '}
                    <strong>Senior Pastor</strong> or <strong>Church Treasurer</strong> upon request, ensuring every contribution is safely received and receipted by {church.shortName || church.churchName}.
                  </p>
                )}
              </div>

              {/* Security & Verification Notice */}
              <div className="p-4 bg-[#FAF6EE] border border-[#D8C7AE] rounded-xl space-y-2.5">
                <div className="flex items-center gap-2 text-[#85613E]">
                  <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <p className="text-xs font-semibold uppercase tracking-[0.12em]">
                    Verify Details Before Transferring
                  </p>
                </div>
                <p className="text-base md:text-[13px] text-[#4A433E] leading-relaxed">
                  For your safety, please confirm bank account or UPI details directly with the{' '}
                  <strong>Senior Pastor</strong> or <strong>Church Treasurer</strong> before sending an online transfer, and request an acknowledgement for your tithe or offering.
                </p>

                <div className="pt-1 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm md:text-xs text-[#231F1D] tabular-nums">
                  <a
                    href={`tel:${church.phone.replace(/[^\d+]/g, '')}`}
                    className="min-h-[44px] md:min-h-0 inline-flex items-center gap-1.5 font-medium hover:text-[#85613E]"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#A07850]" aria-hidden="true" />
                    <span>
                      {church.clergy[0]?.name || 'Pr. Jose CM'}: {church.phone}
                    </span>
                  </a>
                  {church.secondaryPhone && (
                    <a
                      href={`tel:${church.secondaryPhone.replace(/[^\d+]/g, '')}`}
                      className="min-h-[44px] md:min-h-0 inline-flex items-center gap-1.5 font-medium hover:text-[#85613E]"
                    >
                      <Phone className="w-3.5 h-3.5 text-[#A07850]" aria-hidden="true" />
                      <span>Alt: {church.secondaryPhone}</span>
                    </a>
                  )}
                  {treasurerMember?.phone?.trim() && (
                    <a
                      href={`tel:${treasurerMember.phone.replace(/[^\d+]/g, '')}`}
                      className="min-h-[44px] md:min-h-0 inline-flex items-center gap-1.5 font-medium hover:text-[#85613E]"
                    >
                      <Phone className="w-3.5 h-3.5 text-[#A07850]" aria-hidden="true" />
                      <span>
                        Treasurer ({treasurerMember.name}): {treasurerMember.phone}
                      </span>
                    </a>
                  )}
                  <a
                    href={`mailto:${church.email}`}
                    className="min-h-[44px] md:min-h-0 inline-flex items-center gap-1.5 font-medium hover:text-[#85613E] break-all"
                  >
                    <Mail className="w-3.5 h-3.5 text-[#A07850]" aria-hidden="true" />
                    <span>{church.email}</span>
                  </a>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setActiveTab('visit')}
                  className="min-h-[44px] md:min-h-0 inline-flex items-center text-sm md:text-xs font-semibold text-[#85613E] hover:text-[#231F1D] underline underline-offset-4 cursor-pointer"
                >
                  Planning to attend Sunday Worship?
                </button>
                <LiquidMetalButton
                  size="sm"
                  onClick={onClose}
                  label="Close"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
