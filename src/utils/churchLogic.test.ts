import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildGoogleCalendarUrl,
  buildIcsContent,
  buildUnifiedScheduleAndEvents,
  buildWhatsAppUrl,
  clampChurchSettingsPayload,
  decodeRecurrenceOption,
  DEFAULT_MEMBER_PASSCODE_HASH,
  deriveInitials,
  encodeRecurrenceOption,
  filterAndSortEvents,
  filterFamilies,
  filterGroups,
  filterScheduleItems,
  filterUnifiedSchedule,
  formatDisplayDate,
  formatEventRecurrenceLabel,
  getEventIcsFilename,
  getEventRecurrence,
  getNextMonthlyNthWeekdayIso,
  getNextUpcomingSundayIso,
  getNextWeeklyDateIso,
  getPasscodeLockoutRemainingSeconds,
  getSubmissionCooldownRemainingSeconds,
  hashPasscode,
  isAuthorizedAdminEmail,
  isValidEmail,
  mergeChurchConfig,
  mergeServicesWithGroups,
  parseEventTimeWindow,
  PASSCODE_LOCKOUT_MS,
  PASSCODE_MAX_ATTEMPTS,
  recordPasscodeAttemptFailure,
  resolveEventNextDate,
  SUBMISSION_COOLDOWN_MS,
  validateChurchProfilePatch,
  validatePrayerRequest,
  validateVisitForm,
  verifyMemberPasscode,
} from './churchLogic';
import { DEFAULT_CHURCH_CONFIG } from '../data/defaultChurch';

test('isValidEmail validates standard email addresses and rejects malformed ones', () => {
  assert.equal(isValidEmail('member@mccathinilam.org'), true);
  assert.equal(isValidEmail('  pastor.name+news@church.co.uk  '), true);
  assert.equal(isValidEmail(''), false);
  assert.equal(isValidEmail('not-an-email'), false);
  assert.equal(isValidEmail('user@domain'), false);
});

