export type EventCategory =
  | 'Academic'
  | 'Clubs & Orgs'
  | 'Arts & Culture'
  | 'Career & Tech'
  | 'Sports & Rec'
  | 'Wellness'
  | 'Social';

export type EventFormat = 'In-Person' | 'Hybrid' | 'Virtual';

export type EventStatus = 'published' | 'draft' | 'archived';

export type RsvpStatus = 'going' | 'waitlisted';

export type EventPerk =
  | 'Free Food'
  | 'Swag'
  | 'Career Credit'
  | 'Live Music'
  | 'Certificate'
  | 'Open to All';

export type CoverTheme =
  | 'emerald'
  | 'terracotta'
  | 'indigo'
  | 'amber'
  | 'rose'
  | 'teal';

export interface Attendee {
  id: string;
  name: string;
  email: string;
  major: string;
  classYear: string;
  status: RsvpStatus;
  checkedIn: boolean;
  registeredAt: string;
}

export interface CampusEvent {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  category: EventCategory;
  format: EventFormat;
  status: EventStatus;
  startTime: string;
  endTime: string;
  location: string;
  buildingCode: string;
  hostId: string;
  hostName: string;
  hostDepartment: string;
  capacity: number;
  perks: EventPerk[];
  coverTheme: CoverTheme;
  featured?: boolean;
  attendees: Attendee[];
}

export interface StudentProfile {
  id: string;
  name: string;
  email: string;
  major: string;
  classYear: string;
}

export interface HostProfile {
  id: string;
  name: string;
  department: string;
  roleTitle: string;
}

export interface EventFilterState {
  search: string;
  category: EventCategory | 'All';
  timeframe: 'all' | 'today' | 'week';
  onlyOpenSpots: boolean;
  onlyFreeFood: boolean;
  sortBy: 'soonest' | 'popular' | 'spots';
}

export type AppRole = 'student' | 'host';
export type StudentTab = 'discover' | 'rsvps';
export type HostTab = 'listings' | 'analytics';

export interface EventFormInput {
  title: string;
  subtitle: string;
  description: string;
  category: EventCategory;
  format: EventFormat;
  status: EventStatus;
  startTime: string;
  endTime: string;
  location: string;
  buildingCode: string;
  capacity: number;
  perks: EventPerk[];
  coverTheme: CoverTheme;
  featured: boolean;
}
