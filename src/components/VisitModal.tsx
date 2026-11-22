import React, { useState, useEffect } from 'react';
import { X, CheckCircle2, HeartHandshake, MapPin, ExternalLink, Copy, Check } from 'lucide-react';
import {
  ChurchConfig,
  PrayerRequestData,
  VisitFormData,
} from '../types/church';
import {
  resolveChurchMapsUrl,
  validatePrayerRequest,
  validateVisitForm,
} from '../utils/churchLogic';
import {
  FormDeliveryResult,
  submitPrayerRequest,
  submitVisitPlan,
} from '../services/churchService';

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
    visitDate: '2026-11-22',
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

  // Giving State
  const [givingAmount, setGivingAmount] = useState<string>('50');
  const [givingFrequency, setGivingFrequency] = useState<'One-Time' | 'Monthly'>('One-Time');
  const [givingConfirmed, setGivingConfirmed] = useState<boolean>(false);
  const [copiedMapLink, setCopiedMapLink] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setVisitConfirmed(null);
      setVisitDelivery(null);
      setVisitSubmitError('');
      setPrayerConfirmed(false);
      setPrayerDelivery(null);
      setPrayerSubmitError('');
      setGivingConfirmed(false);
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
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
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

  const handleVisitSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="visit-modal-title"
    >
      <div className="relative w-full max-w-xl bg-white border border-[#E5DFD6] shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 z-10 bg-white border-b border-[#EAE5DD] px-6 py-4 flex items-center justify-between gap-4">
          <h2 id="visit-modal-title" className="font-serif text-2xl text-[#231F1D]">
            {church.churchName}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="w-10 h-10 inline-flex items-center justify-center text-[#6D635B] hover:text-[#231F1D] rounded-full cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="px-6 pt-4">
          <div
            role="tablist"
            aria-label="Church forms"
            className="grid grid-cols-3 gap-1 p-1 bg-[#F7F5F1] border border-[#E5DFD6] rounded-lg"
          >
            {(
              [
                { id: 'visit', label: 'Plan a Visit' },
                { id: 'prayer', label: 'Prayer Request' },
                { id: 'giving', label: 'Giving' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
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

        <div className="p-6">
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
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-4 px-7 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white bg-[#231F1D] hover:bg-[#3A332F] rounded-full cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={handleVisitSubmit} noValidate className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#EAE5DD]">
                    <p className="text-sm text-[#4A433E]">
                      Let us know when you plan to join us so a member of our church can greet you and answer any questions.
                    </p>
                    {directMapsUrl && (
                      <div className="flex flex-wrap items-center gap-3">
                        <a
                          href={directMapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#85613E] hover:text-[#231F1D] underline underline-offset-4"
                        >
                          <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>View Church Location on Google Maps</span>
                          <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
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
                        className="w-full px-3.5 py-2.5 text-sm border border-[#D4C9BA] focus:border-[#A07850] focus:outline-none"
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
                        className="w-full px-3.5 py-2.5 text-sm border border-[#D4C9BA] focus:border-[#A07850] focus:outline-none"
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
                        className="w-full px-3.5 py-2.5 text-sm border border-[#D4C9BA] bg-white focus:border-[#A07850] focus:outline-none"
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
                        className="w-full px-3.5 py-2.5 text-sm border border-[#D4C9BA] focus:border-[#A07850] focus:outline-none tabular-nums"
                      />
                      {visitErrors.visitDate && (
                        <p className="mt-1 text-xs text-red-700">{visitErrors.visitDate}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 pt-1">
                    <input
                      id="visit-childcare"
                      type="checkbox"
                      checked={visitForm.childcareNeeded}
                      onChange={(e) =>
                        setVisitForm({ ...visitForm, childcareNeeded: e.target.checked })
                      }
                      className="w-4 h-4 accent-[#A07850]"
                    />
                    <label htmlFor="visit-childcare" className="text-sm text-[#4A433E]">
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
                      className="w-full px-3.5 py-2.5 text-sm border border-[#D4C9BA] focus:border-[#A07850] focus:outline-none tabular-nums"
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
                      className="w-full px-3.5 py-2.5 text-sm border border-[#D4C9BA] focus:border-[#A07850] focus:outline-none"
                      placeholder="Parking, accessibility, or group interests..."
                    />
                  </div>

                  {visitSubmitError && (
                    <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-3 py-2">
                      {visitSubmitError}
                    </p>
                  )}

                  <div className="pt-2 flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#6D635B] hover:text-[#231F1D] cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={visitSubmitting}
                      className="px-7 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white bg-[#A07850] hover:bg-[#85613E] disabled:opacity-60 rounded-full transition-colors cursor-pointer"
                    >
                      {visitSubmitting ? 'Sending...' : 'Confirm Visit'}
                    </button>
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
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-4 px-7 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white bg-[#231F1D] rounded-full cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              ) : (
                <form onSubmit={handlePrayerSubmit} noValidate className="space-y-4">
                  <p className="text-sm text-[#4A433E]">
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
                        className="w-full px-3.5 py-2.5 text-sm border border-[#D4C9BA] focus:border-[#A07850] focus:outline-none"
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
                        className="w-full px-3.5 py-2.5 text-sm border border-[#D4C9BA] focus:border-[#A07850] focus:outline-none"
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
                      className="w-full px-3.5 py-2.5 text-sm border border-[#D4C9BA] focus:border-[#A07850] focus:outline-none"
                    />
                    {prayerErrors.requestText && (
                      <p className="mt-1 text-xs text-red-700">{prayerErrors.requestText}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <input
                      id="prayer-conf"
                      type="checkbox"
                      checked={prayerForm.isConfidential}
                      onChange={(e) =>
                        setPrayerForm({ ...prayerForm, isConfidential: e.target.checked })
                      }
                      className="w-4 h-4 accent-[#A07850]"
                    />
                    <label htmlFor="prayer-conf" className="text-sm text-[#4A433E]">
                      Keep confidential (pastors only)
                    </label>
                  </div>

                  {prayerSubmitError && (
                    <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-3 py-2">
                      {prayerSubmitError}
                    </p>
                  )}

                  <div className="pt-2 flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#6D635B] cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={prayerSubmitting}
                      className="px-7 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white bg-[#A07850] hover:bg-[#85613E] disabled:opacity-60 rounded-full cursor-pointer"
                    >
                      {prayerSubmitting ? 'Submitting...' : 'Submit Request'}
                    </button>
                  </div>
                </form>
              )}
            </>
          )}

          {activeTab === 'giving' && (
            <div className="space-y-5">
              {givingConfirmed ? (
                <div className="py-6 text-center space-y-4">
                  <HeartHandshake className="w-10 h-10 text-[#85613E] mx-auto" />
                  <h3 className="font-serif text-3xl text-[#231F1D]">
                    Thank You for Your Stewardship Pledge
                  </h3>
                  <p className="text-sm text-[#4A433E] max-w-md mx-auto">
                    Your {givingFrequency.toLowerCase()} gift pledge of{' '}
                    <strong className="tabular-nums">${givingAmount}</strong> supports worship and mercy ministries at {church.churchName}.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-7 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white bg-[#231F1D] rounded-full cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              ) : (
                <>
                  <p className="text-sm text-[#4A433E] leading-relaxed">
                    {church.givingNote}
                  </p>

                  <div>
                    <span className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#6D635B] mb-2">
                      Frequency
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      {(['One-Time', 'Monthly'] as const).map((freq) => (
                        <button
                          key={freq}
                          type="button"
                          onClick={() => setGivingFrequency(freq)}
                          className={`py-2.5 text-xs font-semibold border rounded-md transition-colors cursor-pointer ${
                            givingFrequency === freq
                              ? 'bg-[#231F1D] text-white border-[#231F1D]'
                              : 'bg-white text-[#231F1D] border-[#D4C9BA]'
                          }`}
                        >
                          {freq}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#6D635B] mb-2">
                      Select Amount
                    </span>
                    <div className="grid grid-cols-4 gap-2 mb-3">
                      {['25', '50', '100', '250'].map((amt) => (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => setGivingAmount(amt)}
                          className={`py-2.5 text-sm font-medium border tabular-nums rounded-md transition-colors cursor-pointer ${
                            givingAmount === amt
                              ? 'bg-[#A07850] text-white border-[#A07850]'
                              : 'bg-white text-[#231F1D] border-[#D4C9BA]'
                          }`}
                        >
                          ${amt}
                        </button>
                      ))}
                    </div>
                    <label htmlFor="custom-gift" className="sr-only">
                      Custom Amount
                    </label>
                    <input
                      id="custom-gift"
                      type="number"
                      min="1"
                      value={givingAmount}
                      onChange={(e) => setGivingAmount(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-[#D4C9BA] tabular-nums focus:border-[#A07850] focus:outline-none"
                    />
                  </div>

                  <div className="pt-2 flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#6D635B] cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => setGivingConfirmed(true)}
                      className="px-7 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white bg-[#A07850] hover:bg-[#85613E] rounded-full cursor-pointer"
                    >
                      Record Pledge (${givingAmount || '0'})
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
