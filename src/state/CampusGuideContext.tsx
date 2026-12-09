import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { createSeedEvents, DEFAULT_HOST, DEFAULT_STUDENT } from '../data/seedEvents';
import { promoteNextWaitlisted, toggleStudentRsvp } from '../domain/eventRules';
import type {
  AppRole,
  CampusEvent,
  EventFilterState,
  EventFormInput,
  EventStatus,
  HostProfile,
  StudentProfile,
  StudentTab,
} from '../domain/types';

const STORAGE_KEY = 'campus_guide_events_v1';

export interface ToastMessage {
  id: string;
  message: string;
  tone: 'success' | 'info' | 'warning';
}

export const DEFAULT_FILTERS: EventFilterState = {
  search: '',
  category: 'All',
  timeframe: 'all',
  onlyOpenSpots: false,
  onlyFreeFood: false,
  sortBy: 'soonest',
};

interface CampusGuideContextValue {
  events: CampusEvent[];
  student: StudentProfile;
  host: HostProfile;
  role: AppRole;
  studentTab: StudentTab;
  filters: EventFilterState;
  selectedEventId: string | null;
  toast: ToastMessage | null;
  setRole: (role: AppRole) => void;
  setStudentTab: (tab: StudentTab) => void;
  updateFilters: (patch: Partial<EventFilterState>) => void;
  resetFilters: () => void;
  openEventDetail: (eventId: string | null) => void;
  toggleRsvp: (eventId: string) => void;
  createEvent: (input: EventFormInput) => CampusEvent;
  updateEvent: (eventId: string, input: EventFormInput) => void;
  updateEventStatus: (eventId: string, status: EventStatus) => void;
  duplicateEvent: (eventId: string) => CampusEvent | null;
  deleteEvent: (eventId: string) => void;
  toggleAttendeeCheckIn: (eventId: string, attendeeId: string) => void;
  promoteAttendee: (eventId: string, attendeeId: string) => void;
  dismissToast: () => void;
  showToast: (message: string, tone?: ToastMessage['tone']) => void;
  resetDemoData: () => void;
}

const CampusGuideContext = createContext<CampusGuideContextValue | null>(null);

function loadInitialEvents(): CampusEvent[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fall back to fresh seed data if storage is unavailable or corrupted
  }
  return createSeedEvents();
}

