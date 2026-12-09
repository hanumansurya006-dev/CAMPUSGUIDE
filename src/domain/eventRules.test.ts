import { describe, expect, it } from 'vitest';
import {
  buildAttendeesCsv,
  buildIcsContent,
  filterAndSortEvents,
  getEventMetrics,
  toggleStudentRsvp,
} from './eventRules';
import type { CampusEvent, EventFilterState, StudentProfile } from './types';

const mockStudent: StudentProfile = {
  id: 'stu-test',
  name: 'Jordan Lee',
  email: 'jordan.lee@campus.edu',
  major: 'Design',
  classYear: '2027',
};

function createMockEvent(overrides: Partial<CampusEvent> = {}): CampusEvent {
  return {
    id: 'evt-1',
    title: 'Sample Campus Workshop',
    subtitle: 'Learn things together',
    description: 'Detailed event description.',
    category: 'Academic',
    format: 'In-Person',
    status: 'published',
    startTime: '2026-12-10T18:00:00.000Z',
    endTime: '2026-12-10T19:30:00.000Z',
    location: 'Hall 101',
    buildingCode: 'HL 101',
    hostId: 'host-1',
    hostName: 'CS Club',
    hostDepartment: 'Engineering',
    capacity: 2,
    perks: ['Free Food'],
    coverTheme: 'emerald',
    attendees: [],
    ...overrides,
  };
}

describe('eventRules', () => {
  it('computes event metrics accurately', () => {
    const event = createMockEvent({
      capacity: 5,
      attendees: [
        {
          id: '1',
          name: 'A',
          email: 'a@campus.edu',
          major: 'CS',
          classYear: '2026',
          status: 'going',
          checkedIn: true,
          registeredAt: '2026-12-01T10:00:00.000Z',
        },
        {
          id: '2',
          name: 'B',
          email: 'b@campus.edu',
          major: 'CS',
          classYear: '2027',
          status: 'going',
          checkedIn: false,
          registeredAt: '2026-12-01T11:00:00.000Z',
        },
        {
          id: '3',
          name: 'C',
          email: 'c@campus.edu',
          major: 'Art',
          classYear: '2028',
          status: 'waitlisted',
          checkedIn: false,
          registeredAt: '2026-12-01T12:00:00.000Z',
        },
      ],
    });

    const metrics = getEventMetrics(event);
    expect(metrics.goingCount).toBe(2);
    expect(metrics.waitlistCount).toBe(1);
    expect(metrics.checkedInCount).toBe(1);
    expect(metrics.spotsRemaining).toBe(3);
    expect(metrics.fillPercentage).toBe(40);
    expect(metrics.isFull).toBe(false);
  });

  it('registers student as going when seats are open and waitlists when full', () => {
    const event = createMockEvent({ capacity: 1 });

    const first = toggleStudentRsvp(event, mockStudent, '2026-12-09T10:00:00.000Z');
    expect(first.outcome).toBe('rsvped');
    expect(first.updatedEvent.attendees).toHaveLength(1);

    const secondStudent: StudentProfile = {
      ...mockStudent,
      id: 'stu-2',
      name: 'Samira Ali',
      email: 'samira@campus.edu',
    };
    const second = toggleStudentRsvp(
      first.updatedEvent,
      secondStudent,
      '2026-12-09T10:05:00.000Z'
    );
    expect(second.outcome).toBe('waitlisted');
    expect(second.updatedEvent.attendees[1].status).toBe('waitlisted');

    // Cancelling the confirmed attendee promotes the earliest waitlisted person
    const cancelled = toggleStudentRsvp(second.updatedEvent, mockStudent);
    expect(cancelled.outcome).toBe('cancelled');
    expect(cancelled.updatedEvent.attendees).toHaveLength(1);
    expect(cancelled.updatedEvent.attendees[0].id).toBe('stu-2');
    expect(cancelled.updatedEvent.attendees[0].status).toBe('going');
  });

  it('filters published events by category, perks, open spots, and search query', () => {
    const refDate = new Date('2026-12-10T09:00:00.000Z');
    const events = [
      createMockEvent({
        id: 'pub-food',
        title: 'Pizza & AI Talk',
        category: 'Career & Tech',
        perks: ['Free Food'],
        startTime: '2026-12-10T14:00:00.000Z',
      }),
      createMockEvent({
        id: 'draft-hidden',
        title: 'Secret Draft',
        status: 'draft',
      }),
      createMockEvent({
        id: 'pub-full',
        title: 'Full Yoga Class',
        category: 'Wellness',
        perks: [],
        capacity: 1,
        attendees: [
          {
            id: 'x',
            name: 'X',
            email: 'x@campus.edu',
            major: 'Bio',
            classYear: '2026',
            status: 'going',
            checkedIn: false,
            registeredAt: '2026-12-01T00:00:00.000Z',
          },
        ],
      }),
    ];

    const filters: EventFilterState = {
      search: 'pizza',
      category: 'All',
      timeframe: 'today',
      onlyOpenSpots: true,
      onlyFreeFood: true,
      sortBy: 'soonest',
    };

    const results = filterAndSortEvents(events, filters, refDate);
    expect(results.map((e) => e.id)).toEqual(['pub-food']);
  });

  it('generates valid ICS and CSV exports', () => {
    const event = createMockEvent({
      attendees: [
        {
          id: '1',
          name: 'Alex, Jr.',
          email: 'alex@campus.edu',
          major: 'Physics',
          classYear: '2026',
          status: 'going',
          checkedIn: true,
          registeredAt: '2026-12-08T10:00:00.000Z',
        },
      ],
    });

    const ics = buildIcsContent(event);
    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('SUMMARY:Sample Campus Workshop');

    const csv = buildAttendeesCsv(event);
    expect(csv).toContain('"Alex, Jr."');
    expect(csv).toContain('"Yes"');
  });

  it('sorts events by popularity and available spots', () => {
    const events = [
      createMockEvent({
        id: 'few-going',
        capacity: 10,
        startTime: '2026-12-10T12:00:00.000Z',
        attendees: [],
      }),
      createMockEvent({
        id: 'many-going',
        capacity: 10,
        startTime: '2026-12-10T15:00:00.000Z',
        attendees: [
          {
            id: 'a1',
            name: 'A1',
            email: 'a1@campus.edu',
            major: 'CS',
            classYear: '2027',
            status: 'going',
            checkedIn: false,
            registeredAt: '2026-12-01T00:00:00.000Z',
          },
          {
            id: 'a2',
            name: 'A2',
            email: 'a2@campus.edu',
            major: 'CS',
            classYear: '2027',
            status: 'going',
            checkedIn: false,
            registeredAt: '2026-12-01T01:00:00.000Z',
          },
        ],
      }),
    ];

    const baseFilters: EventFilterState = {
      search: '',
      category: 'All',
      timeframe: 'all',
      onlyOpenSpots: false,
      onlyFreeFood: false,
      sortBy: 'popular',
    };

    expect(filterAndSortEvents(events, baseFilters).map((e) => e.id)).toEqual([
      'many-going',
      'few-going',
    ]);

    expect(
      filterAndSortEvents(events, { ...baseFilters, sortBy: 'spots' }).map((e) => e.id)
    ).toEqual(['few-going', 'many-going']);
  });
});
