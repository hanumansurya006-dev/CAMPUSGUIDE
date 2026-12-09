import React, { useState } from 'react';
import {
  CalendarCheck,
  Clock,
  Compass,
  Download,
  MapPin,
  QrCode,
  Ticket,
} from 'lucide-react';
import {
  buildIcsContent,
  formatEventSchedule,
  getStudentRsvp,
} from '../../domain/eventRules';
import type { CampusEvent } from '../../domain/types';
import { useCampusGuide } from '../../state/CampusGuideContext';
import { Badge } from '../ui/Badge';
import { EmptyState } from '../ui/EmptyState';
import { Modal } from '../ui/Modal';

export const MyRsvpsView: React.FC = () => {
  const {
    events,
    student,
    setStudentTab,
    openEventDetail,
    toggleRsvp,
    showToast,
  } = useCampusGuide();

  const [filterStatus, setFilterStatus] = useState<'all' | 'going' | 'waitlisted'>('all');
  const [passEvent, setPassEvent] = useState<CampusEvent | null>(null);

  const myEvents = events
    .filter((ev) => ev.status === 'published')
    .map((ev) => ({
      event: ev,
      rsvp: getStudentRsvp(ev, student.id),
    }))
    .filter((item): item is { event: CampusEvent; rsvp: NonNullable<typeof item.rsvp> } =>
      Boolean(item.rsvp)
    )
    .sort(
      (a, b) =>
        new Date(a.event.startTime).getTime() - new Date(b.event.startTime).getTime()
    );

  const goingCount = myEvents.filter((m) => m.rsvp.status === 'going').length;
  const waitlistCount = myEvents.filter((m) => m.rsvp.status === 'waitlisted').length;

  const displayed = myEvents.filter((item) => {
    if (filterStatus === 'all') return true;
    return item.rsvp.status === filterStatus;
  });

  const handleDownloadIcs = (event: CampusEvent) => {
    const ics = buildIcsContent(event);
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${event.id}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(`Saved "${event.title}" to your calendar.`, 'info');
  };

  return (
    <section aria-label="My campus RSVPs">
      <div className="dashboard-header">
        <div>
          <span
            style={{
              fontSize: '0.76rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.07em',
              color: 'var(--brand-primary)',
            }}
          >
            Student Schedule &amp; Passes
          </span>
          <h1 className="section-heading" style={{ fontSize: '2rem', marginTop: 4 }}>
            My Campus RSVPs
          </h1>
          <p style={{ margin: '4px 0 0', color: 'var(--ink-secondary)' }}>
            Manage your reserved seats, check-in passes, and waitlist spots for{' '}
            <strong>{student.name}</strong>.
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <button
            type="button"
            className={`filter-chip ${filterStatus === 'all' ? 'is-active' : ''}`}
            onClick={() => setFilterStatus('all')}
          >
            All ({myEvents.length})
          </button>
          <button
            type="button"
            className={`filter-chip ${filterStatus === 'going' ? 'is-active' : ''}`}
            onClick={() => setFilterStatus('going')}
          >
            Confirmed ({goingCount})
          </button>
          <button
            type="button"
            className={`filter-chip ${filterStatus === 'waitlisted' ? 'is-active' : ''}`}
            onClick={() => setFilterStatus('waitlisted')}
          >
            Waitlisted ({waitlistCount})
          </button>
        </div>
      </div>

      {displayed.length === 0 ? (
        <EmptyState
          icon={<CalendarCheck size={22} />}
          title={
            myEvents.length === 0
              ? 'No RSVPs yet'
              : `No ${filterStatus} events right now`
          }
          description="Explore upcoming talks, club nights, and campus workshops to reserve your seat."
          action={
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setStudentTab('discover')}
            >
              <Compass size={16} />
              <span>Browse Campus Events</span>
            </button>
          }
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {displayed.map(({ event, rsvp }) => {
            const { dayLabel, timeRange } = formatEventSchedule(
              event.startTime,
              event.endTime
            );
            return (
              <div
                key={event.id}
                className="panel-card"
                style={{
                  padding: '18px 20px',
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 16,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16, flex: '1 1 320px' }}>
                  <div
                    className={`theme-${event.coverTheme}`}
                    style={{
                      width: 64,
                      height: 64,
                      borderRadius: 'var(--radius-sm)',
                      color: '#fff',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      fontWeight: 700,
                      fontSize: '0.78rem',
                      textAlign: 'center',
                      padding: 6,
                    }}
                  >
                    <span>{dayLabel}</span>
                  </div>

                  <div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
                      {rsvp.status === 'going' ? (
                        <Badge tone="success">Confirmed Seat</Badge>
                      ) : (
                        <Badge tone="warning">Waitlisted</Badge>
                      )}
                      {rsvp.checkedIn ? <Badge tone="info">Checked In</Badge> : null}
                      <Badge tone="neutral">{event.category}</Badge>
                    </div>

                    <h3
                      style={{
                        margin: '0 0 6px',
                        fontSize: '1.08rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                      onClick={() => openEventDetail(event.id)}
                    >
                      {event.title}
                    </h3>

                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '6px 18px',
                        fontSize: '0.84rem',
                        color: 'var(--ink-secondary)',
                      }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                        <Clock size={14} />
                        {timeRange}
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                        <MapPin size={14} />
                        {event.location} ({event.buildingCode})
                      </span>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {rsvp.status === 'going' ? (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => setPassEvent(event)}
                    >
                      <Ticket size={15} />
                      <span>Check-in Pass</span>
                    </button>
                  ) : null}

                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleDownloadIcs(event)}
                  >
                    <Download size={15} />
                    <span>.ICS</span>
                  </button>

                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => toggleRsvp(event.id)}
                  >
                    {rsvp.status === 'going' ? 'Cancel RSVP' : 'Leave Waitlist'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={Boolean(passEvent)}
        onClose={() => setPassEvent(null)}
        title="Student Event Check-in Pass"
      >
        {passEvent ? (
          <div style={{ textAlign: 'center', padding: '8px 4px' }}>
            <div
              className={`theme-${passEvent.coverTheme}`}
              style={{
                borderRadius: 'var(--radius-md)',
                padding: '20px',
                color: '#fff',
                marginBottom: 18,
              }}
            >
              <div style={{ fontSize: '0.78rem', fontWeight: 700, opacity: 0.9 }}>
                CAMPUS GUIDE DIGITAL PASS
              </div>
              <h3
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '1.65rem',
                  fontWeight: 400,
                  margin: '6px 0 4px',
                }}
              >
                {passEvent.title}
              </h3>
              <div style={{ fontSize: '0.86rem', opacity: 0.9 }}>
                {passEvent.location} ({passEvent.buildingCode})
              </div>
            </div>

            <div
              style={{
                display: 'inline-flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 10,
                padding: 20,
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-hairline)',
                background: 'var(--bg-canvas)',
                marginBottom: 16,
              }}
            >
              <QrCode size={112} strokeWidth={1.5} color="var(--ink-primary)" />
              <code
                style={{
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  color: 'var(--brand-primary)',
                }}
              >
                PASS-{passEvent.buildingCode.replace(/\s+/g, '')}-{student.classYear}
              </code>
            </div>

            <div style={{ fontSize: '0.9rem', fontWeight: 700 }}>{student.name}</div>
            <div style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
              {student.major} &bull; Class of {student.classYear}
            </div>
          </div>
        ) : null}
      </Modal>
    </section>
  );
};