export const CampusGuideProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [events, setEvents] = useState<CampusEvent[]>(loadInitialEvents);
  const [role, setRole] = useState<AppRole>('student');
  const [studentTab, setStudentTab] = useState<StudentTab>('discover');
  const [filters, setFilters] = useState<EventFilterState>(DEFAULT_FILTERS);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  }, [events]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = useCallback(
    (message: string, tone: ToastMessage['tone'] = 'success') => {
      setToast({ id: `${Date.now()}`, message, tone });
    },
    []
  );

  const dismissToast = useCallback(() => setToast(null), []);

  const updateFilters = useCallback((patch: Partial<EventFilterState>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  const openEventDetail = useCallback((eventId: string | null) => {
    setSelectedEventId(eventId);
  }, []);

  const toggleRsvp = useCallback(
    (eventId: string) => {
      let toastText = '';
      let toastTone: ToastMessage['tone'] = 'success';

      setEvents((prev) =>
        prev.map((ev) => {
          if (ev.id !== eventId) return ev;
          const result = toggleStudentRsvp(ev, DEFAULT_STUDENT);
          if (result.outcome === 'rsvped') {
            toastText = `You're confirmed for "${ev.title}"!`;
            toastTone = 'success';
          } else if (result.outcome === 'waitlisted') {
            toastText = `Added to waitlist for "${ev.title}".`;
            toastTone = 'info';
          } else {
            toastText = `RSVP cancelled for "${ev.title}".`;
            toastTone = 'info';
          }
          return result.updatedEvent;
        })
      );

      if (toastText) {
        showToast(toastText, toastTone);
      }
    },
    [showToast]
  );

  const createEvent = useCallback(
    (input: EventFormInput): CampusEvent => {
      const newEvent: CampusEvent = {
        id: `evt-${Date.now().toString(36)}`,
        ...input,
        hostId: DEFAULT_HOST.id,
        hostName: DEFAULT_HOST.name,
        hostDepartment: DEFAULT_HOST.department,
        attendees: [],
      };
      setEvents((prev) => [newEvent, ...prev]);
      showToast(
        input.status === 'published'
          ? `Published "${input.title}" to Campus Guide`
          : `Saved "${input.title}" as draft`,
        'success'
      );
      return newEvent;
    },
    [showToast]
  );

  const updateEvent = useCallback(
    (eventId: string, input: EventFormInput) => {
      setEvents((prev) =>
        prev.map((ev) => {
          if (ev.id !== eventId) return ev;
          const updatedAttendees = promoteNextWaitlisted(ev.attendees, input.capacity);
          return {
            ...ev,
            ...input,
            attendees: updatedAttendees,
          };
        })
      );
      showToast(`Updated "${input.title}"`, 'success');
    },
    [showToast]
  );

  const updateEventStatus = useCallback(
    (eventId: string, status: EventStatus) => {
      setEvents((prev) =>
        prev.map((ev) => (ev.id === eventId ? { ...ev, status } : ev))
      );
      const label =
        status === 'published' ? 'Published' : status === 'draft' ? 'Moved to drafts' : 'Archived';
      showToast(`Listing ${label.toLowerCase()}.`, 'info');
    },
    [showToast]
  );

  const duplicateEvent = useCallback(
    (eventId: string): CampusEvent | null => {
      let cloned: CampusEvent | null = null;
      setEvents((prev) => {
        const source = prev.find((e) => e.id === eventId);
        if (!source) return prev;
        cloned = {
          ...source,
          id: `evt-${Date.now().toString(36)}`,
          title: `${source.title} (Copy)`,
          status: 'draft',
          featured: false,
          attendees: [],
        };
        return [cloned, ...prev];
      });
      if (cloned) {
        showToast('Duplicated listing as a new draft.', 'info');
      }
      return cloned;
    },
    [showToast]
  );

  const deleteEvent = useCallback(
    (eventId: string) => {
      setEvents((prev) => prev.filter((ev) => ev.id !== eventId));
      setSelectedEventId((curr) => (curr === eventId ? null : curr));
      showToast('Event listing deleted.', 'warning');
    },
    [showToast]
  );

  const toggleAttendeeCheckIn = useCallback((eventId: string, attendeeId: string) => {
    setEvents((prev) =>
      prev.map((ev) => {
        if (ev.id !== eventId) return ev;
        return {
          ...ev,
          attendees: ev.attendees.map((att) =>
            att.id === attendeeId ? { ...att, checkedIn: !att.checkedIn } : att
          ),
        };
      })
    );
  }, []);

  const promoteAttendee = useCallback(
    (eventId: string, attendeeId: string) => {
      setEvents((prev) =>
        prev.map((ev) => {
          if (ev.id !== eventId) return ev;
          return {
            ...ev,
            attendees: ev.attendees.map((att) =>
              att.id === attendeeId ? { ...att, status: 'going' } : att
            ),
          };
        })
      );
      showToast('Attendee promoted from waitlist to confirmed.', 'success');
    },
    [showToast]
  );

  const resetDemoData = useCallback(() => {
    const fresh = createSeedEvents();
    setEvents(fresh);
    setFilters(DEFAULT_FILTERS);
    showToast('Demo campus events restored.', 'info');
  }, [showToast]);

  const value = useMemo<CampusGuideContextValue>(
    () => ({
      events,
      student: DEFAULT_STUDENT,
      host: DEFAULT_HOST,
      role,
      studentTab,
      filters,
      selectedEventId,
      toast,
      setRole,
      setStudentTab,
      updateFilters,
      resetFilters,
      openEventDetail,
      toggleRsvp,
      createEvent,
      updateEvent,
      updateEventStatus,
      duplicateEvent,
      deleteEvent,
      toggleAttendeeCheckIn,
      promoteAttendee,
      dismissToast,
      showToast,
      resetDemoData,
    }),
    [
      events,
      role,
      studentTab,
      filters,
      selectedEventId,
      toast,
      updateFilters,
      resetFilters,
      openEventDetail,
      toggleRsvp,
      createEvent,
      updateEvent,
      updateEventStatus,
      duplicateEvent,
      deleteEvent,
      toggleAttendeeCheckIn,
      promoteAttendee,
      dismissToast,
      showToast,
      resetDemoData,
    ]
  );

  return (
    <CampusGuideContext.Provider value={value}>
      {children}
    </CampusGuideContext.Provider>
  );
};

export function useCampusGuide(): CampusGuideContextValue {
  const ctx = useContext(CampusGuideContext);
  if (!ctx) {
    throw new Error('useCampusGuide must be used inside CampusGuideProvider');
  }
  return ctx;
}
