import {
  ChurchConfig,
  ChurchEvent,
  EventRecurrence,
  FamilyMember,
  MinistryGroup,
  PrayerRequestData,
  ServiceTime,
  VisitFormData,
} from '../types/church';
import { DEFAULT_CHURCH_CONFIG } from '../data/defaultChurch';

export const STORAGE_KEY = 'mcc_athinilam_website_config_v9';
export const RSVP_STORAGE_KEY = 'mcc_athinilam_rsvps_v9';
export const DIRECTORY_UNLOCK_SESSION_KEY = 'mcc_athinilam_dir_unlocked_v1';
export const PASSCODE_ATTEMPT_SESSION_KEY = 'mcc_athinilam_pass_attempts_v1';

export const PASSCODE_MAX_ATTEMPTS = 5;
export const PASSCODE_LOCKOUT_MS = 5 * 60 * 1000;
export const SUBMISSION_COOLDOWN_MS = 30 * 1000;

export const DEFAULT_MEMBER_PASSCODE_HASH =
  '1635c59968e2f5ee23ab38e8251ec8480220a4314b87d5f75fa9f6931fe89410';

export const ADMIN_EMAILS = [
  'shibinkuriakose22@gmail.com',
  'mccathinilam1987@gmail.com',
];

export const MCC_COORDINATES = {
  lat: 11.671218,
  lng: 76.177489,
} as const;

export const MCC_DIRECT_MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=11.671218,76.177489';

export const MCC_DIRECTIONS_MAPS_URL =
  'https://www.google.com/maps/dir/?api=1&destination=11.671218,76.177489';

const TRUSTED_MAP_HOST_PATTERNS = [
  /(^|\.)google\.com$/i,
  /(^|\.)goo\.gl$/i,
  /(^|\.)openstreetmap\.org$/i,
];

export function isTrustedMapHostname(hostname: string): boolean {
  return TRUSTED_MAP_HOST_PATTERNS.some((pattern) => pattern.test(hostname));
}

