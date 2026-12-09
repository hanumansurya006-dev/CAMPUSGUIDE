import React from 'react';
import {
  Building2,
  CalendarPlus,
  Check,
  Clock,
  Download,
  MapPin,
  Share2,
  Users,
  Utensils,
} from 'lucide-react';
import {
  buildIcsContent,
  formatEventSchedule,
  getEventMetrics,
  getStudentRsvp,
} from '../../domain/eventRules';
import { useCampusGuide } from '../../state/CampusGuideContext';
import { Badge } from '../ui/Badge';
import { Modal } from '../ui/Modal';

export const EventDetailModal: React.FC = () => {
  const {
    events,
    student,
    selectedEventId,
    openEventDetail,
    toggleRsvp,
    showToast,
  } = useCampusGuide();

  const event = events.find((e) => e.id === selectedEventId) ?? null;

  if (!event) return null;

  const metrics = getEventMetrics(event);
  const studentRsvp = getStudentRsvp(event, student.id);
  const { dayLabel, timeRange, fullDate } = formatEventSchedule(
    event.startTime,
    event.endTime
  );

  const handleDownloadIcs = () => {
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
    showToast('Calendar invite (.ics) downloaded.', 'info');
  };

  const handleShare = async () => {
    const shareText = `${event.title} — ${dayLabel}, ${timeRange} at ${event.location} (${event.buildingCode})`;
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareText);
        showToast('Event details copied to clipboard.', 'info');
        return;
      }
    } catch {
      // Fallback toast below
    }
    showToast('Ready to share with classmates!', 'info');
  };

  const goingAttendees = event.attendees.filter((a) => a.status === 'going');

  return (
    <Modal
      isOpen={Boolean(event)}
      onClose={() => openEventDetail(null)}
      title={event.category}
      footer={
        <>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleDownloadIcs}
            >
              <Download size={15} />
              <span>Add to Calendar</span>
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={handleShare}
            >
              <Share2 size={15} />
              <span>Share</span>
            </button>
          </div>

          {studentRsvp?.status === 'going' ? (
            <button
              type="button"
              className="btn btn-confirmed"
              onClick={() => toggleRsvp(event.id)}
            >
              <Check size={16} />
              <span>Confirmed &bull; Cancel RSVP</span>
            </button>
          ) : studentRsvp?.status === 'waitlisted' ? (
            <button
              type="button"
              className="btn btn-waitlist"
              onClick={() => toggleRsvp(event.id)}
            >
              <Clock size={16} />
              <span>On Waitlist &bull; Leave</span>
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => toggleRsvp(event.id)}
            >
              <CalendarPlus size={16} />
              <span>{metrics.isFull ? 'Join Waitlist' : 'Confirm My RSVP'}</span>
            </button>
          )}
        </>
      }
    >
      <div
        className={`theme-${event.coverTheme}`}
        style={{
          borderRadius: 'var(--radius-md)',
          padding: '20px',
          color: '#fff',
          marginBottom: 20,
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 8,
            marginBottom: 10,
          }}
        >
          <span className="cover-pill">{event.format}</span>
          <span className="cover-pill">{dayLabel}</span>
          {studentRsvp ? (
            <span
              className="cover-pill"
              style={{ background: 'rgba(21, 115, 71, 0.92)' }}
            >
              {studentRsvp.status === 'going' ? '✓ You are Going' : '⏳ On Waitlist'}
            </span>
          ) : null}
        </div>
        <h3
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '1.8rem',
            fontWeight: 400,
            lineHeight: 1.12,
            margin: '0 0 6px',
          }}
        >
          {event.title}
        </h3>
        <p style={{ margin: 0, opacity: 0.9, fontSize: '0.94rem' }}>
          {event.subtitle}
        </p>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 12,
          marginBottom: 20,
        }}
      >
        <div
          style={{
            padding: 14,
            borderRadius: 'var(--radius-sm)',
            background: 'var(--bg-canvas)',
            border: '1px solid var(--border-hairline)',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontWeight: 700,
              fontSize: '0.84rem',
              marginBottom: 4,
            }}
          >
            <Clock size={15} color="var(--brand-primary)" />
            <span>Date &amp; Time</span>
          </div>
          <div style={{ fontSize: '0.88rem' }}>{fullDate}</div>
          <div style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
            {timeRange}
          </div>
        </div>

        <div
          style={{
            padding: 14,
            borderRadius: 'var(--radius-sm)',
            background: 'var(--bg-canvas)',
            border: '1px solid var(--border-hairline)',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontWeight: 700,
              fontSize: '0.84rem',
              marginBottom: 4,
            }}
          >
            <MapPin size={15} color="var(--brand-primary)" />
            <span>Campus Location</span>
          </div>
          <div style={{ fontSize: '0.88rem' }}>{event.location}</div>
          <div style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
            Building Code: <strong>{event.buildingCode}</strong>
          </div>
        </div>
      </div>

      <div style={{ marginBottom: 20 }}>
        <h4 style={{ margin: '0 0 8px', fontSize: '0.92rem', fontWeight: 700 }}>
          About this event
        </h4>
        <p
          style={{
            margin: 0,
            color: 'var(--ink-secondary)',
            lineHeight: 1.6,
            fontSize: '0.92rem',
          }}
        >
          {event.description}
        </p>
      </div>

      {event.perks.length > 0 ? (
        <div style={{ marginBottom: 20 }}>
          <h4 style={{ margin: '0 0 8px', fontSize: '0.92rem', fontWeight: 700 }}>
            Included Perks
          </h4>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {event.perks.map((perk) => (
              <Badge
                key={perk}
                tone={perk === 'Free Food' ? 'accent' : 'brand'}
                icon={perk === 'Free Food' ? <Utensils size={12} /> : undefined}
              >
                {perk}
              </Badge>
            ))}
          </div>
        </div>
      ) : null}

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          padding: 14,
          borderRadius: 'var(--radius-sm)',
          background: 'var(--bg-subtle)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span
            style={{
              width: 38,
              height: 38,
              borderRadius: 'var(--radius-sm)',
              background: 'var(--bg-surface)',
              display: 'grid',
              placeItems: 'center',
              border: '1px solid var(--border-hairline)',
            }}
          >
            <Building2 size={18} color="var(--brand-primary)" />
          </span>
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>
              {event.hostName}
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>
              {event.hostDepartment}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Users size={16} color="var(--ink-secondary)" />
          <span style={{ fontSize: '0.84rem', fontWeight: 600 }}>
            {goingAttendees.length} / {event.capacity} attending
            {metrics.waitlistCount > 0 ? ` • ${metrics.waitlistCount} waitlisted` : ''}
          </span>
        </div>
      </div>
    </Modal>
  );
};
