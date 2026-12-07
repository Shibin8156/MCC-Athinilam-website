export interface ServiceTime {
  id: string;
  time: string;
  title: string;
  duration: string;
  notes?: string;
}

export type EventRecurrence =
  | { type: 'once' }
  | { type: 'weekly'; dayOfWeek: number }
  | { type: 'monthly-nth'; dayOfWeek: number; nth: 1 | 2 | 3 | 4 | -1 };

export interface ChurchEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  category: 'Worship' | 'Study' | 'Fellowship' | 'Outreach';
  description: string;
  rsvpCount: number;
  recurrence?: EventRecurrence;
}

export interface MediaResource {
  id: string;
  title: string;
  category: 'Sermons' | 'Bible Study' | 'Seminars';
  speaker: string;
  duration: string;
  description: string;
  thumbnail: string;
  scriptureRef: string;
  playlistLabel: string;
  summaryNotes: string;
}

export interface MinistryGroup {
  id: string;
  name: string;
  schedule: string;
  category: 'Worship & Prayer' | 'Bible Study' | 'Community';
  leader?: string;
  location: string;
  description: string;
}

export interface ClergyMember {
  id: string;
  name: string;
  role: string;
  email: string;
  phone?: string;
  photoUrl?: string;
  bio: string;
}

export interface CommitteeMember {
  id: string;
  name: string;
  nameMalayalam?: string;
  role: string;
  term?: string;
  phone?: string;
}

export interface FamilyMember {
  id: number;
  nameMalayalam: string;
  nameEnglish: string;
  phones: string[];
  role?: 'Pastor' | 'Family';
}

export interface ChurchConfig {
  churchName: string;
  shortName: string;
  malayalamName: string;
  motto: string;
  shortInitials: string;
  denomination: string;
  foundedYear: string;
  cityState: string;
  logoUrl: string;
  heroTitlePrefix: string;
  heroTitleItalic: string;
  heroSubtitle: string;
  welcomeHeading: string;
  welcomeBody: string;
  welcomeSubtext: string;
  connectHeadingPrefix: string;
  connectHeadingItalic: string;
  connectBody: string;
  connectSubtext: string;
  phone: string;
  secondaryPhone?: string;
  email: string;
  address: string;
  mapsQuery: string;
  livestreamSchedule: string;
  givingNote: string;
  givingAccountName?: string;
  givingBankName?: string;
  givingAccountNumber?: string;
  givingIfsc?: string;
  givingUpiId?: string;
  services: ServiceTime[];
  events: ChurchEvent[];
  resources: MediaResource[];
  groups: MinistryGroup[];
  clergy: ClergyMember[];
  committeeMembers: CommitteeMember[];
  families: FamilyMember[];
  directoryPrivacyEnabled?: boolean;
  directoryPasscodeHash?: string;
  weeklyVerse?: string;
  weeklyVerseRef?: string;
  cottageHostNote?: string;
  churchNotice?: string;
}

export interface VisitFormData {
  name: string;
  email: string;
  phone: string;
  serviceId: string;
  visitDate: string;
  guests: string;
  childcareNeeded: boolean;
  notes: string;
}

export interface PrayerRequestData {
  name: string;
  email: string;
  isConfidential: boolean;
  requestText: string;
}

export interface VisitSubmissionRecord extends VisitFormData {
  id: string;
  serviceTitle?: string;
  status: 'new' | 'reviewed';
  createdAtText: string;
}

export interface PrayerSubmissionRecord extends PrayerRequestData {
  id: string;
  status: 'new' | 'reviewed';
  createdAtText: string;
}

export interface SubscriberRecord {
  id: string;
  email: string;
  status: 'active' | 'archived';
  createdAtText: string;
}