export function resolveChurchMapsUrl(
  rawUrl?: string,
  fallbackAddress?: string
): string {
  const trimmed = (rawUrl ?? '').trim();
  if (!trimmed) {
    return fallbackAddress?.trim()
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fallbackAddress.trim())}`
      : MCC_DIRECT_MAPS_URL;
  }
  // Upgrade legacy Android-only goo.gl shortlink for MCC Athinilam to permanent web Maps URL
  if (trimmed.includes('FaMaADbnh8YoFKSp6')) {
    return MCC_DIRECT_MAPS_URL;
  }
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      if (!isTrustedMapHostname(parsed.hostname)) {
        return fallbackAddress?.trim()
          ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fallbackAddress.trim())}`
          : MCC_DIRECT_MAPS_URL;
      }
      parsed.protocol = 'https:';
      parsed.searchParams.delete('g_st');
      return parsed.toString();
    } catch {
      return MCC_DIRECT_MAPS_URL;
    }
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(trimmed)}`;
}

export function sanitizeSafeAssetUrl(
  rawUrl: unknown,
  fallback: string
): string {
  if (typeof rawUrl !== 'string') return fallback;
  const trimmed = rawUrl.trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    // Reject malformed URLs
  }
  return fallback;
}

export function isAuthorizedAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  return ADMIN_EMAILS.includes(email.trim().toLowerCase());
}

export async function hashPasscode(passcode: string): Promise<string> {
  const normalized = passcode.trim();
  const encoded = new TextEncoder().encode(normalized);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', encoded);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function verifyMemberPasscode(
  input: string,
  expectedHash: string = DEFAULT_MEMBER_PASSCODE_HASH
): Promise<boolean> {
  const trimmed = input.trim();
  if (!trimmed) return false;
  const target =
    expectedHash && expectedHash.length === 64
      ? expectedHash.toLowerCase()
      : DEFAULT_MEMBER_PASSCODE_HASH;
  const candidate = await hashPasscode(trimmed);
  return candidate === target;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function isValidEmail(email: string): boolean {
  const trimmed = email.trim();
  if (!trimmed || trimmed.length > 160) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

export function validateVisitForm(data: VisitFormData): ValidationResult {
  const errors: Record<string, string> = {};
  const cleanName = data.name.trim();
  const cleanDate = data.visitDate.trim();
  const cleanPhone = data.phone.trim();
  const cleanNotes = data.notes.trim();

  if (!cleanName || cleanName.length > 120) {
    errors.name = 'Please enter your full name (1–120 characters).';
  }
  if (!isValidEmail(data.email)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!data.serviceId.trim() || data.serviceId.trim().length > 80) {
    errors.serviceId = 'Please select a service time.';
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(cleanDate)) {
    errors.visitDate = 'Please choose an upcoming Sunday date.';
  }
  if (!/^\d{1,3}$/.test(data.guests.trim())) {
    errors.guests = 'Please enter a valid number of guests (1–999).';
  }
  if (cleanPhone && cleanPhone.length > 40) {
    errors.phone = 'Phone number must be 40 characters or fewer.';
  }
  if (cleanNotes.length > 1200) {
    errors.notes = 'Notes must be 1,200 characters or fewer.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validatePrayerRequest(data: PrayerRequestData): ValidationResult {
  const errors: Record<string, string> = {};
  const cleanName = data.name.trim();
  const cleanText = data.requestText.trim();

  if (!cleanName || cleanName.length > 120) {
    errors.name = 'Please share your name (or "Anonymous", max 120 characters).';
  }
  if (data.email.trim() && !isValidEmail(data.email)) {
    errors.email = 'Please enter a valid email address or leave blank.';
  }
  if (cleanText.length < 8 || cleanText.length > 2000) {
    errors.requestText = 'Please share a brief note (8–2,000 characters).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateChurchProfilePatch(
  patch: Pick<ChurchConfig, 'churchName' | 'email' | 'address' | 'phone'>
): ValidationResult {
  const errors: Record<string, string> = {};

  if (patch.churchName.trim().length < 2 || patch.churchName.trim().length > 160) {
    errors.churchName = 'Church name is required (2–160 characters).';
  }
  if (!isValidEmail(patch.email)) {
    errors.email = 'A valid church email address is required.';
  }
  if (patch.address.trim().length < 3 || patch.address.trim().length > 240) {
    errors.address = 'Church street address is required (3–240 characters).';
  }
  if (patch.phone.trim().length < 5 || patch.phone.trim().length > 40) {
    errors.phone = 'Church phone number is required (5–40 characters).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export interface PasscodeAttemptState {
  failedCount: number;
  lockedUntilMs: number;
}

export function getPasscodeLockoutRemainingSeconds(
  state: PasscodeAttemptState,
  nowMs: number = Date.now()
): number {
  if (!state.lockedUntilMs || state.lockedUntilMs <= nowMs) {
    return 0;
  }
  return Math.ceil((state.lockedUntilMs - nowMs) / 1000);
}

export function recordPasscodeAttemptFailure(
  state: PasscodeAttemptState,
  nowMs: number = Date.now()
): PasscodeAttemptState {
  const activeLockout = state.lockedUntilMs > nowMs;
  if (activeLockout) {
    return state;
  }
  const nextCount = (state.lockedUntilMs > 0 && state.lockedUntilMs <= nowMs ? 0 : state.failedCount) + 1;
  if (nextCount >= PASSCODE_MAX_ATTEMPTS) {
    return {
      failedCount: nextCount,
      lockedUntilMs: nowMs + PASSCODE_LOCKOUT_MS,
    };
  }
  return {
    failedCount: nextCount,
    lockedUntilMs: 0,
  };
}

export function getSubmissionCooldownRemainingSeconds(
  lastSubmittedAtMs: number | null | undefined,
  nowMs: number = Date.now(),
  cooldownMs: number = SUBMISSION_COOLDOWN_MS
): number {
  if (!lastSubmittedAtMs || lastSubmittedAtMs <= 0) return 0;
  const elapsed = nowMs - lastSubmittedAtMs;
  if (elapsed >= cooldownMs) return 0;
  return Math.ceil((cooldownMs - elapsed) / 1000);
}

export function deriveInitials(churchName: string): string {
  const words = churchName
    .replace(/['’]/g, '')
    .split(/\s+/)
    .filter((w) => w.length > 0 && !['of', 'the', 'and', 'church'].includes(w.toLowerCase()));

  if (words.length === 0) return 'MCC';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

export function normalizeChurchWording(text: string): string {
  return text
    .replace(/Malayalam\s*(?:&|and)\s*English/gi, 'Malayalam')
    .replace(/\bBilingual\b/gi, 'Malayalam')
    .replace(/Church Sanctuary\s*&\s*Classrooms/gi, 'Church Hall & Classrooms')
    .replace(/MCC Athinilam Sanctuary/gi, 'MCC Athinilam Church')
    .replace(/Main Sanctuary/gi, 'Main Church')
    .replace(/\bSanctuary\b/gi, 'Church')
    .replace(/\bParish\b/gi, 'Church');
}

export function mergeChurchConfig(raw: unknown): ChurchConfig {
  if (!raw || typeof raw !== 'object') {
    return DEFAULT_CHURCH_CONFIG;
  }
  const obj = raw as Partial<ChurchConfig>;
  const resolvedAddress =
    typeof obj.address === 'string' && obj.address.trim()
      ? normalizeChurchWording(obj.address)
      : DEFAULT_CHURCH_CONFIG.address;
  const resolvedEmail =
    typeof obj.email === 'string' && isValidEmail(obj.email)
      ? obj.email.trim()
      : DEFAULT_CHURCH_CONFIG.email;
  const rawResources =
    Array.isArray(obj.resources) && obj.resources.length > 0
      ? obj.resources
      : DEFAULT_CHURCH_CONFIG.resources;
  const rawClergy =
    Array.isArray(obj.clergy) && obj.clergy.length > 0
      ? obj.clergy
      : DEFAULT_CHURCH_CONFIG.clergy;

  const rawServices =
    Array.isArray(obj.services) && obj.services.length > 0
      ? obj.services
      : DEFAULT_CHURCH_CONFIG.services;

  const rawGroups =
    Array.isArray(obj.groups) && obj.groups.length > 0
      ? obj.groups
      : DEFAULT_CHURCH_CONFIG.groups;

  return {
    ...DEFAULT_CHURCH_CONFIG,
    ...obj,
    churchName: normalizeChurchWording(obj.churchName ?? DEFAULT_CHURCH_CONFIG.churchName),
    heroSubtitle: normalizeChurchWording(obj.heroSubtitle ?? DEFAULT_CHURCH_CONFIG.heroSubtitle),
    welcomeBody: normalizeChurchWording(obj.welcomeBody ?? DEFAULT_CHURCH_CONFIG.welcomeBody),
    connectBody: normalizeChurchWording(obj.connectBody ?? DEFAULT_CHURCH_CONFIG.connectBody),
    address: resolvedAddress,
    email: resolvedEmail,
    logoUrl: sanitizeSafeAssetUrl(obj.logoUrl, DEFAULT_CHURCH_CONFIG.logoUrl ?? ''),
    mapsQuery: resolveChurchMapsUrl(
      typeof obj.mapsQuery === 'string' ? obj.mapsQuery : undefined,
      resolvedAddress
    ),
    services: rawServices.map((svc) => ({
      ...svc,
      title: normalizeChurchWording(svc.title),
      notes: svc.notes ? normalizeChurchWording(svc.notes) : svc.notes,
    })),
    events: (Array.isArray(obj.events) ? obj.events : DEFAULT_CHURCH_CONFIG.events).map(
      (evt) => ({
        ...evt,
        title: normalizeChurchWording(evt.title),
        location: normalizeChurchWording(evt.location),
        description: normalizeChurchWording(evt.description),
        recurrence: getEventRecurrence(evt),
      })
    ),
    resources: rawResources.map((res, idx) => ({
      ...res,
      title: normalizeChurchWording(res.title),
      description: normalizeChurchWording(res.description),
      summaryNotes: res.summaryNotes ? normalizeChurchWording(res.summaryNotes) : res.summaryNotes,
      thumbnail: sanitizeSafeAssetUrl(
        res.thumbnail,
        DEFAULT_CHURCH_CONFIG.resources[idx]?.thumbnail ??
          DEFAULT_CHURCH_CONFIG.resources[0].thumbnail
      ),
    })),
    groups: rawGroups.map((grp) => ({
      ...grp,
      name: normalizeChurchWording(grp.name),
      location: normalizeChurchWording(grp.location),
      description: normalizeChurchWording(grp.description),
    })),
    clergy: rawClergy.map((member, idx) => ({
      ...member,
      bio: normalizeChurchWording(member.bio),
      photoUrl: member.photoUrl
        ? sanitizeSafeAssetUrl(
            member.photoUrl,
            DEFAULT_CHURCH_CONFIG.clergy[idx]?.photoUrl ?? ''
          )
        : DEFAULT_CHURCH_CONFIG.clergy[idx]?.photoUrl,
    })),
    committeeMembers: Array.isArray(obj.committeeMembers)
      ? obj.committeeMembers
      : DEFAULT_CHURCH_CONFIG.committeeMembers,
    families:
      Array.isArray(obj.families) && obj.families.length > 0
        ? obj.families
        : DEFAULT_CHURCH_CONFIG.families,
    weeklyVerse:
      typeof obj.weeklyVerse === 'string' && obj.weeklyVerse.trim()
        ? normalizeChurchWording(obj.weeklyVerse.trim())
        : DEFAULT_CHURCH_CONFIG.weeklyVerse,
    weeklyVerseRef:
      typeof obj.weeklyVerseRef === 'string' && obj.weeklyVerseRef.trim()
        ? obj.weeklyVerseRef.trim()
        : DEFAULT_CHURCH_CONFIG.weeklyVerseRef,
    cottageHostNote:
      typeof obj.cottageHostNote === 'string' && obj.cottageHostNote.trim()
        ? normalizeChurchWording(obj.cottageHostNote.trim())
        : DEFAULT_CHURCH_CONFIG.cottageHostNote,
    churchNotice:
      typeof obj.churchNotice === 'string' && obj.churchNotice.trim()
        ? normalizeChurchWording(obj.churchNotice.trim())
        : DEFAULT_CHURCH_CONFIG.churchNotice,
  };
}

export function filterAndSortEvents(
  events: ChurchEvent[],
  category: string,
  now: Date = new Date(),
  includePast: boolean = false
): ChurchEvent[] {
  const filtered = events
    .filter((evt) => category === 'All' || evt.category === category)
    .filter((evt) => includePast || !hasEventEnded(evt, now))
    .map((evt) => ({
      ...evt,
      recurrence: getEventRecurrence(evt),
      date: resolveEventNextDate(evt, now),
    }));

  return filtered.sort((a, b) => {
    const dateCompare = a.date.localeCompare(b.date);
    if (dateCompare !== 0) return dateCompare;
    return getEventStartMinutesIst(a.time) - getEventStartMinutesIst(b.time);
  });
}

export function filterGroups(
  groups: MinistryGroup[],
  category: string
): MinistryGroup[] {
  if (category === 'All') return groups;
  return groups.filter((group) => group.category === category);
}

export interface EnrichedScheduleItem {
  id: string;
  time: string;
  title: string;
  duration: string;
  notes?: string;
  category: 'Worship & Prayer' | 'Bible Study' | 'Community';
  location?: string;
  leader?: string;
  serviceId?: string;
  matchedGroupName?: string;
}

const SERVICE_TO_GROUP_ID: Record<string, string> = {
  'svc-ladies-prayer': 'grp-ladies-prayer',
  'svc-cottage-meeting': 'grp-cottage-prayer',
  'svc-fasting-prayer': 'grp-fasting-prayer',
  'svc-sunday-school': 'grp-sunday-school',
  'svc-youth-meeting': 'grp-youth-meeting',
};

function inferScheduleCategory(title: string): 'Worship & Prayer' | 'Bible Study' | 'Community' {
  const lower = title.toLowerCase();
  if (lower.includes('school') || lower.includes('study') || lower.includes('cottage')) {
    return 'Bible Study';
  }
  if (lower.includes('youth') || lower.includes('fellowship') || lower.includes('outreach')) {
    return 'Community';
  }
  return 'Worship & Prayer';
}

export function mergeServicesWithGroups(
  services: ServiceTime[],
  groups: MinistryGroup[]
): EnrichedScheduleItem[] {
  const matchedGroupIds = new Set<string>();

  const enrichedServices: EnrichedScheduleItem[] = services.map((service) => {
    const mappedId = SERVICE_TO_GROUP_ID[service.id];
    const normalizedTitle = service.title.trim().toLowerCase();
    const matchedGroup =
      groups.find((g) => mappedId && g.id === mappedId) ??
      groups.find((g) => g.name.trim().toLowerCase().includes(normalizedTitle));

    if (matchedGroup) {
      matchedGroupIds.add(matchedGroup.id);
    }

    const isSundayWorship = service.id === 'svc-sunday-worship';
    const category =
      matchedGroup?.category ?? inferScheduleCategory(service.title);

    return {
      id: service.id,
      serviceId: service.id,
      time: service.time,
      title: service.title,
      duration: service.duration,
      notes: service.notes || matchedGroup?.description,
      category,
      location: matchedGroup?.location || (isSundayWorship ? 'Main Church' : undefined),
      leader: matchedGroup?.leader || (isSundayWorship ? 'Pr. Jose CM' : undefined),
      matchedGroupName: matchedGroup?.name,
    };
  });

  // Preserve any custom groups added in Admin that don't correspond to a service card
  const extraGroups: EnrichedScheduleItem[] = groups
    .filter((g) => !matchedGroupIds.has(g.id))
    .map((group) => {
      const parts = group.schedule.split('·').map((s) => s.trim());
      const duration = parts.length > 1 ? parts[0] : group.category;
      const time = parts.length > 1 ? parts.slice(1).join(' · ') : group.schedule;
      return {
        id: group.id,
        time,
        title: group.name,
        duration,
        notes: group.description,
        category: group.category,
        location: group.location,
        leader: group.leader,
        matchedGroupName: group.name,
      };
    });

  return [...enrichedServices, ...extraGroups];
}

export function filterScheduleItems(
  items: EnrichedScheduleItem[],
  category: string
): EnrichedScheduleItem[] {
  if (category === 'All') return items;
  return items.filter((item) => item.category === category);
}

export type UnifiedScheduleCategory =
  | 'Worship & Prayer'
  | 'Bible Study'
  | 'Community'
  | 'Special Events';

export interface UnifiedScheduleEntry {
  id: string;
  title: string;
  duration: string;
  time: string;
  description: string;
  category: UnifiedScheduleCategory;
  isSpecialEvent: boolean;
  location?: string;
  leader?: string;
  serviceId?: string;
  rsvpEventId: string;
  rsvpCount: number;
  nextDateIso: string;
  monthShort: string;
  dayNum: string;
  weekdayShort: string;
  calendarEvent: ChurchEvent;
}

const SERVICE_TO_EVENT_ID: Record<string, string> = {
  'svc-sunday-worship': 'evt-sunday-worship',
  'svc-cottage-meeting': 'evt-cottage-prayer',
  'svc-fasting-prayer': 'evt-friday-fasting',
  'svc-youth-meeting': 'evt-youth-meeting',
};

function inferServiceRecurrence(service: ServiceTime): EventRecurrence {
  if (service.id === 'svc-sunday-worship' || service.id === 'svc-sunday-school') {
    return { type: 'weekly', dayOfWeek: 0 };
  }
  if (service.id === 'svc-ladies-prayer') {
    return { type: 'weekly', dayOfWeek: 2 };
  }
  if (service.id === 'svc-cottage-meeting') {
    return { type: 'weekly', dayOfWeek: 3 };
  }
  if (service.id === 'svc-fasting-prayer') {
    return { type: 'weekly', dayOfWeek: 5 };
  }
  if (service.id === 'svc-youth-meeting') {
    return { type: 'monthly-nth', dayOfWeek: 0, nth: 2 };
  }
  const text = `${service.duration} ${service.title}`.toLowerCase();
  if (text.includes('tuesday')) return { type: 'weekly', dayOfWeek: 2 };
  if (text.includes('wednesday')) return { type: 'weekly', dayOfWeek: 3 };
  if (text.includes('friday')) return { type: 'weekly', dayOfWeek: 5 };
  if (text.includes('2nd sunday')) return { type: 'monthly-nth', dayOfWeek: 0, nth: 2 };
  return { type: 'weekly', dayOfWeek: 0 };
}

function mapEventCatToUnified(cat: ChurchEvent['category'], recurrence: EventRecurrence): UnifiedScheduleCategory {
  if (recurrence.type === 'once') return 'Special Events';
  if (cat === 'Study') return 'Bible Study';
  if (cat === 'Fellowship' || cat === 'Outreach') return 'Community';
  return 'Worship & Prayer';
}

export function buildUnifiedScheduleAndEvents(
  services: ServiceTime[],
  groups: MinistryGroup[],
  events: ChurchEvent[],
  now: Date = new Date()
): UnifiedScheduleEntry[] {
  const matchedEventIds = new Set<string>();
  const matchedGroupIds = new Set<string>();

  const serviceEntries: UnifiedScheduleEntry[] = services.map((service) => {
    const mappedGroupId = SERVICE_TO_GROUP_ID[service.id];
    const normalizedTitle = service.title.trim().toLowerCase();
    const matchedGroup =
      groups.find((g) => mappedGroupId && g.id === mappedGroupId) ??
      groups.find((g) => g.name.trim().toLowerCase().includes(normalizedTitle));
    if (matchedGroup) matchedGroupIds.add(matchedGroup.id);

    const mappedEventId = SERVICE_TO_EVENT_ID[service.id];
    const matchedEvent =
      events.find((e) => mappedEventId && e.id === mappedEventId) ??
      events.find((e) => e.title.trim().toLowerCase().includes(normalizedTitle));
    if (matchedEvent) matchedEventIds.add(matchedEvent.id);

    const recurrence = matchedEvent
      ? getEventRecurrence(matchedEvent)
      : inferServiceRecurrence(service);

    const syntheticEvent: ChurchEvent = matchedEvent
      ? { ...matchedEvent, recurrence }
      : {
          id: service.id,
          title: service.title,
          date: getIstDateParts(now).isoDate,
          time: service.time,
          location:
            matchedGroup?.location ||
            (service.id === 'svc-sunday-worship' ? 'Main Church' : 'MCC Athinilam Church'),
          category:
            matchedGroup?.category === 'Bible Study'
              ? 'Study'
              : matchedGroup?.category === 'Community'
              ? 'Fellowship'
              : 'Worship',
          description: service.notes || matchedGroup?.description || service.title,
          rsvpCount: 0,
          recurrence,
        };

    const nextDateIso = resolveEventNextDate(syntheticEvent, now);
    const resolvedCalendarEvent: ChurchEvent = {
      ...syntheticEvent,
      date: nextDateIso,
      time: service.time || syntheticEvent.time,
    };
    const { monthShort, dayNum, weekdayShort } = formatDisplayDate(nextDateIso);
    const isSundayWorship = service.id === 'svc-sunday-worship';

    return {
      id: service.id,
      title: service.title,
      duration: service.duration,
      time: service.time,
      description: service.notes || matchedGroup?.description || '',
      category: matchedGroup?.category ?? inferScheduleCategory(service.title),
      isSpecialEvent: false,
      location: matchedGroup?.location || (isSundayWorship ? 'Main Church' : undefined),
      leader: matchedGroup?.leader || (isSundayWorship ? 'Pr. Jose CM' : undefined),
      serviceId: service.id,
      rsvpEventId: matchedEvent?.id ?? service.id,
      rsvpCount: matchedEvent?.rsvpCount ?? 0,
      nextDateIso,
      monthShort,
      dayNum,
      weekdayShort,
      calendarEvent: resolvedCalendarEvent,
    };
  });

  // Unmatched active ChurchEvents (Special Events or custom recurring events added by Admin)
  const extraEvents: UnifiedScheduleEntry[] = events
    .filter((evt) => !matchedEventIds.has(evt.id) && !hasEventEnded(evt, now))
    .map((evt) => {
      const recurrence = getEventRecurrence(evt);
      const nextDateIso = resolveEventNextDate(evt, now);
      const resolvedEvent: ChurchEvent = { ...evt, date: nextDateIso, recurrence };
      const { monthShort, dayNum, weekdayShort } = formatDisplayDate(nextDateIso);
      return {
        id: evt.id,
        title: evt.title,
        duration: formatEventRecurrenceLabel(recurrence),
        time: evt.time,
        description: evt.description,
        category: mapEventCatToUnified(evt.category, recurrence),
        isSpecialEvent: recurrence.type === 'once',
        location: evt.location,
        rsvpEventId: evt.id,
        rsvpCount: evt.rsvpCount,
        nextDateIso,
        monthShort,
        dayNum,
        weekdayShort,
        calendarEvent: resolvedEvent,
      };
    })
    .sort((a, b) => a.nextDateIso.localeCompare(b.nextDateIso));

  // Unmatched custom MinistryGroups (if any added by Admin)
  const extraGroups: UnifiedScheduleEntry[] = groups
    .filter((g) => !matchedGroupIds.has(g.id))
    .map((group) => {
      const parts = group.schedule.split('·').map((s) => s.trim());
      const duration = parts.length > 1 ? parts[0] : group.category;
      const time = parts.length > 1 ? parts.slice(1).join(' · ') : group.schedule;
      const nextDateIso = resolveEventNextDate(
        {
          id: group.id,
          title: group.name,
          date: getIstDateParts(now).isoDate,
          time,
          location: group.location,
          category: 'Fellowship',
          description: group.description,
          rsvpCount: 0,
          recurrence: { type: 'weekly', dayOfWeek: 0 },
        },
        now
      );
      const { monthShort, dayNum, weekdayShort } = formatDisplayDate(nextDateIso);
      const calEvt: ChurchEvent = {
        id: group.id,
        title: group.name,
        date: nextDateIso,
        time,
        location: group.location,
        category: group.category === 'Bible Study' ? 'Study' : 'Fellowship',
        description: group.description,
        rsvpCount: 0,
        recurrence: { type: 'weekly', dayOfWeek: 0 },
      };
      return {
        id: group.id,
        title: group.name,
        duration,
        time,
        description: group.description,
        category: group.category,
        isSpecialEvent: false,
        location: group.location,
        leader: group.leader,
        rsvpEventId: group.id,
        rsvpCount: 0,
        nextDateIso,
        monthShort,
        dayNum,
        weekdayShort,
        calendarEvent: calEvt,
      };
    });

  // Put active Special Events first so announcements stand out, followed by weekly schedule + extra groups
  return [...extraEvents, ...serviceEntries, ...extraGroups];
}

export function filterUnifiedSchedule(
  items: UnifiedScheduleEntry[],
  category: string
): UnifiedScheduleEntry[] {
  if (category === 'All') return items;
  if (category === 'Sunday Meeting') {
    return items.filter((item) => {
      if (item.isSpecialEvent) return false;
      const rec = item.calendarEvent.recurrence;
      if (rec && rec.type !== 'once') {
        return rec.dayOfWeek === 0;
      }
      return item.weekdayShort === 'SUN';
    });
  }
  if (category === 'Weekly Meeting') {
    return items.filter((item) => {
      if (item.isSpecialEvent) return false;
      const rec = item.calendarEvent.recurrence;
      if (rec && rec.type !== 'once') {
        return rec.dayOfWeek !== 0;
      }
      return item.weekdayShort !== 'SUN';
    });
  }
  return items.filter((item) => item.category === category);
}

export function buildWhatsAppUrl(phone: string, text?: string): string {
  const digits = phone.replace(/[^\d]/g, '');
  const normalized =
    digits.length === 10 ? `91${digits}` : digits;
  const base = `https://wa.me/${normalized}`;
  if (text && text.trim()) {
    return `${base}?text=${encodeURIComponent(text.trim())}`;
  }
  return base;
}

