import React, { useState, useEffect, useCallback } from 'react';
import {
  X,
  Plus,
  Trash2,
  RotateCcw,
  Download,
  LogIn,
  LogOut,
  RefreshCw,
  Check,
  Lock,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import { type User } from 'firebase/auth';
import {
  ChurchConfig,
  ChurchEvent,
  CommitteeMember,
  PrayerSubmissionRecord,
  ServiceTime,
  SubscriberRecord,
  VisitSubmissionRecord,
} from '../types/church';
import {
  decodeRecurrenceOption,
  deriveInitials,
  encodeRecurrenceOption,
  formatDisplayDate,
  getEventRecurrence,
  getNextUpcomingSundayIso,
  hashPasscode,
  isAuthorizedAdminEmail,
  resolveEventNextDate,
  validateChurchProfilePatch,
} from '../utils/churchLogic';
import { signInChurchAdmin, signOutChurchAdmin } from '../firebase';
import {
  deleteInboxItem,
  fetchChurchInbox,
  markInboxItemReviewed,
} from '../services/churchService';

export type CustomizeEditorTab =
  | 'inbox'
  | 'identity'
  | 'services'
  | 'committee'
  | 'events'
  | 'contact';

interface CustomizeDrawerProps {
  isOpen: boolean;
  initialTab?: CustomizeEditorTab;
  church: ChurchConfig;
  currentUser: User | null;
  onSave: (updated: ChurchConfig) => Promise<{ publishedGlobally: boolean }>;
  onReset: () => void;
  onClose: () => void;
}

export const CustomizeDrawer: React.FC<CustomizeDrawerProps> = ({
  isOpen,
  initialTab = 'inbox',
  church,
  currentUser,
  onSave,
  onReset,
  onClose,
}) => {
  const [draft, setDraft] = useState<ChurchConfig>(church);
  const [tab, setTab] = useState<CustomizeEditorTab>(initialTab);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [savedMessage, setSavedMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [newPasscode, setNewPasscode] = useState('');

  // Auth & Inbox state
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [inboxLoading, setInboxLoading] = useState(false);
  const [inboxError, setInboxError] = useState('');
  const [visits, setVisits] = useState<VisitSubmissionRecord[]>([]);
  const [prayers, setPrayers] = useState<PrayerSubmissionRecord[]>([]);
  const [subscribers, setSubscribers] = useState<SubscriberRecord[]>([]);

  const isAdmin =
    Boolean(currentUser?.emailVerified) && isAuthorizedAdminEmail(currentUser?.email);

  const loadInbox = useCallback(async () => {
    if (!isAdmin) return;
    setInboxLoading(true);
    setInboxError('');
    try {
      const data = await fetchChurchInbox();
      setVisits(data.visits);
      setPrayers(data.prayers);
      setSubscribers(data.subscribers);
    } catch {
      setInboxError('Unable to load submissions right now.');
    } finally {
      setInboxLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (isOpen) {
      setDraft(church);
      setTab(initialTab);
      setErrors({});
      setSavedMessage('');
      setNewPasscode('');
      setAuthError('');
      if (isAdmin) {
        void loadInbox();
      }
    }
  }, [isOpen, initialTab, church, isAdmin, loadInbox]);

  useEffect(() => {
    if (!isOpen) return;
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
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSignIn = async () => {
    setAuthError('');
    setAuthBusy(true);
    try {
      await signInChurchAdmin();
    } catch (err) {
      const rawMsg = err instanceof Error ? err.message : '';
      if (rawMsg.includes('auth/popup-closed-by-user')) {
        setAuthError('Sign-in popup was closed before completing.');
      } else if (rawMsg.includes('auth/popup-blocked')) {
        setAuthError('Browser blocked the Google Sign-In popup. Please allow popups for this site and try again.');
      } else if (rawMsg.includes('auth/unauthorized-domain')) {
        setAuthError('This domain is not yet authorized in Firebase Authentication Settings.');
      } else if (rawMsg.includes('requests-from-referer')) {
        setAuthError('Google Cloud API key referrer restrictions blocked this origin or Firebase auth handler.');
      } else {
        setAuthError(rawMsg || 'Google Sign-In was cancelled or failed.');
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setAuthBusy(true);
    try {
      await signOutChurchAdmin();
      setVisits([]);
      setPrayers([]);
      setSubscribers([]);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    const validation = validateChurchProfilePatch({
      churchName: draft.churchName,
      email: draft.email,
      address: draft.address,
      phone: draft.phone,
    });
    if (!validation.valid) {
      setErrors(validation.errors);
      if (validation.errors.churchName) {
        setTab('identity');
      } else {
        setTab('contact');
      }
      return;
    }

    const hasIncompleteCommitteeMember = draft.committeeMembers.some(
      (member) => !member.name.trim() || !member.role.trim()
    );
    if (hasIncompleteCommitteeMember) {
      setErrors({
        committee:
          'Each committee member must have both a Name and Role/Position.',
      });
      setTab('committee');
      return;
    }

    setSaving(true);
    let nextPasscodeHash = draft.directoryPasscodeHash;
    if (newPasscode.trim().length > 0) {
      if (newPasscode.trim().length < 6) {
        setErrors({ passcode: 'Member passcode must be at least 6 characters.' });
        setTab('contact');
        setSaving(false);
        return;
      }
      nextPasscodeHash = await hashPasscode(newPasscode.trim());
    }

    const updated: ChurchConfig = {
      ...draft,
      committeeMembers: draft.committeeMembers.map((member) => ({
        ...member,
        name: member.name.trim(),
        nameMalayalam: member.nameMalayalam?.trim() || '',
        role: member.role.trim(),
        term: member.term?.trim() || '',
        phone: member.phone?.trim() || '',
      })),
      directoryPasscodeHash: nextPasscodeHash,
      shortInitials: deriveInitials(draft.churchName),
    };
    setErrors({});
    try {
      const res = await onSave(updated);
      setNewPasscode('');
      setSavedMessage(
        res.publishedGlobally
          ? 'Published globally to church website'
          : 'Saved locally (sign in as admin to publish globally)'
      );
      window.setTimeout(() => setSavedMessage(''), 4000);
    } finally {
      setSaving(false);
    }
  };

  const handleAddService = () => {
    const next: ServiceTime = {
      id: `svc-${Date.now()}`,
      time: '5:00 PM',
      title: 'Evening Prayer',
      duration: 'Every Saturday',
      notes: 'Prayer & Scripture',
    };
    setDraft({ ...draft, services: [...draft.services, next] });
  };

  const handleRemoveService = (id: string) => {
    if (draft.services.length <= 1) return;
    setDraft({
      ...draft,
      services: draft.services.filter((s) => s.id !== id),
    });
  };

  const handleAddEvent = () => {
    const next: ChurchEvent = {
      id: `evt-${Date.now()}`,
      title: 'Special Church Event',
      date: getNextUpcomingSundayIso(),
      time: '6:00 PM – 8:00 PM',
      location: 'MCC Athinilam Church',
      category: 'Fellowship',
      description: 'Add a short description for your special gathering.',
      rsvpCount: 0,
      recurrence: { type: 'once' },
    };
    setDraft({ ...draft, events: [...draft.events, next] });
  };

  const handleAddCommitteeMember = () => {
    const next: CommitteeMember = {
      id: `cm-${Date.now()}`,
      name: '',
      nameMalayalam: '',
      role: 'Committee Member',
      term: '2026 – 2027',
      phone: '',
    };
    setDraft({
      ...draft,
      committeeMembers: [...draft.committeeMembers, next],
    });
  };

  const handleMoveCommitteeMember = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= draft.committeeMembers.length) return;
    const copy = [...draft.committeeMembers];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    setDraft({ ...draft, committeeMembers: copy });
  };

  const handleRemoveCommitteeMember = (id: string) => {
    setDraft({
      ...draft,
      committeeMembers: draft.committeeMembers.filter((m) => m.id !== id),
    });
  };

  const handleExportJson = () => {
    if (!isAdmin) return;
    const blob = new Blob([JSON.stringify(draft, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'church-website-config.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="customize-drawer-title"
    >
      <div className="w-full max-w-2xl bg-white h-full pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] flex flex-col shadow-2xl border-l border-[#E5DFD6]">
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-[#EAE5DD] flex items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-[#85613E] font-medium">
              Church Leadership Portal
            </p>
            <h2 id="customize-drawer-title" className="font-serif text-xl sm:text-2xl text-[#231F1D]">
              {isAdmin ? 'Submissions Inbox & Church Settings' : 'Admin Sign In'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close customizer"
            className="w-11 h-11 md:w-10 md:h-10 shrink-0 inline-flex items-center justify-center text-[#6D635B] hover:text-[#231F1D] rounded-full cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!isAdmin ? (
          <div className="flex-1 overflow-y-auto p-6 flex items-center justify-center">
            <div className="w-full max-w-md p-8 bg-[#F7F5F1] border border-[#E5DFD6] text-center space-y-5">
              <div className="w-12 h-12 rounded-full bg-white border border-[#E5DFD6] flex items-center justify-center mx-auto">
                <Lock className="w-5 h-5 text-[#85613E]" aria-hidden="true" />
              </div>

              {currentUser ? (
                <>
                  <div className="space-y-2">
                    <h3 className="font-serif text-2xl text-[#231F1D]">
                      Admin Access Restricted
                    </h3>
                    <p className="text-sm text-[#4A433E] leading-relaxed">
                      Signed in as{' '}
                      <strong className="text-[#231F1D]">{currentUser.email}</strong>. This account is not authorized to access the Church Leadership Portal.
                    </p>
                  </div>
                  {authError && (
                    <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-3 py-2">
                      {authError}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={handleSignOut}
                    disabled={authBusy}
                    className="inline-flex items-center justify-center gap-2 px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#231F1D] bg-white border border-[#D4C9BA] hover:border-[#A07850] disabled:opacity-60 rounded-full transition-colors cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" aria-hidden="true" />
                    <span>{authBusy ? 'Signing Out...' : 'Sign Out'}</span>
                  </button>
                </>
              ) : (
                <>
                  <div className="space-y-2">
                    <h3 className="font-serif text-2xl text-[#231F1D]">
                      Admin Sign In Required
                    </h3>
                    <p className="text-sm text-[#4A433E] leading-relaxed">
                      Sign in with an authorized church Google account to view submitted forms and edit church settings.
                    </p>
                  </div>
                  {authError && (
                    <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-3 py-2">
                      {authError}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={handleSignIn}
                    disabled={authBusy}
                    className="inline-flex items-center justify-center gap-2 px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-white bg-[#231F1D] hover:bg-[#3A332F] disabled:opacity-60 rounded-full transition-colors cursor-pointer"
                  >
                    <LogIn className="w-4 h-4" aria-hidden="true" />
                    <span>{authBusy ? 'Signing In...' : 'Admin Sign In'}</span>
                  </button>
                </>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Auth Status Bar */}
            <div className="px-6 py-3 bg-[#F7F5F1] border-b border-[#EAE5DD] flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center justify-between w-full gap-2">
                <div className="text-xs text-[#4A433E]">
                  <span className="font-semibold text-[#231F1D]">
                    {currentUser?.email}
                  </span>
                  <span className="ml-2 text-[#85613E] font-medium">
                    · Authorized Church Admin
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={authBusy}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[#231F1D] border border-[#D4C9BA] hover:border-[#A07850] rounded-full cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </div>
              {authError && <p className="w-full text-xs text-red-700">{authError}</p>}
            </div>

            {/* Section Tabs */}
            <div className="px-6 pt-3 pb-2 border-b border-[#EAE5DD] bg-[#F7F5F1]">
              <div role="tablist" aria-label="Church editor sections" className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 'inbox', label: 'Submissions Inbox' },
                    { id: 'identity', label: 'Identity & Copy' },
                    { id: 'services', label: `Services (${draft.services.length})` },
                    {
                      id: 'committee',
                      label: `Committee (${draft.committeeMembers.length})`,
                    },
                    { id: 'events', label: `Events (${draft.events.length})` },
                    { id: 'contact', label: 'Contact & Giving' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={tab === t.id}
                    onClick={() => setTab(t.id)}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      tab === t.id
                        ? 'bg-white text-[#231F1D] shadow-xs'
                        : 'text-[#6D635B] hover:text-[#231F1D]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Body */}
            {tab === 'inbox' ? (
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-[#4A433E]">
                    Submissions stored in Firestore and forwarded to <strong>{church.email}</strong>.
                  </p>
                  <button
                    type="button"
                    onClick={() => void loadInbox()}
                    disabled={inboxLoading}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[#231F1D] border border-[#D4C9BA] hover:border-[#A07850] rounded-full cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${inboxLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
                    <span>Refresh</span>
                  </button>
                </div>

                {inboxError && (
                  <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-3 py-2">
                    {inboxError}
                  </p>
                )}

                {/* Visit Plans */}
                <div className="space-y-2.5">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#85613E]">
                    Plan a Visit ({visits.length})
                  </h3>
                  {visits.length === 0 ? (
                    <p className="text-xs text-[#6D635B] bg-[#F7F5F1] p-3 border border-[#E5DFD6]">
                      No visit requests recorded yet.
                    </p>
                  ) : (
                    visits.map((v) => (
                      <div key={v.id} className="p-4 bg-[#F7F5F1] border border-[#E5DFD6] space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-[#231F1D]">
                            {v.name} · <span className="text-xs font-normal text-[#6D635B]">{v.email}</span>
                          </span>
                          <span className="text-[11px] uppercase tracking-[0.1em] text-[#85613E] font-semibold">
                            {v.status}
                          </span>
                        </div>
                        <p className="text-xs text-[#4A433E]">
                          Service: {v.serviceTitle || v.serviceId} · Date: {v.visitDate}
                          {v.phone ? ` · Phone: ${v.phone}` : ''}
                        </p>
                        {v.notes && <p className="text-xs text-[#4A433E] italic">“{v.notes}”</p>}
                        <div className="flex items-center justify-between pt-1 text-[11px] text-[#6D635B]">
                          <span>{v.createdAtText}</span>
                          <div className="flex items-center gap-3">
                            {v.status !== 'reviewed' && (
                              <button
                                type="button"
                                onClick={async () => {
                                  await markInboxItemReviewed('visitRequests', v.id);
                                  await loadInbox();
                                }}
                                className="inline-flex items-center gap-1 text-[#85613E] hover:text-[#231F1D] font-semibold cursor-pointer"
                              >
                                <Check className="w-3 h-3" /> Mark Reviewed
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={async () => {
                                await deleteInboxItem('visitRequests', v.id);
                                await loadInbox();
                              }}
                              className="text-red-700 hover:text-red-900 cursor-pointer"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Prayer Requests */}
                <div className="space-y-2.5">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#85613E]">
                    Prayer Requests ({prayers.length})
                  </h3>
                  {prayers.length === 0 ? (
                    <p className="text-xs text-[#6D635B] bg-[#F7F5F1] p-3 border border-[#E5DFD6]">
                      No prayer requests recorded yet.
                    </p>
                  ) : (
                    prayers.map((p) => (
                      <div key={p.id} className="p-4 bg-[#F7F5F1] border border-[#E5DFD6] space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-[#231F1D]">
                            {p.name}
                            {p.email ? (
                              <span className="text-xs font-normal text-[#6D635B]"> · {p.email}</span>
                            ) : null}
                          </span>
                          <span className="text-[11px] uppercase tracking-[0.1em] text-[#85613E] font-semibold">
                            {p.isConfidential ? 'Confidential · ' : ''}{p.status}
                          </span>
                        </div>
                        <p className="text-xs text-[#231F1D] leading-relaxed">{p.requestText}</p>
                        <div className="flex items-center justify-between pt-1 text-[11px] text-[#6D635B]">
                          <span>{p.createdAtText}</span>
                          <div className="flex items-center gap-3">
                            {p.status !== 'reviewed' && (
                              <button
                                type="button"
                                onClick={async () => {
                                  await markInboxItemReviewed('prayerRequests', p.id);
                                  await loadInbox();
                                }}
                                className="inline-flex items-center gap-1 text-[#85613E] hover:text-[#231F1D] font-semibold cursor-pointer"
                              >
                                <Check className="w-3 h-3" /> Mark Reviewed
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={async () => {
                                await deleteInboxItem('prayerRequests', p.id);
                                await loadInbox();
                              }}
                              className="text-red-700 hover:text-red-900 cursor-pointer"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Newsletter Subscribers */}
                <div className="space-y-2.5">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#85613E]">
                    Stay Connected Subscribers ({subscribers.length})
                  </h3>
                  {subscribers.length === 0 ? (
                    <p className="text-xs text-[#6D635B] bg-[#F7F5F1] p-3 border border-[#E5DFD6]">
                      No subscribers recorded yet.
                    </p>
                  ) : (
                    <div className="divide-y divide-[#EAE5DD] border border-[#E5DFD6] bg-[#F7F5F1]">
                      {subscribers.map((s) => (
                        <div key={s.id} className="px-4 py-2.5 flex items-center justify-between gap-2 text-xs">
                          <div>
                            <span className="font-medium text-[#231F1D]">{s.email}</span>
                            <span className="ml-2 text-[#6D635B]">· {s.createdAtText}</span>
                          </div>
                          <button
                            type="button"
                            onClick={async () => {
                              await deleteInboxItem('newsletterSubscribers', s.id);
                              await loadInbox();
                            }}
                            className="text-red-700 hover:text-red-900 cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
          </div>
        ) : (
          <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-6">
            {tab === 'identity' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="cfg-name" className="block text-xs font-semibold text-[#231F1D] mb-1">
                      Church Name *
                    </label>
                    <input
                      id="cfg-name"
                      type="text"
                      value={draft.churchName}
                      onChange={(e) => setDraft({ ...draft, churchName: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm border border-[#D4C9BA] focus:border-[#A07850] focus:outline-none"
                    />
                    {errors.churchName && (
                      <p className="mt-1 text-xs text-red-700">{errors.churchName}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="cfg-denom" className="block text-xs font-semibold text-[#231F1D] mb-1">
                      Tradition / Denomination
                    </label>
                    <input
                      id="cfg-denom"
                      type="text"
                      value={draft.denomination}
                      onChange={(e) => setDraft({ ...draft, denomination: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm border border-[#D4C9BA] focus:border-[#A07850] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="cfg-city" className="block text-xs font-semibold text-[#231F1D] mb-1">
                      City & State / Region
                    </label>
                    <input
                      id="cfg-city"
                      type="text"
                      value={draft.cityState}
                      onChange={(e) => setDraft({ ...draft, cityState: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm border border-[#D4C9BA] focus:border-[#A07850] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="cfg-year" className="block text-xs font-semibold text-[#231F1D] mb-1">
                      Founded Year
                    </label>
                    <input
                      id="cfg-year"
                      type="text"
                      value={draft.foundedYear}
                      onChange={(e) => setDraft({ ...draft, foundedYear: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm border border-[#D4C9BA] focus:border-[#A07850] focus:outline-none tabular-nums"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label htmlFor="cfg-hero-prefix" className="block text-xs font-semibold text-[#231F1D] mb-1">
                      Hero Headline
                    </label>
                    <input
                      id="cfg-hero-prefix"
                      type="text"
                      value={draft.heroTitlePrefix}
                      onChange={(e) => setDraft({ ...draft, heroTitlePrefix: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm border border-[#D4C9BA] focus:border-[#A07850] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="cfg-hero-italic" className="block text-xs font-semibold text-[#231F1D] mb-1">
                      Italic Accent Word
                    </label>
                    <input
                      id="cfg-hero-italic"
                      type="text"
                      value={draft.heroTitleItalic}
                      onChange={(e) => setDraft({ ...draft, heroTitleItalic: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm border border-[#D4C9BA] focus:border-[#A07850] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="cfg-hero-sub" className="block text-xs font-semibold text-[#231F1D] mb-1">
                    Hero Subtitle
                  </label>
                  <textarea
                    id="cfg-hero-sub"
                    rows={2}
                    value={draft.heroSubtitle}
                    onChange={(e) => setDraft({ ...draft, heroSubtitle: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#D4C9BA] focus:border-[#A07850] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="cfg-welcome-title" className="block text-xs font-semibold text-[#231F1D] mb-1">
                    Welcome Heading
                  </label>
                  <input
                    id="cfg-welcome-title"
                    type="text"
                    value={draft.welcomeHeading}
                    onChange={(e) => setDraft({ ...draft, welcomeHeading: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#D4C9BA] focus:border-[#A07850] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="cfg-welcome-body" className="block text-xs font-semibold text-[#231F1D] mb-1">
                    Welcome Description
                  </label>
                  <textarea
                    id="cfg-welcome-body"
                    rows={3}
                    value={draft.welcomeBody}
                    onChange={(e) => setDraft({ ...draft, welcomeBody: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#D4C9BA] focus:border-[#A07850] focus:outline-none"
                  />
                </div>

                <div className="pt-4 border-t border-[#EAE3D7] space-y-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#85613E]">
                    Weekly Scripture & Church Noticeboard
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-2">
                      <label htmlFor="cfg-weekly-verse" className="block text-xs font-semibold text-[#231F1D] mb-1">
                        Weekly Bible Verse
                      </label>
                      <input
                        id="cfg-weekly-verse"
                        type="text"
                        maxLength={500}
                        value={draft.weeklyVerse || ''}
                        onChange={(e) => setDraft({ ...draft, weeklyVerse: e.target.value })}
                        placeholder="We preach Christ crucified—Christ the power of God, and the wisdom of God."
                        className="w-full px-3.5 py-2.5 text-sm border border-[#D4C9BA] focus:border-[#A07850] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="cfg-weekly-verse-ref" className="block text-xs font-semibold text-[#231F1D] mb-1">
                        Scripture Reference
                      </label>
                      <input
                        id="cfg-weekly-verse-ref"
                        type="text"
                        maxLength={100}
                        value={draft.weeklyVerseRef || ''}
                        onChange={(e) => setDraft({ ...draft, weeklyVerseRef: e.target.value })}
                        placeholder="1 Corinthians 1:23–24"
                        className="w-full px-3.5 py-2.5 text-sm border border-[#D4C9BA] focus:border-[#A07850] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="cfg-cottage-host" className="block text-xs font-semibold text-[#231F1D] mb-1">
                      Wednesday Cottage Meeting Host Note
                    </label>
                    <textarea
                      id="cfg-cottage-host"
                      rows={2}
                      maxLength={320}
                      value={draft.cottageHostNote || ''}
                      onChange={(e) => setDraft({ ...draft, cottageHostNote: e.target.value })}
                      placeholder="This Wednesday at 7:00 PM at ..."
                      className="w-full px-3.5 py-2.5 text-sm border border-[#D4C9BA] focus:border-[#A07850] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="cfg-church-notice" className="block text-xs font-semibold text-[#231F1D] mb-1">
                      Congregation Noticeboard Announcement
                    </label>
                    <textarea
                      id="cfg-church-notice"
                      rows={2}
                      maxLength={600}
                      value={draft.churchNotice || ''}
                      onChange={(e) => setDraft({ ...draft, churchNotice: e.target.value })}
                      placeholder="Weekly announcements for all church families..."
                      className="w-full px-3.5 py-2.5 text-sm border border-[#D4C9BA] focus:border-[#A07850] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {tab === 'services' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-[#4A433E]">
                    Manage your weekly worship and prayer times displayed in the schedule section.
                  </p>
                  <button
                    type="button"
                    onClick={handleAddService}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-white bg-[#A07850] hover:bg-[#85613E] rounded-full cursor-pointer shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Add Service</span>
                  </button>
                </div>

                <div className="space-y-4">
                  {draft.services.map((svc, idx) => (
                    <div
                      key={svc.id}
                      className="p-4 border border-[#E5DFD6] bg-[#F7F5F1] space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#85613E]">
                          Service {idx + 1}
                        </span>
                        {draft.services.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveService(svc.id)}
                            aria-label={`Remove service ${svc.time}`}
                            className="text-xs text-red-700 hover:text-red-900 inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Remove</span>
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-[11px] font-semibold text-[#4A433E] mb-1">
                            Time
                          </label>
                          <input
                            type="text"
                            value={svc.time}
                            onChange={(e) => {
                              const updated = draft.services.map((item) =>
                                item.id === svc.id ? { ...item, time: e.target.value } : item
                              );
                              setDraft({ ...draft, services: updated });
                            }}
                            className="w-full px-3 py-2 text-sm bg-white border border-[#D4C9BA]"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-[#4A433E] mb-1">
                            Service Name
                          </label>
                          <input
                            type="text"
                            value={svc.title}
                            onChange={(e) => {
                              const updated = draft.services.map((item) =>
                                item.id === svc.id ? { ...item, title: e.target.value } : item
                              );
                              setDraft({ ...draft, services: updated });
                            }}
                            className="w-full px-3 py-2 text-sm bg-white border border-[#D4C9BA]"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-[#4A433E] mb-1">
                            Frequency
                          </label>
                          <input
                            type="text"
                            value={svc.duration}
                            onChange={(e) => {
                              const updated = draft.services.map((item) =>
                                item.id === svc.id ? { ...item, duration: e.target.value } : item
                              );
                              setDraft({ ...draft, services: updated });
                            }}
                            className="w-full px-3 py-2 text-sm bg-white border border-[#D4C9BA]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-[#4A433E] mb-1">
                          Notes
                        </label>
                        <input
                          type="text"
                          value={svc.notes || ''}
                          onChange={(e) => {
                            const updated = draft.services.map((item) =>
                              item.id === svc.id ? { ...item, notes: e.target.value } : item
                            );
                            setDraft({ ...draft, services: updated });
                          }}
                          className="w-full px-3 py-2 text-sm bg-white border border-[#D4C9BA]"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'committee' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm text-[#4A433E]">
                    Manage Church Committee Members shown below Pastoral Leadership.
                  </p>
                  <button
                    type="button"
                    onClick={handleAddCommitteeMember}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-white bg-[#A07850] hover:bg-[#85613E] rounded-full cursor-pointer shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Add Member</span>
                  </button>
                </div>

                {errors.committee && (
                  <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-3 py-2">
                    {errors.committee}
                  </p>
                )}

                {draft.committeeMembers.length === 0 ? (
                  <div className="p-6 border border-[#E5DFD6] bg-[#F7F5F1] text-center space-y-2">
                    <p className="text-sm text-[#4A433E]">
                      No committee members in this list yet. Click Add Member to create one.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {draft.committeeMembers.map((member, idx) => (
                      <div
                        key={member.id}
                        className="p-4 border border-[#E5DFD6] bg-[#F7F5F1] space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#85613E]">
                            Member {idx + 1}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleMoveCommitteeMember(idx, -1)}
                              disabled={idx === 0}
                              aria-label={`Move committee member ${idx + 1} up`}
                              className="p-1 text-[#6D635B] hover:text-[#231F1D] disabled:opacity-35 cursor-pointer"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMoveCommitteeMember(idx, 1)}
                              disabled={idx === draft.committeeMembers.length - 1}
                              aria-label={`Move committee member ${idx + 1} down`}
                              className="p-1 text-[#6D635B] hover:text-[#231F1D] disabled:opacity-35 cursor-pointer"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveCommitteeMember(member.id)}
                              aria-label={`Remove ${member.name || `member ${idx + 1}`}`}
                              className="text-xs text-red-700 hover:text-red-900 inline-flex items-center gap-1 ml-2 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Remove</span>
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label
                              htmlFor={`cm-name-${member.id}`}
                              className="block text-[11px] font-semibold text-[#4A433E] mb-1"
                            >
                              Name (English) *
                            </label>
                            <input
                              id={`cm-name-${member.id}`}
                              type="text"
                              value={member.name}
                              placeholder="e.g., Br. George Kunnath"
                              onChange={(e) => {
                                const updated = draft.committeeMembers.map((item) =>
                                  item.id === member.id
                                    ? { ...item, name: e.target.value }
                                    : item
                                );
                                setDraft({ ...draft, committeeMembers: updated });
                              }}
                              className="w-full px-3 py-2 text-sm bg-white border border-[#D4C9BA]"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor={`cm-ml-${member.id}`}
                              className="block text-[11px] font-semibold text-[#4A433E] mb-1"
                            >
                              Malayalam Name (Optional)
                            </label>
                            <input
                              id={`cm-ml-${member.id}`}
                              type="text"
                              value={member.nameMalayalam || ''}
                              placeholder="e.g., ജോർജ്ജ് കുന്നത്ത്"
                              onChange={(e) => {
                                const updated = draft.committeeMembers.map((item) =>
                                  item.id === member.id
                                    ? { ...item, nameMalayalam: e.target.value }
                                    : item
                                );
                                setDraft({ ...draft, committeeMembers: updated });
                              }}
                              className="w-full px-3 py-2 text-sm bg-white border border-[#D4C9BA]"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div>
                            <label
                              htmlFor={`cm-role-${member.id}`}
                              className="block text-[11px] font-semibold text-[#4A433E] mb-1"
                            >
                              Role / Position *
                            </label>
                            <input
                              id={`cm-role-${member.id}`}
                              type="text"
                              value={member.role}
                              placeholder="e.g., Secretary"
                              onChange={(e) => {
                                const updated = draft.committeeMembers.map((item) =>
                                  item.id === member.id
                                    ? { ...item, role: e.target.value }
                                    : item
                                );
                                setDraft({ ...draft, committeeMembers: updated });
                              }}
                              className="w-full px-3 py-2 text-sm bg-white border border-[#D4C9BA]"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor={`cm-term-${member.id}`}
                              className="block text-[11px] font-semibold text-[#4A433E] mb-1"
                            >
                              Term (Optional)
                            </label>
                            <input
                              id={`cm-term-${member.id}`}
                              type="text"
                              value={member.term || ''}
                              placeholder="e.g., 2026 – 2027"
                              onChange={(e) => {
                                const updated = draft.committeeMembers.map((item) =>
                                  item.id === member.id
                                    ? { ...item, term: e.target.value }
                                    : item
                                );
                                setDraft({ ...draft, committeeMembers: updated });
                              }}
                              className="w-full px-3 py-2 text-sm bg-white border border-[#D4C9BA]"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor={`cm-phone-${member.id}`}
                              className="block text-[11px] font-semibold text-[#4A433E] mb-1"
                            >
                              Contact Number (Optional)
                            </label>
                            <input
                              id={`cm-phone-${member.id}`}
                              type="text"
                              value={member.phone || ''}
                              placeholder="Optional phone"
                              onChange={(e) => {
                                const updated = draft.committeeMembers.map((item) =>
                                  item.id === member.id
                                    ? { ...item, phone: e.target.value }
                                    : item
                                );
                                setDraft({ ...draft, committeeMembers: updated });
                              }}
                              className="w-full px-3 py-2 text-sm bg-white border border-[#D4C9BA]"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'events' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm text-[#4A433E]">
                    Weekly &amp; monthly recurring gatherings update their dates automatically after each event. Use <strong>Add Event</strong> for special one-time events.
                  </p>
                  <button
                    type="button"
                    onClick={handleAddEvent}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-white bg-[#A07850] hover:bg-[#85613E] rounded-full cursor-pointer shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Add Event</span>
                  </button>
                </div>

                <div className="space-y-4">
                  {draft.events.map((evt) => {
                    const recurrence = getEventRecurrence(evt);
                    const encodedRecurrence = encodeRecurrenceOption(recurrence);
                    const resolvedDate = resolveEventNextDate(evt);
                    const resolvedDisplay = formatDisplayDate(resolvedDate);
                    const standardOptions = [
                      { value: 'once', label: 'Special / One-time Date' },
                      { value: 'weekly:0', label: 'Every Sunday (Auto-updates)' },
                      { value: 'weekly:1', label: 'Every Monday (Auto-updates)' },
                      { value: 'weekly:2', label: 'Every Tuesday (Auto-updates)' },
                      { value: 'weekly:3', label: 'Every Wednesday (Auto-updates)' },
                      { value: 'weekly:4', label: 'Every Thursday (Auto-updates)' },
                      { value: 'weekly:5', label: 'Every Friday (Auto-updates)' },
                      { value: 'weekly:6', label: 'Every Saturday (Auto-updates)' },
                      { value: 'monthly-nth:0:1', label: '1st Sunday of Month' },
                      { value: 'monthly-nth:0:2', label: '2nd Sunday of Month' },
                      { value: 'monthly-nth:0:3', label: '3rd Sunday of Month' },
                      { value: 'monthly-nth:0:4', label: '4th Sunday of Month' },
                      { value: 'monthly-nth:0:-1', label: 'Last Sunday of Month' },
                    ];
                    const hasMatchingOption = standardOptions.some(
                      (opt) => opt.value === encodedRecurrence
                    );

                    return (
                      <div
                        key={evt.id}
                        className="p-4 border border-[#E5DFD6] bg-[#F7F5F1] space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <input
                            type="text"
                            aria-label="Event title"
                            value={evt.title}
                            onChange={(e) => {
                              const updated = draft.events.map((item) =>
                                item.id === evt.id ? { ...item, title: e.target.value } : item
                              );
                              setDraft({ ...draft, events: updated });
                            }}
                            className="flex-1 mr-3 px-3 py-1.5 text-sm font-semibold bg-white border border-[#D4C9BA]"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setDraft({
                                ...draft,
                                events: draft.events.filter((item) => item.id !== evt.id),
                              })
                            }
                            aria-label={`Delete ${evt.title}`}
                            className="text-xs text-red-700 hover:text-red-900 inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Remove</span>
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label
                              htmlFor={`evt-schedule-${evt.id}`}
                              className="block text-[11px] font-semibold text-[#4A433E] mb-1"
                            >
                              Schedule Rule
                            </label>
                            <select
                              id={`evt-schedule-${evt.id}`}
                              aria-label="Event schedule"
                              value={encodedRecurrence}
                              onChange={(e) => {
                                const nextRecurrence = decodeRecurrenceOption(e.target.value);
                                const updated = draft.events.map((item) => {
                                  if (item.id !== evt.id) return item;
                                  const nextDate = resolveEventNextDate({
                                    ...item,
                                    recurrence: nextRecurrence,
                                  });
                                  return {
                                    ...item,
                                    recurrence: nextRecurrence,
                                    date: nextDate,
                                  };
                                });
                                setDraft({ ...draft, events: updated });
                              }}
                              className="w-full px-3 py-2 text-sm bg-white border border-[#D4C9BA]"
                            >
                              {!hasMatchingOption && (
                                <option value={encodedRecurrence}>Custom Recurring Rule</option>
                              )}
                              {standardOptions.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {opt.label}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label
                              htmlFor={`evt-category-${evt.id}`}
                              className="block text-[11px] font-semibold text-[#4A433E] mb-1"
                            >
                              Category
                            </label>
                            <select
                              id={`evt-category-${evt.id}`}
                              aria-label="Event category"
                              value={evt.category}
                              onChange={(e) => {
                                const category = e.target.value as ChurchEvent['category'];
                                const updated = draft.events.map((item) =>
                                  item.id === evt.id ? { ...item, category } : item
                                );
                                setDraft({ ...draft, events: updated });
                              }}
                              className="w-full px-3 py-2 text-sm bg-white border border-[#D4C9BA]"
                            >
                              <option value="Worship">Worship</option>
                              <option value="Study">Study</option>
                              <option value="Fellowship">Fellowship</option>
                              <option value="Outreach">Outreach</option>
                            </select>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div>
                            <label
                              htmlFor={`evt-date-${evt.id}`}
                              className="block text-[11px] font-semibold text-[#4A433E] mb-1"
                            >
                              {recurrence.type === 'once' ? 'Special Event Date' : 'Next Upcoming Date'}
                            </label>
                            {recurrence.type === 'once' ? (
                              <input
                                id={`evt-date-${evt.id}`}
                                type="date"
                                aria-label="Event date"
                                value={evt.date}
                                onChange={(e) => {
                                  const updated = draft.events.map((item) =>
                                    item.id === evt.id ? { ...item, date: e.target.value } : item
                                  );
                                  setDraft({ ...draft, events: updated });
                                }}
                                className="w-full px-3 py-2 text-sm bg-white border border-[#D4C9BA] tabular-nums"
                              />
                            ) : (
                              <div
                                id={`evt-date-${evt.id}`}
                                className="px-3 py-2 text-xs bg-white/80 border border-[#E5DFD6] text-[#231F1D] tabular-nums"
                              >
                                <span className="font-semibold block">{resolvedDisplay.fullFormatted}</span>
                                <span className="text-[11px] text-[#85613E]">
                                  Auto-updates after event
                                </span>
                              </div>
                            )}
                          </div>

                          <div>
                            <label
                              htmlFor={`evt-time-${evt.id}`}
                              className="block text-[11px] font-semibold text-[#4A433E] mb-1"
                            >
                              Time (IST)
                            </label>
                            <input
                              id={`evt-time-${evt.id}`}
                              type="text"
                              aria-label="Event time"
                              value={evt.time}
                              onChange={(e) => {
                                const updated = draft.events.map((item) =>
                                  item.id === evt.id ? { ...item, time: e.target.value } : item
                                );
                                setDraft({ ...draft, events: updated });
                              }}
                              className="w-full px-3 py-2 text-sm bg-white border border-[#D4C9BA]"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor={`evt-loc-${evt.id}`}
                              className="block text-[11px] font-semibold text-[#4A433E] mb-1"
                            >
                              Location
                            </label>
                            <input
                              id={`evt-loc-${evt.id}`}
                              type="text"
                              aria-label="Event location"
                              value={evt.location}
                              onChange={(e) => {
                                const updated = draft.events.map((item) =>
                                  item.id === evt.id ? { ...item, location: e.target.value } : item
                                );
                                setDraft({ ...draft, events: updated });
                              }}
                              className="w-full px-3 py-2 text-sm bg-white border border-[#D4C9BA]"
                            />
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor={`evt-desc-${evt.id}`}
                            className="block text-[11px] font-semibold text-[#4A433E] mb-1"
                          >
                            Description
                          </label>
                          <input
                            id={`evt-desc-${evt.id}`}
                            type="text"
                            aria-label="Event description"
                            value={evt.description}
                            onChange={(e) => {
                              const updated = draft.events.map((item) =>
                                item.id === evt.id ? { ...item, description: e.target.value } : item
                              );
                              setDraft({ ...draft, events: updated });
                            }}
                            className="w-full px-3 py-2 text-sm bg-white border border-[#D4C9BA]"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {tab === 'contact' && (
              <div className="space-y-4">
                <div>
                  <label htmlFor="cfg-address" className="block text-xs font-semibold text-[#231F1D] mb-1">
                    Street Address *
                  </label>
                  <input
                    id="cfg-address"
                    type="text"
                    value={draft.address}
                    onChange={(e) => setDraft({ ...draft, address: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#D4C9BA] focus:border-[#A07850] focus:outline-none"
                  />
                  {errors.address && (
                    <p className="mt-1 text-xs text-red-700">{errors.address}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="cfg-maps-url" className="block text-xs font-semibold text-[#231F1D] mb-1">
                    Google Maps Location URL
                  </label>
                  <input
                    id="cfg-maps-url"
                    type="url"
                    value={draft.mapsQuery}
                    onChange={(e) => setDraft({ ...draft, mapsQuery: e.target.value })}
                    placeholder="https://www.google.com/maps/search/?api=1&query=11.671218,76.177489"
                    className="w-full px-3.5 py-2.5 text-sm border border-[#D4C9BA] focus:border-[#A07850] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="cfg-phone" className="block text-xs font-semibold text-[#231F1D] mb-1">
                      Pastor Phone *
                    </label>
                    <input
                      id="cfg-phone"
                      type="text"
                      value={draft.phone}
                      onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm border border-[#D4C9BA] focus:border-[#A07850] focus:outline-none"
                    />
                    {errors.phone && (
                      <p className="mt-1 text-xs text-red-700">{errors.phone}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="cfg-email" className="block text-xs font-semibold text-[#231F1D] mb-1">
                      Church Email (Receives Form Submissions) *
                    </label>
                    <input
                      id="cfg-email"
                      type="email"
                      value={draft.email}
                      onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm border border-[#D4C9BA] focus:border-[#A07850] focus:outline-none"
                    />
                    {errors.email && (
                      <p className="mt-1 text-xs text-red-700">{errors.email}</p>
                    )}
                  </div>
                </div>

                {/* Directory Privacy Controls */}
                <div className="p-4 bg-[#F7F5F1] border border-[#E5DFD6] space-y-3">
                  <div className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-[#85613E]" aria-hidden="true" />
                    <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#231F1D]">
                      Family Directory Privacy
                    </h3>
                  </div>

                  <div className="flex items-center gap-3">
                    <input
                      id="cfg-dir-privacy"
                      type="checkbox"
                      checked={draft.directoryPrivacyEnabled !== false}
                      onChange={(e) =>
                        setDraft({ ...draft, directoryPrivacyEnabled: e.target.checked })
                      }
                      className="w-4 h-4 accent-[#A07850]"
                    />
                    <label htmlFor="cfg-dir-privacy" className="text-sm text-[#4A433E]">
                      Require member passcode to view family phone numbers & registry sheet (Pastor phones remain public)
                    </label>
                  </div>

                  <div>
                    <label htmlFor="cfg-dir-passcode" className="block text-xs font-semibold text-[#231F1D] mb-1">
                      Change Member Passcode (Leave blank to keep current)
                    </label>
                    <input
                      id="cfg-dir-passcode"
                      type="password"
                      autoComplete="new-password"
                      value={newPasscode}
                      onChange={(e) => setNewPasscode(e.target.value)}
                      placeholder="Enter a new member passcode (min. 6 characters)"
                      className="w-full px-3.5 py-2 text-sm bg-white border border-[#D4C9BA] focus:border-[#A07850] focus:outline-none"
                    />
                    {errors.passcode && (
                      <p className="mt-1 text-xs text-red-700">{errors.passcode}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="cfg-stream" className="block text-xs font-semibold text-[#231F1D] mb-1">
                    Livestream Schedule
                  </label>
                  <input
                    id="cfg-stream"
                    type="text"
                    value={draft.livestreamSchedule}
                    onChange={(e) =>
                      setDraft({ ...draft, livestreamSchedule: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 text-sm border border-[#D4C9BA] focus:border-[#A07850] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="cfg-giving" className="block text-xs font-semibold text-[#231F1D] mb-1">
                    Giving &amp; Stewardship Message
                  </label>
                  <textarea
                    id="cfg-giving"
                    rows={3}
                    value={draft.givingNote}
                    onChange={(e) => setDraft({ ...draft, givingNote: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#D4C9BA] focus:border-[#A07850] focus:outline-none"
                  />
                </div>

                {/* Official Bank / UPI Details */}
                <div className="p-4 bg-[#F7F5F1] border border-[#E5DFD6] space-y-3">
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#231F1D]">
                      Official Bank &amp; UPI Details (Optional)
                    </h3>
                    <p className="mt-1 text-xs text-[#6D635B]">
                      Leave blank if you prefer members to contact the Pastor or Church Treasurer directly for account/UPI details.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="cfg-bank-holder" className="block text-[11px] font-semibold text-[#4A433E] mb-1">
                        Account Holder Name
                      </label>
                      <input
                        id="cfg-bank-holder"
                        type="text"
                        value={draft.givingAccountName || ''}
                        onChange={(e) =>
                          setDraft({ ...draft, givingAccountName: e.target.value })
                        }
                        placeholder="e.g., Malankara Christian Church Athinilam"
                        className="w-full px-3 py-2 text-sm bg-white border border-[#D4C9BA]"
                      />
                    </div>
                    <div>
                      <label htmlFor="cfg-bank-name" className="block text-[11px] font-semibold text-[#4A433E] mb-1">
                        Bank &amp; Branch
                      </label>
                      <input
                        id="cfg-bank-name"
                        type="text"
                        value={draft.givingBankName || ''}
                        onChange={(e) =>
                          setDraft({ ...draft, givingBankName: e.target.value })
                        }
                        placeholder="e.g., State Bank of India, Kenichira"
                        className="w-full px-3 py-2 text-sm bg-white border border-[#D4C9BA]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label htmlFor="cfg-bank-acc" className="block text-[11px] font-semibold text-[#4A433E] mb-1">
                        Account Number
                      </label>
                      <input
                        id="cfg-bank-acc"
                        type="text"
                        value={draft.givingAccountNumber || ''}
                        onChange={(e) =>
                          setDraft({ ...draft, givingAccountNumber: e.target.value })
                        }
                        placeholder="Optional account no."
                        className="w-full px-3 py-2 text-sm bg-white border border-[#D4C9BA] tabular-nums"
                      />
                    </div>
                    <div>
                      <label htmlFor="cfg-bank-ifsc" className="block text-[11px] font-semibold text-[#4A433E] mb-1">
                        IFSC Code
                      </label>
                      <input
                        id="cfg-bank-ifsc"
                        type="text"
                        value={draft.givingIfsc || ''}
                        onChange={(e) =>
                          setDraft({ ...draft, givingIfsc: e.target.value })
                        }
                        placeholder="e.g., SBIN0001234"
                        className="w-full px-3 py-2 text-sm bg-white border border-[#D4C9BA] uppercase tabular-nums"
                      />
                    </div>
                    <div>
                      <label htmlFor="cfg-upi-id" className="block text-[11px] font-semibold text-[#4A433E] mb-1">
                        Official Church UPI ID
                      </label>
                      <input
                        id="cfg-upi-id"
                        type="text"
                        value={draft.givingUpiId || ''}
                        onChange={(e) =>
                          setDraft({ ...draft, givingUpiId: e.target.value })
                        }
                        placeholder="Optional UPI ID"
                        className="w-full px-3 py-2 text-sm bg-white border border-[#D4C9BA]"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Footer Actions inside Form */}
            <div className="pt-4 border-t border-[#EAE5DD] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onReset}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6D635B] hover:text-[#231F1D] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reset Default</span>
                </button>

                <button
                  type="button"
                  onClick={handleExportJson}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6D635B] hover:text-[#231F1D] cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Export JSON</span>
                </button>
              </div>

              <div className="flex items-center gap-3">
                {savedMessage && (
                  <span className="text-xs font-medium text-[#85613E]">
                    {savedMessage}
                  </span>
                )}
                <button
                  type="submit"
                  disabled={saving}
                  className="px-7 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white bg-[#A07850] hover:bg-[#85613E] disabled:opacity-60 rounded-full transition-colors cursor-pointer"
                >
                  {saving ? 'Saving...' : 'Publish Church Info'}
                </button>
              </div>
            </div>
          </form>
        )}
          </>
        )}
      </div>
    </div>
  );
};
