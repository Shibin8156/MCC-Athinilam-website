import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildGoogleCalendarUrl,
  buildIcsContent,
  clampChurchSettingsPayload,
  DEFAULT_MEMBER_PASSCODE_HASH,
  deriveInitials,
  filterAndSortEvents,
  filterFamilies,
  filterGroups,
  formatDisplayDate,
  getEventIcsFilename,
  getPasscodeLockoutRemainingSeconds,
  getSubmissionCooldownRemainingSeconds,
  hashPasscode,
  isAuthorizedAdminEmail,
  isValidEmail,
  mergeChurchConfig,
  parseEventTimeWindow,
  PASSCODE_LOCKOUT_MS,
  PASSCODE_MAX_ATTEMPTS,
  recordPasscodeAttemptFailure,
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
  assert.equal(parsedUrl.searchParams.get('location'), 'MCC Athinilam Sanctuary');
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