export interface ChurchSearchResult {
  id: string;
  title: string;
  subtitle: string;
  category: 'Schedule' | 'Noticeboard' | 'Media' | 'Committee' | 'Page';
  href: string;
}

export function searchChurchInfo(
  church: ChurchConfig,
  query: string
): ChurchSearchResult[] {
  const items: ChurchSearchResult[] = [
    ...church.services.map((svc) => ({
      id: `svc-${svc.id}`,
      title: svc.title,
      subtitle: `${svc.duration} · ${svc.time}`,
      category: 'Schedule' as const,
      href: '#services',
    })),
    ...church.resources.map((res) => ({
      id: `res-${res.id}`,
      title: res.title,
      subtitle: `${res.category} · ${res.speaker} (${res.scriptureRef})`,
      category: 'Media' as const,
      href: '#media',
    })),
    ...church.committeeMembers.map((cm) => ({
      id: `cm-${cm.id}`,
      title: cm.name,
      subtitle: cm.role + (cm.term ? ` · ${cm.term}` : ''),
      category: 'Committee' as const,
      href: '#committee',
    })),
    {
      id: 'notice-cottage',
      title: 'Wednesday Cottage Meeting Host',
      subtitle: church.cottageHostNote || 'Weekly home prayer gathering',
      category: 'Noticeboard',
      href: '#noticeboard',
    },
    {
      id: 'notice-verse',
      title: `Weekly Verse: ${church.weeklyVerseRef || '1 Corinthians 1:23–24'}`,
      subtitle: church.weeklyVerse || church.motto,
      category: 'Noticeboard',
      href: '#noticeboard',
    },
    {
      id: 'page-gallery',
      title: 'Church & Heritage Photo Gallery',
      subtitle: `Photos of ${church.shortName || church.churchName} since ${church.foundedYear}`,
      category: 'Page',
      href: '#gallery',
    },
  ];

  const q = query.trim().toLowerCase();
  if (!q) return items.slice(0, 6);
  return items
    .filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
    )
    .slice(0, 10);
}

