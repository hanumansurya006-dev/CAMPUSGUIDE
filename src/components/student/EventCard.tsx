import React from 'react';
import {
  Calendar,
  Check,
  Clock,
  MapPin,
  Sparkles,
  Users,
  Utensils,
} from 'lucide-react';
import {
  formatEventSchedule,
  getEventMetrics,
  getStudentRsvp,
} from '../../domain/eventRules';
import type { CampusEvent } from '../../domain/types';
import { useCampusGuide } from '../../state/CampusGuideContext';
import { Badge } from '../ui/Badge';

interface EventCardProps {
  event: CampusEvent;
}

export const EventCard: React.FC<EventCardProps> = ({ event }) => {
  const { student, openEventDetail, toggleRsvp } = useCampusGuide();
  const metrics = getEventMetrics(event);
  const studentRsvp = getStudentRsvp(event, student.id);
  const { dayLabel, timeRange } = formatEventSchedule(
    event.startTime,
    event.endTime
  );

  const barClass = metrics.isFull
    ? 'is-full'
    : metrics.fillPercentage >= 80
      ? 'is-high'
      : '';

  return (
    <article className="event-card">
      <div
        className={`event-card-cover theme-${event.coverTheme}`}
        onClick={() => openEventDetail(event.id)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openEventDetail(event.id);
          }
        }}
        aria-label={`View details for ${event.title}`}
      >
        <div className="cover-top-row">
          <span className="cover-pill">{event.category}</span>
          {event.featured ? (
            <span className="cover-pill">
              <Sparkles size={12} />
              Featured
            </span>
          ) : (
            <span className="cover-pill">{event.format}</span>
          )}
        </div>
        <span className="cover-date-tag">
          {dayLabel} &bull; {timeRange}
        </span>
      </div>

      <div className="event-card-body">
        <div>
          <h3
            className="event-card-title"
            onClick={() => openEventDetail(event.id)}
          >
            {event.title}
          </h3>
          <p className="event-card-subtitle" style={{ marginTop: 4 }}>
            {event.subtitle}
          </p>
        </div>

        <div className="event-meta-list">
          <div className="event-meta-item">
            <MapPin size={15} color="var(--ink-muted)" />
            <span>
              {event.location}{' '}
              <strong style={{ color: 'var(--ink-primary)' }}>
                ({event.buildingCode})
              </strong>
            </span>
          </div>
          <div className="event-meta-item">
            <Users size={15} color="var(--ink-muted)" />
            <span>Hosted by {event.hostName}</span>
          </div>
        </div>

        {event.perks.length > 0 ? (
          <div className="perks-row">
            {event.perks.slice(0, 3).map((perk) => (
              <Badge
                key={perk}
                tone={perk === 'Free Food' ? 'accent' : 'neutral'}
                icon={perk === 'Free Food' ? <Utensils size={11} /> : undefined}
              >
                {perk}
              </Badge>
            ))}
          </div>
        ) : null}
      </div>

      <div className="event-card-footer">
        <div>
          <div className="capacity-row" style={{ marginBottom: 6 }}>
            <span>
              {metrics.goingCount} / {event.capacity} going
            </span>
            <span
              style={{
                color: metrics.isFull
                  ? 'var(--brand-accent)'
                  : metrics.spotsRemaining <= 5
                    ? 'var(--status-warning)'
                    : 'var(--status-success)',
              }}
            >
              {metrics.isFull
                ? `Full (${metrics.waitlistCount} waitlisted)`
                : `${metrics.spotsRemaining} spots left`}
            </span>
          </div>
          <div className="capacity-bar-track" aria-hidden="true">
            <div
              className={`capacity-bar-fill ${barClass}`}
              style={{ width: `${metrics.fillPercentage}%` }}
            />
          </div>
        </div>

        <div className="card-action-row">
          {studentRsvp?.status === 'going' ? (
            <button
              type="button"
              className="btn btn-confirmed"
              style={{ flex: 1 }}
              onClick={() => toggleRsvp(event.id)}
              title="Click to cancel your RSVP"
            >
              <Check size={16} />
              <span>Going (Cancel)</span>
            </button>
          ) : studentRsvp?.status === 'waitlisted' ? (
            <button
              type="button"
              className="btn btn-waitlist"
              style={{ flex: 1 }}
              onClick={() => toggleRsvp(event.id)}
              title="Click to leave waitlist"
            >
              <Clock size={16} />
              <span>Waitlisted (Leave)</span>
            </button>
          ) : (
            <button
              type="button"
              className={`btn ${metrics.isFull ? 'btn-secondary' : 'btn-primary'}`}
              style={{ flex: 1 }}
              onClick={() => toggleRsvp(event.id)}
            >
              <Calendar size={16} />
              <span>{metrics.isFull ? 'Join Waitlist' : 'RSVP Spot'}</span>
            </button>
          )}

          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => openEventDetail(event.id)}
          >
            Details
          </button>
        </div>
      </div>
    </article>
  );
};