test('validateVisitForm rejects missing fields and accepts complete valid data', () => {
  const invalid = validateVisitForm({
    name: '',
    email: 'bad',
    serviceId: '',
    visitDate: '',
    guests: '2',
    childcareNeeded: false,
    notes: '',
    phone: '',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.serviceId);
  assert.ok(invalid.errors.visitDate);

  const valid = validateVisitForm({
    name: 'Clara Dawson',
    email: 'clara@example.com',
    serviceId: 'svc-sunday-worship',
    visitDate: '2026-11-22',
    guests: '2',
    childcareNeeded: true,
    notes: 'Looking forward to Sunday Worship.',
    phone: '9446891508',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('validatePrayerRequest enforces minimum note length and optional email format', () => {
  const invalid = validatePrayerRequest({
    name: 'David',
    email: 'invalid-email',
    isConfidential: true,
    requestText: 'Help',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.requestText);

  const valid = validatePrayerRequest({
    name: 'David',
    email: '',
    isConfidential: true,
    requestText: 'Please pray for my mother recovering from surgery this week.',
  });
  assert.equal(valid.valid, true);
});

test('validateChurchProfilePatch requires church name, valid email, phone, and address', () => {
  const bad = validateChurchProfilePatch({
    churchName: '   ',
    email: 'nope',
    address: '',
    phone: '',
  });
  assert.equal(bad.valid, false);
  assert.equal(Object.keys(bad.errors).length, 4);

  const ok = validateChurchProfilePatch({
    churchName: 'Malankara Christian Church Athinilam',
    email: 'Mccathinilam1987@gmail.com',
    address: 'Athinilam, Kerala',
    phone: '9446891508',
  });
  assert.equal(ok.valid, true);
});

test('deriveInitials extracts clean two-letter church crest initials', () => {
  assert.equal(deriveInitials("St. Matthew's Church"), 'SM');
  assert.equal(deriveInitials('Grace Community Church'), 'GC');
  assert.equal(deriveInitials('Trinity'), 'TR');
});

test('mergeChurchConfig preserves defaults and 35 families when partial data is stored', () => {
  const merged = mergeChurchConfig({ churchName: 'MCC Athinilam' });
  assert.equal(merged.churchName, 'MCC Athinilam');
  assert.equal(merged.families.length, 35);

  const fallback = mergeChurchConfig(null);
  assert.equal(fallback.churchName, DEFAULT_CHURCH_CONFIG.churchName);
  assert.equal(fallback.families.length, 35);
});

test('filterFamilies filters by English name, Malayalam script, phone (only when unlocked), and Pastor role', () => {
  const all = filterFamilies(DEFAULT_CHURCH_CONFIG.families, '', 'All');
  assert.equal(all.length, 35);

  const pastors = filterFamilies(DEFAULT_CHURCH_CONFIG.families, '', 'Pastor');
  assert.equal(pastors.length, 2);

  const byEnglish = filterFamilies(DEFAULT_CHURCH_CONFIG.families, 'Punnassery', 'All');
  assert.equal(byEnglish.length, 5);

  const byMalayalam = filterFamilies(DEFAULT_CHURCH_CONFIG.families, 'കാക്കനാട്ട്', 'All');
  assert.equal(byMalayalam.length, 2);

  const byPhoneUnlocked = filterFamilies(DEFAULT_CHURCH_CONFIG.families, '9495646852', 'All', true);
  assert.equal(byPhoneUnlocked.length, 1);
  assert.equal(byPhoneUnlocked[0].id, 35);

  const byPhoneLocked = filterFamilies(DEFAULT_CHURCH_CONFIG.families, '9495646852', 'All', false);
  assert.equal(byPhoneLocked.length, 0);
});

test('filterAndSortEvents filters by category and sorts chronologically', () => {
  const all = filterAndSortEvents(DEFAULT_CHURCH_CONFIG.events, 'All');
  assert.equal(all.length, DEFAULT_CHURCH_CONFIG.events.length);
  assert.ok(all[0].date <= all[1].date);

  const studyOnly = filterAndSortEvents(DEFAULT_CHURCH_CONFIG.events, 'Study');
  assert.equal(studyOnly.length, 1);
  assert.equal(studyOnly[0].category, 'Study');
});

test('filterGroups returns all or matching ministry categories', () => {
  assert.equal(filterGroups(DEFAULT_CHURCH_CONFIG.groups, 'All').length, 5);
  const prayerGroups = filterGroups(
    DEFAULT_CHURCH_CONFIG.groups,
    'Worship & Prayer'
  );
  assert.equal(prayerGroups.length, 2);
  assert.equal(prayerGroups[0].id, 'grp-ladies-prayer');
});

test('formatDisplayDate parses ISO date strings in UTC safely', () => {
  const formatted = formatDisplayDate('2026-11-22');
  assert.equal(formatted.monthShort, 'NOV');
  assert.equal(formatted.dayNum, '22');
  assert.ok(formatted.fullFormatted.includes('November 22, 2026'));
});

test('Sunday School and Youth Meeting are separate with no led-by field while Pr. Jose CM leads cottage/fasting prayer', () => {
  const sundaySchool = DEFAULT_CHURCH_CONFIG.groups.find(
    (g) => g.id === 'grp-sunday-school'
  );
  const youthMeeting = DEFAULT_CHURCH_CONFIG.groups.find(
    (g) => g.id === 'grp-youth-meeting'
  );
  assert.ok(sundaySchool);
  assert.ok(youthMeeting);
  assert.ok(sundaySchool.schedule.includes('Every Sunday'));
  assert.equal(sundaySchool.leader, undefined);
  assert.equal(youthMeeting.leader, undefined);

  const cottage = DEFAULT_CHURCH_CONFIG.groups.find(
    (g) => g.id === 'grp-cottage-prayer'
  );
  const fasting = DEFAULT_CHURCH_CONFIG.groups.find(
    (g) => g.id === 'grp-fasting-prayer'
  );
  const ladiesPrayer = DEFAULT_CHURCH_CONFIG.groups.find(
    (g) => g.id === 'grp-ladies-prayer'
  );
  assert.equal(cottage?.leader, 'Pr. Jose CM');
  assert.equal(fasting?.leader, 'Pr. Jose CM');
  assert.equal(ladiesPrayer?.leader, 'Women’s Prayer Fellowship');
  for (const res of DEFAULT_CHURCH_CONFIG.resources) {
    assert.equal(res.speaker, 'Pr. Jose CM');
  }
  assert.equal(DEFAULT_CHURCH_CONFIG.clergy.length, 1);
  assert.equal(DEFAULT_CHURCH_CONFIG.clergy[0].name, 'Pr. Jose CM');
  assert.equal(DEFAULT_CHURCH_CONFIG.email, 'Mccathinilam1987@gmail.com');
  assert.equal(DEFAULT_CHURCH_CONFIG.clergy[0].email, 'Mccathinilam1987@gmail.com');
  assert.equal(
    DEFAULT_CHURCH_CONFIG.mapsQuery,
    'https://www.google.com/maps/search/?api=1&query=11.671218,76.177489'
  );
  assert.ok(DEFAULT_CHURCH_CONFIG.clergy[0].photoUrl);
});

test('resolveChurchMapsUrl upgrades legacy goo.gl mobile links and normalizes map URLs', async () => {
  const { resolveChurchMapsUrl, MCC_DIRECT_MAPS_URL, mergeChurchConfig } = await import('./churchLogic');
  assert.equal(
    resolveChurchMapsUrl('https://goo.gl/maps/FaMaADbnh8YoFKSp6?g_st=ac'),
    MCC_DIRECT_MAPS_URL
  );
  assert.equal(
    resolveChurchMapsUrl('https://maps.google.com/?q=11.671218,76.177489&g_st=ac'),
    'https://maps.google.com/?q=11.671218%2C76.177489'
  );
  assert.equal(
    resolveChurchMapsUrl('Athinilam, Kerala'),
    'https://www.google.com/maps/search/?api=1&query=Athinilam%2C%20Kerala'
  );
  const merged = mergeChurchConfig({
    mapsQuery: 'https://goo.gl/maps/FaMaADbnh8YoFKSp6?g_st=ac',
  });
  assert.equal(merged.mapsQuery, MCC_DIRECT_MAPS_URL);
});

test('member passcode hashing/verification, admin allowlist, and Firestore payload clamping work accurately', async () => {
  const testMemberPasscode = 'MCC1987';
  const computedDefault = await hashPasscode(testMemberPasscode);
  assert.equal(computedDefault, DEFAULT_MEMBER_PASSCODE_HASH);
  assert.equal(await verifyMemberPasscode('MCC1987', DEFAULT_CHURCH_CONFIG.directoryPasscodeHash), true);
  assert.equal(await verifyMemberPasscode('wrongpass', DEFAULT_CHURCH_CONFIG.directoryPasscodeHash), false);

  const customHash = await hashPasscode('Athinilam35');
  assert.equal(await verifyMemberPasscode('Athinilam35', customHash), true);
  assert.equal(await verifyMemberPasscode('MCC1987', customHash), false);

  assert.equal(isAuthorizedAdminEmail('Mccathinilam1987@gmail.com'), true);
  assert.equal(isAuthorizedAdminEmail('shibinkuriakose22@gmail.com'), true);
  assert.equal(isAuthorizedAdminEmail('visitor@example.com'), false);

  const clamped = clampChurchSettingsPayload(DEFAULT_CHURCH_CONFIG, 'Mccathinilam1987@gmail.com');
  assert.equal(clamped.directoryPrivacyEnabled, true);
  assert.equal(clamped.directoryPasscodeHash.length, 64);
  assert.equal('families' in clamped, false);
  assert.ok(Array.isArray(clamped.committeeMembers));
  assert.equal(clamped.committeeMembers.length, DEFAULT_CHURCH_CONFIG.committeeMembers.length);
  assert.equal(clamped.committeeMembers[0].name, 'Pr. Jose CM');
  assert.equal(clamped.committeeMembers[0].role, 'President');
});

test('committeeMembers merges custom lists cleanly and falls back to defaults when omitted', () => {
  assert.ok(DEFAULT_CHURCH_CONFIG.committeeMembers.length >= 5);
  assert.equal(DEFAULT_CHURCH_CONFIG.committeeMembers[0].name, 'Pr. Jose CM');

  const fallback = mergeChurchConfig({ churchName: 'MCC Athinilam' });
  assert.equal(fallback.committeeMembers.length, DEFAULT_CHURCH_CONFIG.committeeMembers.length);

  const custom = mergeChurchConfig({
    committeeMembers: [
      {
        id: 'cm-1',
        name: 'Pr. Jose CM',
        nameMalayalam: 'പാസ്റ്റർ ജോസ് സി.എം',
        role: 'President',
        term: '2026 – 2028',
        phone: '9446891508',
      },
    ],
  });
  assert.equal(custom.committeeMembers.length, 1);
  assert.equal(custom.committeeMembers[0].term, '2026 – 2028');

  const cleared = mergeChurchConfig({ committeeMembers: [] });
  assert.equal(cleared.committeeMembers.length, 0);

  const clampedGiving = clampChurchSettingsPayload(
    {
      ...DEFAULT_CHURCH_CONFIG,
      givingAccountName: '  MCC Athinilam  ',
      givingBankName: 'SBI',
      givingAccountNumber: '1234567890',
      givingIfsc: 'SBIN0001234',
      givingUpiId: 'mcc@sbi',
    },
    'Mccathinilam1987@gmail.com'
  );
  assert.equal(clampedGiving.givingAccountName, 'MCC Athinilam');
  assert.equal(clampedGiving.givingBankName, 'SBI');
  assert.equal(clampedGiving.givingAccountNumber, '1234567890');
  assert.equal(clampedGiving.givingIfsc, 'SBIN0001234');
  assert.equal(clampedGiving.givingUpiId, 'mcc@sbi');
});

test('calendar helpers build accurate IST->UTC Google Calendar URLs and RFC 5545 .ics files', () => {
  const sundayWorship = DEFAULT_CHURCH_CONFIG.events[0];
  // 2026-11-22 8:30 AM - 12:30 PM IST => 03:00Z - 07:00Z
  const parsed = parseEventTimeWindow(sundayWorship.date, sundayWorship.time);
  assert.equal(parsed.allDay, false);
  assert.equal(parsed.startValue, '20261122T030000Z');
  assert.equal(parsed.endValue, '20261122T070000Z');

  // Single time falls back to +1 hour duration
  const singleTime = parseEventTimeWindow('2026-12-25', '6:00 PM');
  assert.equal(singleTime.allDay, false);
  assert.equal(singleTime.startValue, '20261225T123000Z');
  assert.equal(singleTime.endValue, '20261225T133000Z');

  // Unparseable / all-day time produces DATE-only window
  const allDay = parseEventTimeWindow('2026-12-31', 'All Day Fellowship');
  assert.equal(allDay.allDay, true);
  assert.equal(allDay.startValue, '20261231');
  assert.equal(allDay.endValue, '20270101');

  const gcalUrl = buildGoogleCalendarUrl(sundayWorship, 'Malankara Christian Church Athinilam');
  const parsedUrl = new URL(gcalUrl);
  assert.equal(parsedUrl.origin + parsedUrl.pathname, 'https://calendar.google.com/calendar/render');
  assert.equal(parsedUrl.searchParams.get('action'), 'TEMPLATE');
  assert.equal(parsedUrl.searchParams.get('text'), 'Sunday Worship & Sunday School');
  assert.equal(parsedUrl.searchParams.get('dates'), '20261122T030000Z/20261122T070000Z');
  assert.equal(parsedUrl.searchParams.get('location'), 'MCC Athinilam Church');
  assert.equal(parsedUrl.searchParams.get('ctz'), 'Asia/Kolkata');
  assert.ok((parsedUrl.searchParams.get('details') ?? '').includes('Pr. Jose CM'));

  const ics = buildIcsContent(
    {
      ...sundayWorship,
      title: 'Fellowship, Prayer; & Worship',
      location: 'Main Hall, Athinilam',
    },
    'MCC Athinilam',
    new Date('2026-11-01T00:00:00Z')
  );
  assert.ok(ics.includes('BEGIN:VCALENDAR\r\n'));
  assert.ok(ics.includes('BEGIN:VEVENT\r\n'));
  assert.ok(ics.includes('UID:evt-sunday-worship@mccathinilam.org\r\n'));
  assert.ok(ics.includes('DTSTAMP:20261101T000000Z\r\n'));
  assert.ok(ics.includes('DTSTART:20261122T030000Z\r\n'));
  assert.ok(ics.includes('DTEND:20261122T070000Z\r\n'));
  assert.ok(ics.includes('SUMMARY:Fellowship\\, Prayer\\; & Worship\r\n'));
  assert.ok(ics.includes('LOCATION:Main Hall\\, Athinilam\r\n'));
  assert.ok(ics.endsWith('END:VCALENDAR\r\n'));

  const allDayIcs = buildIcsContent({
    ...sundayWorship,
    id: 'evt-all-day',
    date: '2026-12-31',
    time: 'TBA',
  });
  assert.ok(allDayIcs.includes('DTSTART;VALUE=DATE:20261231\r\n'));
  assert.ok(allDayIcs.includes('DTEND;VALUE=DATE:20270101\r\n'));

  assert.equal(getEventIcsFilename(sundayWorship), 'sunday-worship-sunday-school.ics');
});

test('directory family spellings reflect requested Malayalam and English corrections', () => {
  const findById = (id: number) =>
    DEFAULT_CHURCH_CONFIG.families.find((f) => f.id === id);

  assert.equal(findById(4)?.nameEnglish, 'Kuriakose Kakkanattu');
  assert.equal(findById(26)?.nameEnglish, 'Babu Kakkanattu');
  assert.equal(findById(20)?.nameEnglish, 'Sheena Thazhathekudi');
  assert.equal(findById(27)?.nameEnglish, 'Saji Thazhathekudi');
  assert.equal(findById(30)?.nameEnglish, 'Biju Thazhathekudi');
  assert.equal(findById(25)?.nameMalayalam, 'ജോർജ്ജ് മൂലേക്കുടി');
  assert.equal(findById(34)?.nameMalayalam, 'കുഞ്ഞമ്മ കോറുകാട്ടിൽ');
});

test('security hardening blocks untrusted URLs, enforces passcode lockout, and enforces form cooldowns', async () => {
  const { resolveChurchMapsUrl, MCC_DIRECT_MAPS_URL } = await import('./churchLogic');

  assert.equal(
    resolveChurchMapsUrl('https://evil.example/phish', 'Athinilam, Kerala'),
    'https://www.google.com/maps/search/?api=1&query=Athinilam%2C%20Kerala'
  );
  assert.equal(
    resolveChurchMapsUrl('http://maps.google.com/?q=11.671218,76.177489'),
    'https://maps.google.com/?q=11.671218%2C76.177489'
  );
  assert.equal(resolveChurchMapsUrl('https://evil.example/phish'), MCC_DIRECT_MAPS_URL);

  const sanitized = mergeChurchConfig({
    email: 'invalid-email',
    logoUrl: 'javascript:alert(1)',
    resources: [
      {
        ...DEFAULT_CHURCH_CONFIG.resources[0],
        thumbnail: 'data:text/html,<script>alert(1)</script>',
      },
    ],
    clergy: [
      {
        ...DEFAULT_CHURCH_CONFIG.clergy[0],
        photoUrl: '//evil.example/avatar.png',
      },
    ],
  });
  assert.equal(sanitized.email, DEFAULT_CHURCH_CONFIG.email);
  assert.equal(sanitized.logoUrl, DEFAULT_CHURCH_CONFIG.logoUrl);
  assert.equal(sanitized.resources[0].thumbnail, DEFAULT_CHURCH_CONFIG.resources[0].thumbnail);
  assert.equal(sanitized.clergy[0].photoUrl, DEFAULT_CHURCH_CONFIG.clergy[0].photoUrl);

  const badDate = validateVisitForm({
    name: 'Clara',
    email: 'clara@example.com',
    serviceId: 'svc-sunday-worship',
    visitDate: 'next-sunday',
    guests: '1',
    childcareNeeded: false,
    notes: '',
    phone: '',
  });
  assert.equal(badDate.valid, false);
  assert.ok(badDate.errors.visitDate);

  const now = 1_700_000_000_000;
  let attemptState = { failedCount: 0, lockedUntilMs: 0 };
  for (let i = 0; i < PASSCODE_MAX_ATTEMPTS - 1; i++) {
    attemptState = recordPasscodeAttemptFailure(attemptState, now + i * 1000);
    assert.equal(getPasscodeLockoutRemainingSeconds(attemptState, now + i * 1000), 0);
  }
  attemptState = recordPasscodeAttemptFailure(attemptState, now + 5000);
  assert.equal(attemptState.failedCount, PASSCODE_MAX_ATTEMPTS);
  assert.equal(
    getPasscodeLockoutRemainingSeconds(attemptState, now + 5000),
    PASSCODE_LOCKOUT_MS / 1000
  );
  assert.equal(
    getPasscodeLockoutRemainingSeconds(attemptState, now + 5000 + PASSCODE_LOCKOUT_MS),
    0
  );

  assert.equal(
    getSubmissionCooldownRemainingSeconds(now, now + 5000),
    Math.ceil((SUBMISSION_COOLDOWN_MS - 5000) / 1000)
  );
  assert.equal(
    getSubmissionCooldownRemainingSeconds(now, now + SUBMISSION_COOLDOWN_MS),
    0
  );
});

test('recurring church events automatically advance after event end time in IST', () => {
  // Tuesday 2026-12-01 10:00 AM IST -> 04:30Z
  const tuesdayMorning = new Date('2026-12-01T04:30:00Z');
  assert.equal(getNextWeeklyDateIso(0, '8:30 AM – 12:30 PM', tuesdayMorning), '2026-12-06'); // Sunday
  assert.equal(getNextWeeklyDateIso(3, '7:00 PM – 8:30 PM', tuesdayMorning), '2026-12-02');  // Wednesday
  assert.equal(getNextWeeklyDateIso(5, '10:30 AM – 12:30 PM', tuesdayMorning), '2026-12-04'); // Friday
  assert.equal(getNextUpcomingSundayIso(tuesdayMorning), '2026-12-06');

  // Same Sunday before 12:30 PM IST (11:00 AM IST = 05:30Z) stays on today's Sunday
  const sundayDuringService = new Date('2026-12-06T05:30:00Z');
  assert.equal(getNextWeeklyDateIso(0, '8:30 AM – 12:30 PM', sundayDuringService), '2026-12-06');

  // Same Sunday right after 12:30 PM IST (12:35 PM IST = 07:05Z) advances to next Sunday
  const sundayAfterService = new Date('2026-12-06T07:05:00Z');
  assert.equal(getNextWeeklyDateIso(0, '8:30 AM – 12:30 PM', sundayAfterService), '2026-12-13');

  // Wednesday night cottage prayer: 8:00 PM IST (14:30Z) stays; 8:35 PM IST (15:05Z) rolls +7 days
  assert.equal(
    getNextWeeklyDateIso(3, '7:00 PM – 8:30 PM', new Date('2026-12-02T14:30:00Z')),
    '2026-12-02'
  );
  assert.equal(
    getNextWeeklyDateIso(3, '7:00 PM – 8:30 PM', new Date('2026-12-02T15:05:00Z')),
    '2026-12-09'
  );

  // Monthly 2nd Sunday Youth Meeting (2:00 PM - 4:00 PM IST)
  assert.equal(getNextMonthlyNthWeekdayIso(0, 2, '2:00 PM – 4:00 PM', tuesdayMorning), '2026-12-13');
  assert.equal(
    getNextMonthlyNthWeekdayIso(0, 2, '2:00 PM – 4:00 PM', new Date('2026-12-13T09:30:00Z')),
    '2026-12-13'
  );
  // After 4:00 PM IST on Dec 13, 2026 -> advances to Jan 10, 2027 (2nd Sunday of Jan 2027)
  assert.equal(
    getNextMonthlyNthWeekdayIso(0, 2, '2:00 PM – 4:00 PM', new Date('2026-12-13T10:35:00Z')),
    '2027-01-10'
  );
  // Last Friday of Dec 2026 -> 2026-12-25
  assert.equal(getNextMonthlyNthWeekdayIso(5, -1, '6:00 PM – 8:00 PM', tuesdayMorning), '2026-12-25');
});

test('legacy saved events without recurrence inherit default rules and special events sort alongside recurring ones', () => {
  const legacySaved = mergeChurchConfig({
    events: DEFAULT_CHURCH_CONFIG.events.map(({ recurrence: _omit, ...rest }) => rest),
  });
  assert.deepEqual(getEventRecurrence(legacySaved.events[0]), { type: 'weekly', dayOfWeek: 0 });
  assert.deepEqual(getEventRecurrence(legacySaved.events[1]), { type: 'weekly', dayOfWeek: 3 });
  assert.deepEqual(getEventRecurrence(legacySaved.events[2]), { type: 'weekly', dayOfWeek: 5 });
  assert.deepEqual(getEventRecurrence(legacySaved.events[3]), { type: 'monthly-nth', dayOfWeek: 0, nth: 2 });

  const specialEvent = {
    id: 'evt-special-christmas',
    title: 'Christmas Eve Service',
    date: '2026-12-24',
    time: '6:30 PM – 9:00 PM',
    location: 'MCC Athinilam Church',
    category: 'Worship' as const,
    description: 'Annual Christmas Eve candle-light worship.',
    rsvpCount: 15,
    recurrence: { type: 'once' as const },
  };

  const tuesdayMorning = new Date('2026-12-01T04:30:00Z');
  const upcoming = filterAndSortEvents(
    [...legacySaved.events, specialEvent],
    'All',
    tuesdayMorning
  );
  assert.deepEqual(
    upcoming.map((e) => [e.id, e.date]),
    [
      ['evt-cottage-prayer', '2026-12-02'],
      ['evt-friday-fasting', '2026-12-04'],
      ['evt-sunday-worship', '2026-12-06'],
      ['evt-youth-meeting', '2026-12-13'],
      ['evt-special-christmas', '2026-12-24'],
    ]
  );

  // After Christmas Eve service ends, the one-time special event disappears while recurring events continue
  const afterChristmas = new Date('2026-12-25T05:00:00Z');
  const afterUpcoming = filterAndSortEvents(
    [...legacySaved.events, specialEvent],
    'All',
    afterChristmas
  );
  assert.equal(afterUpcoming.some((e) => e.id === 'evt-special-christmas'), false);
  assert.equal(afterUpcoming.length, 4);
  assert.equal(resolveEventNextDate(specialEvent, tuesdayMorning), '2026-12-24');

  // Schedule label & option codec
  assert.equal(formatEventRecurrenceLabel({ type: 'weekly', dayOfWeek: 3 }), 'Every Wednesday');
  assert.equal(
    formatEventRecurrenceLabel({ type: 'monthly-nth', dayOfWeek: 0, nth: 2 }),
    '2nd Sunday monthly'
  );
  assert.equal(formatEventRecurrenceLabel({ type: 'once' }), 'Special Event');
  assert.deepEqual(decodeRecurrenceOption(encodeRecurrenceOption({ type: 'weekly', dayOfWeek: 5 })), {
    type: 'weekly',
    dayOfWeek: 5,
  });
  assert.deepEqual(
    decodeRecurrenceOption(encodeRecurrenceOption({ type: 'monthly-nth', dayOfWeek: 0, nth: -1 })),
    { type: 'monthly-nth', dayOfWeek: 0, nth: -1 }
  );
  assert.deepEqual(decodeRecurrenceOption('once'), { type: 'once' });

  // Payload clamping preserves sanitized recurrence with no undefined fields
  const clamped = clampChurchSettingsPayload(
    { ...DEFAULT_CHURCH_CONFIG, events: [...DEFAULT_CHURCH_CONFIG.events, specialEvent] },
    'Mccathinilam1987@gmail.com'
  );
  assert.equal(clamped.events.length, 5);
  assert.deepEqual(clamped.events[4].recurrence, { type: 'once' });
});

test('mergeServicesWithGroups unifies Sunday & Weekly Meeting Times with fellowship details cleanly', () => {
  const merged = mergeServicesWithGroups(
    DEFAULT_CHURCH_CONFIG.services,
    DEFAULT_CHURCH_CONFIG.groups
  );
  assert.equal(merged.length, 6);

  const sundayWorship = merged.find((item) => item.id === 'svc-sunday-worship');
  assert.equal(sundayWorship?.location, 'Main Church');
  assert.equal(sundayWorship?.leader, 'Pr. Jose CM');
  assert.equal(sundayWorship?.category, 'Worship & Prayer');

  const cottage = merged.find((item) => item.id === 'svc-cottage-meeting');
  assert.equal(cottage?.location, 'Church Family Homes');
  assert.equal(cottage?.leader, 'Pr. Jose CM');
  assert.equal(cottage?.category, 'Bible Study');

  const sundaySchool = merged.find((item) => item.id === 'svc-sunday-school');
  assert.equal(sundaySchool?.location, 'Church Hall & Classrooms');
  assert.equal(sundaySchool?.leader, undefined);

  const youth = merged.find((item) => item.id === 'svc-youth-meeting');
  assert.equal(youth?.location, 'Church Hall, Athinilam');
  assert.equal(youth?.leader, undefined);
  assert.equal(youth?.category, 'Community');

  assert.equal(filterScheduleItems(merged, 'All').length, 6);
  assert.equal(filterScheduleItems(merged, 'Worship & Prayer').length, 3);
  assert.equal(filterScheduleItems(merged, 'Bible Study').length, 2);
  assert.equal(filterScheduleItems(merged, 'Community').length, 1);
});

test('buildUnifiedScheduleAndEvents merges dates, calendar payloads, special events, and WhatsApp links', () => {
  const tuesdayIst = new Date('2026-12-01T04:00:00Z'); // Tue Dec 1, 9:30 AM IST
  const specialChristmas = {
    id: 'evt-christmas',
    title: 'Christmas Watchnight & Carol Service',
    date: '2026-12-24',
    time: '9:00 PM – 11:59 PM',
    location: 'MCC Athinilam Church',
    category: 'Worship' as const,
    description: 'Candlelight carols and midnight worship.',
    rsvpCount: 15,
    recurrence: { type: 'once' as const },
  };

  const unified = buildUnifiedScheduleAndEvents(
    DEFAULT_CHURCH_CONFIG.services,
    DEFAULT_CHURCH_CONFIG.groups,
    [...DEFAULT_CHURCH_CONFIG.events, specialChristmas],
    tuesdayIst
  );

  // Special event appears first + 6 core weekly schedule cards = 7
  assert.equal(unified.length, 7);
  assert.equal(unified[0].id, 'evt-christmas');
  assert.equal(unified[0].isSpecialEvent, true);
  assert.equal(unified[0].category, 'Special Events');

  // Tuesday Ladies Prayer is today Dec 1 at 10 AM IST (hasn't ended yet at 9:30 AM IST)
  const ladiesPrayer = unified.find((i) => i.id === 'svc-ladies-prayer');
  assert.equal(ladiesPrayer?.nextDateIso, '2026-12-01');
  assert.equal(ladiesPrayer?.monthShort, 'DEC');
  assert.equal(ladiesPrayer?.dayNum, '01');
  assert.equal(ladiesPrayer?.leader, 'Women’s Prayer Fellowship');

  // Wednesday Cottage Meeting -> Dec 2 with RSVP count 24
  const cottage = unified.find((i) => i.id === 'svc-cottage-meeting');
  assert.equal(cottage?.nextDateIso, '2026-12-02');
  assert.equal(cottage?.rsvpEventId, 'evt-cottage-prayer');
  assert.equal(cottage?.rsvpCount, 24);

  assert.equal(filterUnifiedSchedule(unified, 'Special Events').length, 1);
  assert.equal(filterUnifiedSchedule(unified, 'Bible Study').length, 2);

  const sundayMeetings = filterUnifiedSchedule(unified, 'Sunday Meeting');
  assert.deepEqual(
    sundayMeetings.map((i) => i.id),
    ['svc-sunday-worship', 'svc-sunday-school', 'svc-youth-meeting']
  );

  const weeklyMeetings = filterUnifiedSchedule(unified, 'Weekly Meeting');
  assert.deepEqual(
    weeklyMeetings.map((i) => i.id),
    ['svc-ladies-prayer', 'svc-cottage-meeting', 'svc-fasting-prayer']
  );

  // WhatsApp helper formats 10-digit Indian phone cleanly
  assert.equal(
    buildWhatsAppUrl('9446891508', 'Praise the Lord!'),
    'https://wa.me/919446891508?text=Praise%20the%20Lord!'
  );

  // Noticeboard fields clamp cleanly
  const clamped = clampChurchSettingsPayload(
    {
      ...DEFAULT_CHURCH_CONFIG,
      weeklyVerse: 'Test verse',
      weeklyVerseRef: 'Psalm 23:1',
      cottageHostNote: 'Hosted at Joy Punnassery home',
      churchNotice: 'Special prayer Friday',
    },
    'Mccathinilam1987@gmail.com'
  );
  assert.equal(clamped.weeklyVerse, 'Test verse');
  assert.equal(clamped.weeklyVerseRef, 'Psalm 23:1');
  assert.equal(clamped.cottageHostNote, 'Hosted at Joy Punnassery home');
  assert.equal(clamped.churchNotice, 'Special prayer Friday');
});

test('searchChurchInfo finds matching services, noticeboard items, committee, and pages', async () => {
  const { searchChurchInfo } = await import('./churchLogic');

  const defaults = searchChurchInfo(DEFAULT_CHURCH_CONFIG, '');
  assert.equal(defaults.length, 6);

  const fastingMatches = searchChurchInfo(DEFAULT_CHURCH_CONFIG, 'fasting');
  assert.ok(fastingMatches.some((item) => item.title === 'Fasting Prayer' && item.href === '#services'));

  const galleryMatches = searchChurchInfo(DEFAULT_CHURCH_CONFIG, 'gallery');
  assert.ok(galleryMatches.some((item) => item.href === '#gallery'));

  const emptyMatches = searchChurchInfo(DEFAULT_CHURCH_CONFIG, 'xyznonexistent');
  assert.equal(emptyMatches.length, 0);

  const normalized = mergeChurchConfig({
    churchNotice: 'Weekly parish prayer inside the main sanctuary',
    events: [
      {
        ...DEFAULT_CHURCH_CONFIG.events[0],
        location: 'MCC Athinilam Sanctuary',
      },
    ],
    resources: [
      {
        ...DEFAULT_CHURCH_CONFIG.resources[0],
        description: 'Weekly Malayalam & English messages proclaiming Christ crucified.',
      },
    ],
  });
  assert.equal(normalized.churchNotice, 'Weekly Church prayer inside the Main Church');
  assert.equal(normalized.events[0].location, 'MCC Athinilam Church');
  assert.equal(normalized.resources[0].description, 'Weekly Malayalam messages proclaiming Christ crucified.');
});