export function filterFamilies(
  families: FamilyMember[],
  query: string,
  roleFilter: 'All' | 'Pastor',
  includePhones: boolean = true
): FamilyMember[] {
  const q = query.trim().toLowerCase();
  return families.filter((family) => {
    if (roleFilter === 'Pastor' && family.role !== 'Pastor') {
      return false;
    }
    if (!q) return true;
    const idMatch = String(family.id) === q;
    const mlMatch = family.nameMalayalam.toLowerCase().includes(q);
    const enMatch = family.nameEnglish.toLowerCase().includes(q);
    const phoneMatch = includePhones && family.phones.some((p) => p.includes(q));
    return idMatch || mlMatch || enMatch || phoneMatch;
  });
}

export function clampString(value: string | undefined, max: number): string {
  return (value ?? '').trim().slice(0, max);
}

export function clampChurchSettingsPayload(
  config: ChurchConfig,
  updatedBy: string
) {
  return {
    churchName: clampString(config.churchName, 160),
    shortName: clampString(config.shortName, 60),
    malayalamName: clampString(config.malayalamName, 180),
    motto: clampString(config.motto, 180),
    denomination: clampString(config.denomination, 120),
    foundedYear: clampString(config.foundedYear, 16),
    phone: clampString(config.phone, 40),
    secondaryPhone: clampString(config.secondaryPhone, 40),
    email: clampString(config.email, 160),
    address: clampString(config.address, 240),
    mapsQuery: clampString(
      resolveChurchMapsUrl(config.mapsQuery, config.address),
      320
    ),
    livestreamSchedule: clampString(config.livestreamSchedule, 160),
    givingNote: clampString(config.givingNote, 600),
    givingAccountName: clampString(config.givingAccountName, 140),
    givingBankName: clampString(config.givingBankName, 140),
    givingAccountNumber: clampString(config.givingAccountNumber, 60),
    givingIfsc: clampString(config.givingIfsc, 32),
    givingUpiId: clampString(config.givingUpiId, 120),
    heroTitlePrefix: clampString(config.heroTitlePrefix, 120),
    heroTitleItalic: clampString(config.heroTitleItalic, 80),
    heroSubtitle: clampString(config.heroSubtitle, 500),
    welcomeHeading: clampString(config.welcomeHeading, 160),
    welcomeBody: clampString(config.welcomeBody, 1000),
    connectBody: clampString(config.connectBody, 1000),
    weeklyVerse: clampString(config.weeklyVerse, 500),
    weeklyVerseRef: clampString(config.weeklyVerseRef, 100),
    cottageHostNote: clampString(config.cottageHostNote, 320),
    churchNotice: clampString(config.churchNotice, 600),
    directoryPrivacyEnabled: config.directoryPrivacyEnabled !== false,
    directoryPasscodeHash:
      config.directoryPasscodeHash && config.directoryPasscodeHash.length === 64
        ? config.directoryPasscodeHash
        : DEFAULT_MEMBER_PASSCODE_HASH,
    services: config.services.slice(0, 20),
    events: config.events.slice(0, 30).map((evt, index) => {
      const sanitizedRecurrence = getEventRecurrence(evt);
      const validCategories: ChurchEvent['category'][] = [
        'Worship',
        'Study',
        'Fellowship',
        'Outreach',
      ];
      const category = validCategories.includes(evt.category)
        ? evt.category
        : 'Fellowship';
      return {
        id: clampString(evt.id, 80) || `evt-${index + 1}`,
        title: clampString(evt.title, 160),
        date: clampString(evt.date, 32),
        time: clampString(evt.time, 80),
        location: clampString(evt.location, 160),
        category,
        description: clampString(evt.description, 600),
        rsvpCount:
          typeof evt.rsvpCount === 'number' && Number.isFinite(evt.rsvpCount) && evt.rsvpCount >= 0
            ? Math.floor(evt.rsvpCount)
            : 0,
        recurrence: sanitizedRecurrence,
      };
    }),
    groups: config.groups.slice(0, 20),
    resources: config.resources.slice(0, 20),
    clergy: config.clergy.slice(0, 10),
    committeeMembers: (config.committeeMembers ?? [])
      .slice(0, 30)
      .map((member, index) => {
        const name = clampString(member.name, 120);
        const nameMalayalam = clampString(member.nameMalayalam, 120);
        const role = clampString(member.role, 100);
        const term = clampString(member.term, 60);
        const phone = clampString(member.phone, 40);
        return {
          id: clampString(member.id, 80) || `cm-${index + 1}`,
          name,
          ...(nameMalayalam ? { nameMalayalam } : {}),
          role,
          ...(term ? { term } : {}),
          ...(phone ? { phone } : {}),
        };
      })
      .filter((m) => m.name.length > 0 || m.role.length > 0),
    updatedBy: clampString(updatedBy, 128),
  };
}

