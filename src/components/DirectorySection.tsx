import React, { useEffect, useState } from 'react';
import { ArrowLeft, Phone, Search, FileText, X, Lock, Unlock, ShieldCheck } from 'lucide-react';
import { FamilyMember } from '../types/church';
import { CHURCH_IMAGES } from '../data/defaultChurch';
import {
  DIRECTORY_UNLOCK_SESSION_KEY,
  filterFamilies,
  getPasscodeLockoutRemainingSeconds,
  PASSCODE_ATTEMPT_SESSION_KEY,
  PASSCODE_MAX_ATTEMPTS,
  PasscodeAttemptState,
  recordPasscodeAttemptFailure,
  verifyMemberPasscode,
} from '../utils/churchLogic';
import { LiquidMetalButton } from './ui/liquid-metal-button';

interface DirectorySectionProps {
  churchName: string;
  malayalamName: string;
  pastorName: string;
  pastorPhones: string[];
  families: FamilyMember[];
  privacyEnabled?: boolean;
  passcodeHash?: string;
  isAdminSignedIn?: boolean;
  embedded?: boolean;
  defaultExpanded?: boolean;
  onBackHome?: () => void;
}

export const DirectorySection: React.FC<DirectorySectionProps> = ({
  churchName,
  malayalamName,
  pastorName,
  pastorPhones,
  families,
  privacyEnabled = true,
  passcodeHash,
  isAdminSignedIn = false,
  embedded = false,
  defaultExpanded = false,
  onBackHome,
}) => {
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'All' | 'Pastor'>('All');
  const [showAll, setShowAll] = useState(defaultExpanded);
  const [sheetOpen, setSheetOpen] = useState(false);

  const [sessionUnlocked, setSessionUnlocked] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(DIRECTORY_UNLOCK_SESSION_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [passcodeInput, setPasscodeInput] = useState('');
  const [passcodeError, setPasscodeError] = useState('');
  const [checkingPasscode, setCheckingPasscode] = useState(false);
  const [attemptState, setAttemptState] = useState<PasscodeAttemptState>(() => {
    try {
      const saved = sessionStorage.getItem(PASSCODE_ATTEMPT_SESSION_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<PasscodeAttemptState>;
        if (
          typeof parsed.failedCount === 'number' &&
          typeof parsed.lockedUntilMs === 'number'
        ) {
          return {
            failedCount: parsed.failedCount,
            lockedUntilMs: parsed.lockedUntilMs,
          };
        }
      }
    } catch {
      // Ignore sessionStorage read restriction
    }
    return { failedCount: 0, lockedUntilMs: 0 };
  });

  const contactsVisible = !privacyEnabled || isAdminSignedIn || sessionUnlocked;

  const INITIAL_VISIBLE = 6;
  const filtered = filterFamilies(families, query, roleFilter, contactsVisible);
  const isSearching = query.trim().length > 0 || roleFilter !== 'All';
  const displayed = isSearching || showAll ? filtered : filtered.slice(0, INITIAL_VISIBLE);

  const persistAttemptState = (next: PasscodeAttemptState) => {
    setAttemptState(next);
    try {
      if (next.failedCount === 0 && next.lockedUntilMs === 0) {
        sessionStorage.removeItem(PASSCODE_ATTEMPT_SESSION_KEY);
      } else {
        sessionStorage.setItem(PASSCODE_ATTEMPT_SESSION_KEY, JSON.stringify(next));
      }
    } catch {
      // Ignore sessionStorage restriction
    }
  };

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    const lockoutSeconds = getPasscodeLockoutRemainingSeconds(attemptState);
    if (lockoutSeconds > 0) {
      const mins = Math.ceil(lockoutSeconds / 60);
      setPasscodeError(
        `Too many incorrect attempts. Please wait about ${mins} minute${mins === 1 ? '' : 's'} before trying again.`
      );
      return;
    }

    if (!passcodeInput.trim()) {
      setPasscodeError('Enter member passcode to view phone numbers.');
      return;
    }
    setCheckingPasscode(true);
    setPasscodeError('');
    const ok = await verifyMemberPasscode(passcodeInput, passcodeHash);
    setCheckingPasscode(false);

    if (!ok) {
      const nextState = recordPasscodeAttemptFailure(attemptState);
      persistAttemptState(nextState);
      const lockedSecs = getPasscodeLockoutRemainingSeconds(nextState);
      if (lockedSecs > 0) {
        setPasscodeError(
          `Too many incorrect attempts (${PASSCODE_MAX_ATTEMPTS} max). Please wait 5 minutes or contact Pr. Jose CM.`
        );
      } else {
        const remaining = PASSCODE_MAX_ATTEMPTS - nextState.failedCount;
        setPasscodeError(
          `Incorrect member passcode (${remaining} attempt${remaining === 1 ? '' : 's'} remaining). Contact Pr. Jose CM if needed.`
        );
      }
      return;
    }

    persistAttemptState({ failedCount: 0, lockedUntilMs: 0 });
    setSessionUnlocked(true);
    setPasscodeInput('');
    try {
      sessionStorage.setItem(DIRECTORY_UNLOCK_SESSION_KEY, 'true');
    } catch {
      // Ignore sessionStorage restriction
    }
  };

  const handleLock = () => {
    setSessionUnlocked(false);
    setSheetOpen(false);
    try {
      sessionStorage.removeItem(DIRECTORY_UNLOCK_SESSION_KEY);
    } catch {
      // Ignore sessionStorage restriction
    }
  };

  useEffect(() => {
    if (!(sheetOpen && contactsVisible)) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSheetOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [sheetOpen, contactsVisible]);

  const WrapperTag = embedded ? 'div' : 'section';
  const HeadingTag = onBackHome ? 'h1' : 'h2';
  const wrapperProps = embedded
    ? {
        id: 'directory',
        className: 'bg-[#F7F5F1] border border-[#E5DDD0] rounded-2xl p-5 sm:p-6',
      }
    : {
        id: 'directory',
        className: onBackHome
          ? 'bg-transparent pt-28 lg:pt-32 pb-20 lg:pb-24 min-h-[75vh]'
          : 'bg-transparent pt-12 lg:pt-16 pb-20 lg:pb-24',
      };

  return (
    <WrapperTag {...wrapperProps}>
      <div className={embedded ? '' : 'max-w-6xl mx-auto px-6 lg:px-10'}>
        {!embedded && onBackHome && (
          <div className="mb-6">
            <LiquidMetalButton size="sm" onClick={onBackHome}>
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Back to Church Home</span>
            </LiquidMetalButton>
          </div>
        )}

        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 mb-6">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[#85613E] font-medium mb-1.5">
              {malayalamName} · {families.length} Church Households
            </p>
            {!embedded && (
              <HeadingTag className="font-serif text-3xl sm:text-4xl lg:text-[42px] leading-[1.15] font-normal text-[#231F1D]">
                Church Members & Family Directory
              </HeadingTag>
            )}
            <p className="mt-1 text-base md:text-sm text-[#4A433E]">
              Shepherded by <strong className="font-semibold text-[#231F1D]">{pastorName}</strong>
              <span aria-hidden="true" className="mx-2 text-[#B8AA99]">·</span>
              <span className="tabular-nums inline-flex flex-wrap items-center gap-x-1.5">
                {pastorPhones.map((ph, idx) => (
                  <React.Fragment key={ph}>
                    {idx > 0 && <span aria-hidden="true">,</span>}
                    <a
                      href={`tel:${ph}`}
                      className="inline-flex items-center min-h-[44px] md:min-h-0 underline decoration-[#C7B9A5] underline-offset-4 hover:text-[#85613E]"
                    >
                      {ph}
                    </a>
                  </React.Fragment>
                ))}
              </span>
            </p>
          </div>

          {contactsVisible ? (
            <LiquidMetalButton
              size="sm"
              onClick={() => setSheetOpen(true)}
              className="self-start lg:self-end"
            >
              <FileText className="w-3.5 h-3.5 text-[#D8B48A]" aria-hidden="true" />
              <span>View Original Registry Sheet</span>
            </LiquidMetalButton>
          ) : (
            <span className="self-start lg:self-end inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#6D635B] bg-white border border-[#E5DDD0] rounded-full shadow-xs">
              <Lock className="w-3.5 h-3.5 text-[#85613E]" aria-hidden="true" />
              <span>Registry Sheet Protected</span>
            </span>
          )}
        </div>

        {/* Member Privacy Lock / Unlock Bar */}
        {privacyEnabled && (
          <div className="mb-5 px-5 py-3.5 bg-white border border-[#E5DDD0] rounded-2xl shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex items-start sm:items-center gap-2.5 text-sm md:text-xs text-[#4A433E]">
              {contactsVisible ? (
                <ShieldCheck className="w-4 h-4 text-[#85613E] shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
              ) : (
                <Lock className="w-4 h-4 text-[#85613E] shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
              )}
              <span>
                {contactsVisible
                  ? isAdminSignedIn
                    ? 'Member phone numbers and registry sheet are unlocked for signed-in church leadership.'
                    : 'Member phone numbers and registry sheet are unlocked for this session.'
                  : 'Member phone numbers and the registry sheet are protected for family privacy. Enter the church member passcode to view contact numbers.'}
              </span>
            </div>

            {contactsVisible ? (
              !isAdminSignedIn && (
                <LiquidMetalButton
                  size="sm"
                  onClick={handleLock}
                  className="self-start lg:self-auto"
                >
                  <Lock className="w-3 h-3 text-[#D8B48A]" aria-hidden="true" />
                  <span>Lock Contacts</span>
                </LiquidMetalButton>
              )
            ) : (
              <form onSubmit={handleUnlock} className="flex flex-col items-stretch sm:items-start lg:items-end gap-1.5 shrink-0 w-full sm:w-auto">
                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                  <label htmlFor="directory-passcode" className="sr-only">
                    Member Passcode
                  </label>
                  <input
                    id="directory-passcode"
                    type="password"
                    autoComplete="off"
                    value={passcodeInput}
                    onChange={(e) => {
                      setPasscodeInput(e.target.value);
                      if (passcodeError) setPasscodeError('');
                    }}
                    placeholder="Member passcode"
                    className="w-full sm:w-44 min-h-[44px] md:min-h-0 px-3.5 py-2 text-base md:text-xs bg-[#F7F5F1] border border-[#D4C9BA] focus:border-[#A07850] focus:outline-none rounded-xl"
                  />
                  <LiquidMetalButton
                    type="submit"
                    size="sm"
                    disabled={checkingPasscode}
                  >
                    <Unlock className="w-3 h-3 text-[#D8B48A]" aria-hidden="true" />
                    <span>{checkingPasscode ? 'Checking...' : 'Unlock Contacts'}</span>
                  </LiquidMetalButton>
                </div>
                {passcodeError && (
                  <p className="text-xs text-red-700">{passcodeError}</p>
                )}
              </form>
            )}
          </div>
        )}

        {/* Search & Filter Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div className="relative flex-1 max-w-md">
            <label htmlFor="directory-search" className="sr-only">
              Search church families by name, Malayalam name, or family number
            </label>
            <Search
              className="w-4 h-4 text-[#6D635B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="directory-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                contactsVisible
                  ? 'Search name, Malayalam, family # or phone...'
                  : 'Search family name, Malayalam, or family #...'
              }
              className="w-full min-h-[44px] md:min-h-0 pl-10 pr-4 py-2.5 text-base md:text-sm bg-white border border-[#D4C9BA] focus:border-[#A07850] focus:outline-none rounded-xl shadow-xs"
            />
          </div>

          <div
            role="tablist"
            aria-label="Filter directory entries"
            className="inline-flex flex-wrap items-center gap-1 p-1.5 bg-white border border-[#E5DDD0] rounded-2xl shadow-xs self-start"
          >
            {(
              [
                { id: 'All', label: `All Families (${families.length})` },
                { id: 'Pastor', label: 'Pastors (2)' },
              ] as const
            ).map((tab) => {
              const active = roleFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setRoleFilter(tab.id)}
                  className={`min-h-[44px] md:min-h-0 px-4 py-1.5 text-sm md:text-xs font-medium rounded-xl transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A07850] ${
                    active
                      ? 'bg-[#231F1D] text-white shadow-xs'
                      : 'text-[#6D635B] hover:text-[#231F1D] hover:bg-[#FAF7F2]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Directory Grid */}
        {displayed.length === 0 ? (
          <div className="py-10 px-6 text-center bg-white border border-[#E5DDD0] rounded-3xl shadow-xs">
            <p className="font-serif text-2xl text-[#231F1D]">No matching family found</p>
            <p className="mt-1.5 text-base md:text-sm text-[#6D635B]">
              Try searching by surname (e.g., Punnassery, Mattathil, Kunnath) or family number.
            </p>
            <div className="mt-4">
              <LiquidMetalButton
                size="sm"
                onClick={() => {
                  setQuery('');
                  setRoleFilter('All');
                }}
                label="Clear Search"
              />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {displayed.map((member) => (
              <article
                key={member.id}
                className="relative overflow-hidden rounded-2xl bg-white border border-[#E5DDD0] px-4 py-3.5 flex flex-col justify-between gap-2 card-modern"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] uppercase tracking-[0.12em] text-[#85613E] font-semibold tabular-nums">
                        #{String(member.id).padStart(2, '0')}
                      </span>
                      {member.role === 'Pastor' && (
                        <span className="text-[10px] uppercase tracking-[0.1em] text-[#85613E] font-semibold">
                          · Pastor
                        </span>
                      )}
                    </div>
                    <h3 className="mt-0.5 font-sans text-[15px] font-semibold text-[#231F1D] leading-snug truncate">
                      {member.nameMalayalam}
                    </h3>
                    <p className="text-xs text-[#6D635B] truncate">{member.nameEnglish}</p>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#F0ECE4] flex flex-wrap items-center gap-x-4 gap-y-1 text-sm md:text-xs text-[#231F1D] tabular-nums">
                  {contactsVisible ? (
                    member.phones.map((phone) => (
                      <a
                        key={phone}
                        href={`tel:${phone}`}
                        className="inline-flex items-center gap-1.5 min-h-[44px] md:min-h-0 hover:text-[#85613E] transition-colors"
                      >
                        <Phone className="w-3.5 h-3.5 md:w-3 md:h-3 text-[#A07850]" aria-hidden="true" />
                        <span>{phone}</span>
                      </a>
                    ))
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-[#6D635B]">
                      <Lock className="w-3 h-3 text-[#A07850]" aria-hidden="true" />
                      <span>Member contact protected</span>
                    </span>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Expand / Collapse All 35 Families */}
        {!isSearching && filtered.length > INITIAL_VISIBLE && (
          <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
            <span className="text-xs text-[#6D635B] tabular-nums">
              Showing {displayed.length} of {filtered.length} families
            </span>
            <LiquidMetalButton onClick={() => setShowAll((prev) => !prev)}>
              <span>
                {showAll
                  ? 'Show Fewer Families'
                  : `View All ${filtered.length} Church Families`}
              </span>
            </LiquidMetalButton>
          </div>
        )}
      </div>

      {/* Original Registry Sheet Modal (Only accessible when unlocked) */}
      {sheetOpen && contactsVisible && (
        <div
          className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/70 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="registry-sheet-title"
          onClick={() => setSheetOpen(false)}
        >
          <div
            className="relative w-full max-w-3xl bg-white border border-[#E5DDD0] rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[92dvh] sm:max-h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 sm:px-6 py-4 border-b border-[#EAE5DD] flex items-center justify-between gap-4">
              <div className="min-w-0">
                <h3 id="registry-sheet-title" className="font-serif text-xl sm:text-2xl text-[#231F1D]">
                  {churchName} — Church Family List
                </h3>
                <p className="text-xs text-[#6D635B]">
                  {pastorName} · {pastorPhones.join(', ')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                aria-label="Close registry sheet"
                className="w-11 h-11 md:w-10 md:h-10 shrink-0 inline-flex items-center justify-center text-[#6D635B] hover:text-[#231F1D] hover:bg-[#F7F5F1] rounded-full transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:pb-4 overflow-y-auto overscroll-contain bg-[#F7F5F1]">
              <img
                src={CHURCH_IMAGES.familyRegistrySheet}
                alt={`${churchName} Malayalam family contact list`}
                referrerPolicy="no-referrer"
                className="w-full h-auto rounded-2xl border border-[#D4C9BA]"
              />
            </div>
          </div>
        </div>
      )}
    </WrapperTag>
  );
};
