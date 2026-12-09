import type {
  Attendee,
  CampusEvent,
  EventFilterState,
  RsvpStatus,
  StudentProfile,
} from './types';

export interface EventMetrics {
  goingCount: number;
  waitlistCount: number;
  checkedInCount: number;
  spotsRemaining: number;
  fillPercentage: number;
  isFull: boolean;
}

/**
 * Computes capacity, attendance, and waitlist metrics for a single event.
 */
export function getEventMetrics(event: CampusEvent): EventMetrics {
  let goingCount = 0;
  let waitlistCount = 0;
  let checkedInCount = 0;

  for (const attendee of event.attendees) {
    if (attendee.status === 'going') {
      goingCount += 1;
      if (attendee.checkedIn) {
        checkedInCount += 1;
      }
    } else if (attendee.status === 'waitlisted') {
      waitlistCount += 1;
    }
  }

  const spotsRemaining = Math.max(0, event.capacity - goingCount);
  const fillPercentage =
    event.capacity > 0
      ? Math.min(100, Math.round((goingCount / event.capacity) * 100))
      : 100;

  return {
    goingCount,
    waitlistCount,
    checkedInCount,
    spotsRemaining,
    fillPercentage,
    isFull: spotsRemaining === 0,
  };
}

/**
 * Returns the student's current RSVP record for an event, if any.
 */
export function getStudentRsvp(
  event: CampusEvent,
  studentId: string
): Attendee | undefined {
  return event.attendees.find((a) => a.id === studentId);
}

/**
 * Toggles a student's RSVP on an event.
 * - If already going or waitlisted, removes them and auto-promotes the earliest waitlisted attendee if a confirmed spot opened.
 * - If not registered, adds them as 'going' when capacity allows or 'waitlisted' when full.
 */
export function toggleStudentRsvp(
  event: CampusEvent,
  student: StudentProfile,
  nowIso: string = new Date().toISOString()
): { updatedEvent: CampusEvent; outcome: 'rsvped' | 'waitlisted' | 'cancelled' } {
  const existing = getStudentRsvp(event, student.id);

  if (existing) {
    const remaining = event.attendees.filter((a) => a.id !== student.id);
    if (existing.status === 'going') {
      const nextAttendees = promoteNextWaitlisted(remaining, event.capacity);
      return {
        updatedEvent: { ...event, attendees: nextAttendees },
        outcome: 'cancelled',
      };
    }
    return {
      updatedEvent: { ...event, attendees: remaining },
      outcome: 'cancelled',
    };
  }

  const { isFull } = getEventMetrics(event);
  const status: RsvpStatus = isFull ? 'waitlisted' : 'going';
  const newAttendee: Attendee = {
    id: student.id,
    name: student.name,
    email: student.email,
    major: student.major,
    classYear: student.classYear,
    status,
    checkedIn: false,
    registeredAt: nowIso,
  };

  return {
    updatedEvent: {
      ...event,
      attendees: [...event.attendees, newAttendee],
    },
    outcome: status === 'going' ? 'rsvped' : 'waitlisted',
  };
}

/**
 * Promotes the earliest waitlisted attendee(s) when confirmed seats are available.
 */
export function promoteNextWaitlisted(
  attendees: Attendee[],
  capacity: number
): Attendee[] {
  const goingCount = attendees.filter((a) => a.status === 'going').length;
  let openSeats = Math.max(0, capacity - goingCount);
  if (openSeats === 0) return attendees;

  const waitlistedSorted = attendees
    .filter((a) => a.status === 'waitlisted')
    .sort((a, b) => a.registeredAt.localeCompare(b.registeredAt));

  const idsToPromote = new Set<string>();
  for (const w of waitlistedSorted) {
    if (openSeats <= 0) break;
    idsToPromote.add(w.id);
    openSeats -= 1;
  }

  if (idsToPromote.size === 0) return attendees;

  return attendees.map((a) =>
    idsToPromote.has(a.id) ? { ...a, status: 'going' as const } : a
  );
}

/**
 * Filters and sorts published campus events for the student discovery feed.
 */