export function formatDisplayDate(isoDate: string): {
  monthShort: string;
  dayNum: string;
  weekdayShort: string;
  fullFormatted: string;
} {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return { monthShort: 'TBA', dayNum: '--', weekdayShort: '', fullFormatted: isoDate };
  }
  const [year, month, day] = parts;
  const dt = new Date(Date.UTC(year, month - 1, day));
  const monthShort = dt.toLocaleString('en-US', {
    month: 'short',
    timeZone: 'UTC',
  });
  const weekdayShort = dt.toLocaleString('en-US', {
    weekday: 'short',
    timeZone: 'UTC',
  });
  const fullFormatted = dt.toLocaleString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
  return {
    monthShort: monthShort.toUpperCase(),
    dayNum: String(day).padStart(2, '0'),
    weekdayShort: weekdayShort.toUpperCase(),
    fullFormatted,
  };
}

const IST_OFFSET_MINUTES = 330; // Asia/Kolkata (UTC+05:30)

function formatUtcCalendarStamp(utcMs: number): string {
  const d = new Date(utcMs);
  const yyyy = d.getUTCFullYear();
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const hh = String(d.getUTCHours()).padStart(2, '0');
  const min = String(d.getUTCMinutes()).padStart(2, '0');
  const ss = String(d.getUTCSeconds()).padStart(2, '0');
  return `${yyyy}${mm}${dd}T${hh}${min}${ss}Z`;
}

