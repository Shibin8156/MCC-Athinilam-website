import {
  ChurchConfig,
  ChurchEvent,
  FamilyMember,
  MinistryGroup,
  PrayerRequestData,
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

export function mergeChurchConfig(raw: unknown): ChurchConfig {
  if (!raw || typeof raw !== 'object') {
    return DEFAULT_CHURCH_CONFIG;
  }
  const obj = raw as Partial<ChurchConfig>;
  const resolvedAddress =
    typeof obj.address === 'string' && obj.address.trim()
      ? obj.address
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

  return {
    ...DEFAULT_CHURCH_CONFIG,
    ...obj,
    email: resolvedEmail,
    logoUrl: sanitizeSafeAssetUrl(obj.logoUrl, DEFAULT_CHURCH_CONFIG.logoUrl ?? ''),
    mapsQuery: resolveChurchMapsUrl(
      typeof obj.mapsQuery === 'string' ? obj.mapsQuery : undefined,
      resolvedAddress
    ),
    services:
      Array.isArray(obj.services) && obj.services.length > 0
        ? obj.services
        : DEFAULT_CHURCH_CONFIG.services,
    events: Array.isArray(obj.events) ? obj.events : DEFAULT_CHURCH_CONFIG.events,
    resources: rawResources.map((res, idx) => ({
      ...res,
      thumbnail: sanitizeSafeAssetUrl(
        res.thumbnail,
        DEFAULT_CHURCH_CONFIG.resources[idx]?.thumbnail ??
          DEFAULT_CHURCH_CONFIG.resources[0].thumbnail
      ),
    })),
    groups:
      Array.isArray(obj.groups) && obj.groups.length > 0
        ? obj.groups
        : DEFAULT_CHURCH_CONFIG.groups,
    clergy: rawClergy.map((member, idx) => ({
      ...member,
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
  };
}

export function filterAndSortEvents(
  events: ChurchEvent[],
  category: string
): ChurchEvent[] {
  const filtered =
    category === 'All'
      ? events
      : events.filter((evt) => evt.category === category);

  return [...filtered].sort((a, b) => a.date.localeCompare(b.date));
}

export function filterGroups(
  groups: MinistryGroup[],
  category: string
): MinistryGroup[] {
  if (category === 'All') return groups;
  return groups.filter((group) => group.category === category);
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
    directoryPrivacyEnabled: config.directoryPrivacyEnabled !== false,
    directoryPasscodeHash:
      config.directoryPasscodeHash && config.directoryPasscodeHash.length === 64
        ? config.directoryPasscodeHash
        : DEFAULT_MEMBER_PASSCODE_HASH,
    services: config.services.slice(0, 20),
    events: config.events.slice(0, 30),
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
  fullFormatted: string;
} {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return { monthShort: 'TBA', dayNum: '--', fullFormatted: isoDate };
  }
  const [year, month, day] = parts;
  const dt = new Date(Date.UTC(year, month - 1, day));
  const monthShort = dt.toLocaleString('en-US', {
    month: 'short',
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