export function filterAndSortEvents(
  events: CampusEvent[],
  filters: EventFilterState,
  referenceDate: Date = new Date()
): CampusEvent[] {
  const query = filters.search.trim().toLowerCase();

  const startOfToday = new Date(referenceDate);
  startOfToday.setHours(0, 0, 0, 0);

  const endOfToday = new Date(referenceDate);
  endOfToday.setHours(23, 59, 59, 999);

  const endOfWeek = new Date(startOfToday);
  endOfWeek.setDate(endOfWeek.getDate() + 7);
  endOfWeek.setHours(23, 59, 59, 999);

  const filtered = events.filter((event) => {
    if (event.status !== 'published') return false;

    if (filters.category !== 'All' && event.category !== filters.category) {
      return false;
    }

    if (filters.onlyFreeFood && !event.perks.includes('Free Food')) {
      return false;
    }

    if (filters.onlyOpenSpots && getEventMetrics(event).isFull) {
      return false;
    }

    const eventStart = new Date(event.startTime);
    if (filters.timeframe === 'today') {
      if (eventStart < startOfToday || eventStart > endOfToday) return false;
    } else if (filters.timeframe === 'week') {
      if (eventStart < startOfToday || eventStart > endOfWeek) return false;
    }

    if (query.length > 0) {
      const haystack = [
        event.title,
        event.subtitle,
        event.description,
        event.location,
        event.buildingCode,
        event.hostName,
        event.hostDepartment,
        event.category,
        ...event.perks,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    if (filters.sortBy === 'popular') {
      const diff = getEventMetrics(b).goingCount - getEventMetrics(a).goingCount;
      if (diff !== 0) return diff;
    } else if (filters.sortBy === 'spots') {
      const diff =
        getEventMetrics(b).spotsRemaining - getEventMetrics(a).spotsRemaining;
      if (diff !== 0) return diff;
    }
    return new Date(a.startTime).getTime() - new Date(b.startTime).getTime();
  });
}

/**
 * Formats an event's date & time range cleanly for UI cards and details.
 */
export function formatEventSchedule(
  startIso: string,
  endIso: string,
  referenceDate: Date = new Date()
): { dayLabel: string; timeRange: string; fullDate: string } {
  const start = new Date(startIso);
  const end = new Date(endIso);

  const today = new Date(referenceDate);
  today.setHours(0, 0, 0, 0);

  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const startDay = new Date(start);
  startDay.setHours(0, 0, 0, 0);

  let dayLabel: string;
  if (startDay.getTime() === today.getTime()) {
    dayLabel = 'Today';
  } else if (startDay.getTime() === tomorrow.getTime()) {
    dayLabel = 'Tomorrow';
  } else {
    dayLabel = start.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  }

  const timeFmt: Intl.DateTimeFormatOptions = {
    hour: 'numeric',
    minute: '2-digit',
  };
  const timeRange = `${start.toLocaleTimeString('en-US', timeFmt)} – ${end.toLocaleTimeString('en-US', timeFmt)}`;

  const fullDate = start.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return { dayLabel, timeRange, fullDate };
}

/**
 * Generates an .ics calendar file payload for a campus event.
 */
export function buildIcsContent(event: CampusEvent): string {
  const toIcsDate = (iso: string) =>
    new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');

  const escapeText = (val: string) =>
    val.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Campus Guide//Event RSVP//EN',
    'BEGIN:VEVENT',
    `UID:${event.id}@campusguide.edu`,
    `DTSTAMP:${toIcsDate(new Date().toISOString())}`,
    `DTSTART:${toIcsDate(event.startTime)}`,
    `DTEND:${toIcsDate(event.endTime)}`,
    `SUMMARY:${escapeText(event.title)}`,
    `DESCRIPTION:${escapeText(event.description)}`,
    `LOCATION:${escapeText(`${event.location} (${event.buildingCode})`)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

/**
 * Exports an event's attendee roster as a CSV string.
 */
export function buildAttendeesCsv(event: CampusEvent): string {
  const header = ['Name', 'Email', 'Major', 'Class Year', 'RSVP Status', 'Checked In', 'Registered At'];
  const escapeCsv = (value: string) => `"${value.replace(/"/g, '""')}"`;

  const rows = event.attendees.map((a) =>
    [
      a.name,
      a.email,
      a.major,
      a.classYear,
      a.status,
      a.checkedIn ? 'Yes' : 'No',
      a.registeredAt,
    ]
      .map(escapeCsv)
      .join(',')
  );

  return [header.join(','), ...rows].join('\n');
}