function formatCompactDate(utcMs: number): string {
  const d = new Date(utcMs);
  const yyyy = d.getUTCFullYear();
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(d.getUTCDate()).padStart(2, '0');
  return `${yyyy}${mm}${dd}`;
}

function to24Hour(hour: number, minute: number, meridiem?: string): { hour: number; minute: number } | null {
  if (Number.isNaN(hour) || Number.isNaN(minute) || minute < 0 || minute > 59) {
    return null;
  }
  const m = meridiem?.toUpperCase();
  if (m === 'AM' || m === 'PM') {
    if (hour < 1 || hour > 12) return null;
    if (m === 'AM') return { hour: hour === 12 ? 0 : hour, minute };
    return { hour: hour === 12 ? 12 : hour + 12, minute };
  }
  if (hour < 0 || hour > 23) return null;
  return { hour, minute };
}

export interface ParsedEventWindow {
  allDay: boolean;
  startValue: string;
  endValue: string;
}

export function parseEventTimeWindow(
  isoDate: string,
  timeText?: string
): ParsedEventWindow {
  const dateParts = isoDate.split('-').map(Number);
  const hasValidDate =
    dateParts.length === 3 &&
    dateParts.every((n) => !Number.isNaN(n)) &&
    dateParts[0] >= 1970 &&
    dateParts[1] >= 1 &&
    dateParts[1] <= 12 &&
    dateParts[2] >= 1 &&
    dateParts[2] <= 31;

  const fallbackNow = new Date();
  const [year, month, day] = hasValidDate
    ? dateParts
    : [fallbackNow.getUTCFullYear(), fallbackNow.getUTCMonth() + 1, fallbackNow.getUTCDate()];

  const rawTime = (timeText ?? '').replace(/\./g, '').trim();
  const matches = Array.from(
    rawTime.matchAll(/\b(\d{1,2})(?::(\d{2}))?\s*(AM|PM)?\b/gi)
  ).filter((match) => match[2] !== undefined || match[3] !== undefined);

  if (matches.length === 0) {
    const startDateMs = Date.UTC(year, month - 1, day);
    const endDateMs = Date.UTC(year, month - 1, day + 1);
    return {
      allDay: true,
      startValue: formatCompactDate(startDateMs),
      endValue: formatCompactDate(endDateMs),
    };
  }

  const firstRawHour = Number(matches[0][1]);
  const firstRawMin = matches[0][2] ? Number(matches[0][2]) : 0;
  let firstMeridiem = matches[0][3]?.toUpperCase();

  const secondMatch = matches[1];
  const secondMeridiem = secondMatch?.[3]?.toUpperCase();
  if (!firstMeridiem && secondMeridiem && firstRawHour <= 12) {
    firstMeridiem = secondMeridiem;
  }

  const startClock = to24Hour(firstRawHour, firstRawMin, firstMeridiem);
  if (!startClock) {
    const startDateMs = Date.UTC(year, month - 1, day);
    const endDateMs = Date.UTC(year, month - 1, day + 1);
    return {
      allDay: true,
      startValue: formatCompactDate(startDateMs),
      endValue: formatCompactDate(endDateMs),
    };
  }

  const startUtcMs =
    Date.UTC(year, month - 1, day, startClock.hour, startClock.minute) -
    IST_OFFSET_MINUTES * 60 * 1000;

  let endUtcMs = startUtcMs + 60 * 60 * 1000;
  if (secondMatch) {
    const secondRawHour = Number(secondMatch[1]);
    const secondRawMin = secondMatch[2] ? Number(secondMatch[2]) : 0;
    const endClock = to24Hour(secondRawHour, secondRawMin, secondMeridiem);
    if (endClock) {
      endUtcMs =
        Date.UTC(year, month - 1, day, endClock.hour, endClock.minute) -
        IST_OFFSET_MINUTES * 60 * 1000;
      if (endUtcMs <= startUtcMs) {
        endUtcMs += 24 * 60 * 60 * 1000;
      }
    }
  }

  return {
    allDay: false,
    startValue: formatUtcCalendarStamp(startUtcMs),
    endValue: formatUtcCalendarStamp(endUtcMs),
  };
}

export function buildGoogleCalendarUrl(
  event: ChurchEvent,
  churchName: string = 'Malankara Christian Church Athinilam'
): string {
  const window = parseEventTimeWindow(event.date, event.time);
  const detailsParts = [event.description?.trim(), churchName.trim()].filter(Boolean);
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title.trim() || 'Church Event',
    dates: `${window.startValue}/${window.endValue}`,
    details: detailsParts.join('\n\n'),
    location: event.location?.trim() || churchName.trim(),
    ctz: 'Asia/Kolkata',
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

export function buildIcsContent(
  event: ChurchEvent,
  churchName: string = 'Malankara Christian Church Athinilam',
  dtStampDate: Date = new Date()
): string {
  const window = parseEventTimeWindow(event.date, event.time);
  const safeId = (event.id || 'church-event').replace(/[^a-zA-Z0-9._-]/g, '-');
  const detailsParts = [event.description?.trim(), churchName.trim()].filter(Boolean);
  const dtStartLine = window.allDay
    ? `DTSTART;VALUE=DATE:${window.startValue}`
    : `DTSTART:${window.startValue}`;
  const dtEndLine = window.allDay
    ? `DTEND;VALUE=DATE:${window.endValue}`
    : `DTEND:${window.endValue}`;

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//MCC Athinilam//Church Calendar//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${safeId}@mccathinilam.org`,
    `DTSTAMP:${formatUtcCalendarStamp(dtStampDate.getTime())}`,
    dtStartLine,
    dtEndLine,
    `SUMMARY:${escapeIcsText(event.title.trim() || 'Church Event')}`,
    `DESCRIPTION:${escapeIcsText(detailsParts.join('\n\n'))}`,
    `LOCATION:${escapeIcsText(event.location?.trim() || churchName.trim())}`,
    `CATEGORIES:${escapeIcsText(event.category || 'Church Event')}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  return `${lines.join('\r\n')}\r\n`;
}

export function getEventIcsFilename(event: ChurchEvent): string {
  const slug = (event.title || event.id || 'church-event')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return `${slug || 'church-event'}.ics`;
}

const WEEKDAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

const VALID_NTH_VALUES = new Set<number>([1, 2, 3, 4, -1]);

export const DEFAULT_EVENT_RECURRENCE_BY_ID: Record<string, EventRecurrence> = {
  'evt-sunday-worship': { type: 'weekly', dayOfWeek: 0 },
  'evt-cottage-prayer': { type: 'weekly', dayOfWeek: 3 },
  'evt-friday-fasting': { type: 'weekly', dayOfWeek: 5 },
  'evt-youth-meeting': { type: 'monthly-nth', dayOfWeek: 0, nth: 2 },
};

function formatIsoFromYmd(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function getIstDateParts(now: Date = new Date()): {
  year: number;
  month: number;
  day: number;
  dayOfWeek: number;
  minutesOfDay: number;
  isoDate: string;
} {
  const ist = new Date(now.getTime() + IST_OFFSET_MINUTES * 60 * 1000);
  const year = ist.getUTCFullYear();
  const month = ist.getUTCMonth() + 1;
  const day = ist.getUTCDate();
  const dayOfWeek = ist.getUTCDay();
  const minutesOfDay = ist.getUTCHours() * 60 + ist.getUTCMinutes();
  return {
    year,
    month,
    day,
    dayOfWeek,
    minutesOfDay,
    isoDate: formatIsoFromYmd(year, month, day),
  };
}

function extractEventClocksIst(timeText?: string): {
  allDay: boolean;
  startMinutes: number;
  endMinutes: number;
} {
  const rawTime = (timeText ?? '').replace(/\./g, '').trim();
  const matches = Array.from(
    rawTime.matchAll(/\b(\d{1,2})(?::(\d{2}))?\s*(AM|PM)?\b/gi)
  ).filter((match) => match[2] !== undefined || match[3] !== undefined);

  if (matches.length === 0) {
    return { allDay: true, startMinutes: 0, endMinutes: 24 * 60 };
  }

  const firstRawHour = Number(matches[0][1]);
  const firstRawMin = matches[0][2] ? Number(matches[0][2]) : 0;
  let firstMeridiem = matches[0][3]?.toUpperCase();

  const secondMatch = matches[1];
  const secondMeridiem = secondMatch?.[3]?.toUpperCase();
  if (!firstMeridiem && secondMeridiem && firstRawHour <= 12) {
    firstMeridiem = secondMeridiem;
  }

  const startClock = to24Hour(firstRawHour, firstRawMin, firstMeridiem);
  if (!startClock) {
    return { allDay: true, startMinutes: 0, endMinutes: 24 * 60 };
  }

  const startMinutes = startClock.hour * 60 + startClock.minute;
  let endMinutes = startMinutes + 60;

  if (secondMatch) {
    const secondRawHour = Number(secondMatch[1]);
    const secondRawMin = secondMatch[2] ? Number(secondMatch[2]) : 0;
    const endClock = to24Hour(secondRawHour, secondRawMin, secondMeridiem);
    if (endClock) {
      endMinutes = endClock.hour * 60 + endClock.minute;
      if (endMinutes <= startMinutes) {
        endMinutes += 24 * 60;
      }
    }
  }

  return { allDay: false, startMinutes, endMinutes };
}

export function getEventStartMinutesIst(timeText?: string): number {
  return extractEventClocksIst(timeText).startMinutes;
}

export function getEventEndMinutesIst(timeText?: string): number {
  return extractEventClocksIst(timeText).endMinutes;
}

export function getEventRecurrence(event: ChurchEvent): EventRecurrence {
  const raw = event.recurrence as Record<string, unknown> | undefined;
  if (raw && typeof raw === 'object') {
    if (raw.type === 'once') {
      return { type: 'once' };
    }
    if (
      raw.type === 'weekly' &&
      typeof raw.dayOfWeek === 'number' &&
      Number.isInteger(raw.dayOfWeek) &&
      raw.dayOfWeek >= 0 &&
      raw.dayOfWeek <= 6
    ) {
      return { type: 'weekly', dayOfWeek: raw.dayOfWeek };
    }
    if (
      raw.type === 'monthly-nth' &&
      typeof raw.dayOfWeek === 'number' &&
      Number.isInteger(raw.dayOfWeek) &&
      raw.dayOfWeek >= 0 &&
      raw.dayOfWeek <= 6 &&
      typeof raw.nth === 'number' &&
      VALID_NTH_VALUES.has(raw.nth)
    ) {
      return {
        type: 'monthly-nth',
        dayOfWeek: raw.dayOfWeek,
        nth: raw.nth as 1 | 2 | 3 | 4 | -1,
      };
    }
  }

  return DEFAULT_EVENT_RECURRENCE_BY_ID[event.id] ?? { type: 'once' };
}

export function getNextWeeklyDateIso(
  dayOfWeek: number,
  timeText?: string,
  now: Date = new Date()
): string {
  const safeDow = ((Math.trunc(dayOfWeek) % 7) + 7) % 7;
  const istNow = getIstDateParts(now);
  let daysUntil = (safeDow - istNow.dayOfWeek + 7) % 7;
  if (daysUntil === 0 && istNow.minutesOfDay >= getEventEndMinutesIst(timeText)) {
    daysUntil = 7;
  }
  const targetUtc = new Date(
    Date.UTC(istNow.year, istNow.month - 1, istNow.day + daysUntil)
  );
  return formatIsoFromYmd(
    targetUtc.getUTCFullYear(),
    targetUtc.getUTCMonth() + 1,
    targetUtc.getUTCDate()
  );
}

function findNthWeekdayInMonth(
  year: number,
  month: number,
  dayOfWeek: number,
  nth: 1 | 2 | 3 | 4 | -1
): number {
  const safeDow = ((Math.trunc(dayOfWeek) % 7) + 7) % 7;
  if (nth === -1) {
    const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
    const lastDow = new Date(Date.UTC(year, month - 1, daysInMonth)).getUTCDay();
    return daysInMonth - ((lastDow - safeDow + 7) % 7);
  }
  const firstDow = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const firstOccurrence = 1 + ((safeDow - firstDow + 7) % 7);
  return firstOccurrence + (nth - 1) * 7;
}

export function getNextMonthlyNthWeekdayIso(
  dayOfWeek: number,
  nth: 1 | 2 | 3 | 4 | -1,
  timeText?: string,
  now: Date = new Date()
): string {
  const istNow = getIstDateParts(now);
  const candidateDay = findNthWeekdayInMonth(
    istNow.year,
    istNow.month,
    dayOfWeek,
    nth
  );
  const isFutureThisMonth = istNow.day < candidateDay;
  const isActiveToday =
    istNow.day === candidateDay &&
    istNow.minutesOfDay < getEventEndMinutesIst(timeText);

  if (isFutureThisMonth || isActiveToday) {
    return formatIsoFromYmd(istNow.year, istNow.month, candidateDay);
  }

  const nextMonth = istNow.month === 12 ? 1 : istNow.month + 1;
  const nextYear = istNow.month === 12 ? istNow.year + 1 : istNow.year;
  const nextMonthDay = findNthWeekdayInMonth(nextYear, nextMonth, dayOfWeek, nth);
  return formatIsoFromYmd(nextYear, nextMonth, nextMonthDay);
}

export function getNextUpcomingSundayIso(now: Date = new Date()): string {
  return getNextWeeklyDateIso(0, '8:30 AM – 12:30 PM', now);
}

export function resolveEventNextDate(
  event: ChurchEvent,
  now: Date = new Date()
): string {
  const recurrence = getEventRecurrence(event);
  if (recurrence.type === 'weekly') {
    return getNextWeeklyDateIso(recurrence.dayOfWeek, event.time, now);
  }
  if (recurrence.type === 'monthly-nth') {
    return getNextMonthlyNthWeekdayIso(
      recurrence.dayOfWeek,
      recurrence.nth,
      event.time,
      now
    );
  }
  return event.date;
}

export function hasEventEnded(
  event: ChurchEvent,
  now: Date = new Date()
): boolean {
  const recurrence = getEventRecurrence(event);
  if (recurrence.type !== 'once') {
    return false;
  }
  const cleanDate = (event.date || '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(cleanDate)) {
    return false;
  }
  const istNow = getIstDateParts(now);
  if (cleanDate > istNow.isoDate) return false;
  if (cleanDate < istNow.isoDate) return true;
  return istNow.minutesOfDay >= getEventEndMinutesIst(event.time);
}

export function formatEventRecurrenceLabel(recurrence: EventRecurrence): string {
  if (recurrence.type === 'weekly') {
    const dayName = WEEKDAY_NAMES[recurrence.dayOfWeek] ?? 'Sunday';
    return `Every ${dayName}`;
  }
  if (recurrence.type === 'monthly-nth') {
    const dayName = WEEKDAY_NAMES[recurrence.dayOfWeek] ?? 'Sunday';
    const ordinal =
      recurrence.nth === -1
        ? 'Last'
        : recurrence.nth === 1
          ? '1st'
          : recurrence.nth === 2
            ? '2nd'
            : recurrence.nth === 3
              ? '3rd'
              : '4th';
    return `${ordinal} ${dayName} monthly`;
  }
  return 'Special Event';
}

export function encodeRecurrenceOption(recurrence: EventRecurrence): string {
  if (recurrence.type === 'weekly') {
    return `weekly:${recurrence.dayOfWeek}`;
  }
  if (recurrence.type === 'monthly-nth') {
    return `monthly-nth:${recurrence.dayOfWeek}:${recurrence.nth}`;
  }
  return 'once';
}

export function decodeRecurrenceOption(value: string): EventRecurrence {
  if (value.startsWith('weekly:')) {
    const dow = Number(value.slice('weekly:'.length));
    if (Number.isInteger(dow) && dow >= 0 && dow <= 6) {
      return { type: 'weekly', dayOfWeek: dow };
    }
  }
  if (value.startsWith('monthly-nth:')) {
    const parts = value.slice('monthly-nth:'.length).split(':').map(Number);
    if (
      parts.length === 2 &&
      Number.isInteger(parts[0]) &&
      parts[0] >= 0 &&
      parts[0] <= 6 &&
      VALID_NTH_VALUES.has(parts[1])
    ) {
      return {
        type: 'monthly-nth',
        dayOfWeek: parts[0],
        nth: parts[1] as 1 | 2 | 3 | 4 | -1,
      };
    }
  }
  return { type: 'once' };
}

