import React, { useEffect, useState } from 'react';
import {
  ArrowUpCircle,
  CheckCircle2,
  Download,
  Search,
  UserCheck,
  Users,
} from 'lucide-react';
import { buildAttendeesCsv, getEventMetrics } from '../../domain/eventRules';
import type { CampusEvent } from '../../domain/types';
import { useCampusGuide } from '../../state/CampusGuideContext';
import { Badge } from '../ui/Badge';
import { EmptyState } from '../ui/EmptyState';
import { Modal } from '../ui/Modal';

interface AttendeeDrawerProps {
  event: CampusEvent | null;
  onClose: () => void;
}

export const AttendeeDrawer: React.FC<AttendeeDrawerProps> = ({
  event,
  onClose,
}) => {
  const { toggleAttendeeCheckIn, promoteAttendee, showToast } = useCampusGuide();
  const [query, setQuery] = useState('');
  const [segment, setSegment] = useState<'all' | 'going' | 'waitlisted' | 'checked_in'>('all');

  useEffect(() => {
    setQuery('');
    setSegment('all');
  }, [event?.id]);

  if (!event) return null;

  const metrics = getEventMetrics(event);
  const normalizedQuery = query.trim().toLowerCase();

  const filteredAttendees = event.attendees.filter((a) => {
    if (segment === 'going' && a.status !== 'going') return false;
    if (segment === 'waitlisted' && a.status !== 'waitlisted') return false;
    if (segment === 'checked_in' && !a.checkedIn) return false;

    if (normalizedQuery) {
      const hay = `${a.name} ${a.email} ${a.major} ${a.classYear}`.toLowerCase();
      if (!hay.includes(normalizedQuery)) return false;
    }
    return true;
  });

  const handleExportCsv = () => {
    const csv = buildAttendeesCsv(event);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${event.id}-attendees.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Exported attendee roster CSV.', 'info');
  };

  return (
    <Modal
      isOpen={Boolean(event)}
      onClose={onClose}
      title={`Roster — ${event.title}`}
      wide
      footer={
        <>
          <span style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
            {metrics.checkedInCount} checked in &bull; {metrics.goingCount}/{event.capacity} confirmed
          </span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleExportCsv}
              disabled={event.attendees.length === 0}
            >
              <Download size={15} />
              <span>Export CSV</span>
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={onClose}>
              Done
            </button>
          </div>
        </>
      }
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          marginBottom: 16,
        }}
      >
        <div className="search-input-wrap" style={{ minWidth: 240 }}>
          <Search size={16} className="search-icon" />
          <input
            type="search"
            className="text-input search-input"
            placeholder="Search student name, email, or major..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          <button
            type="button"
            className={`filter-chip ${segment === 'all' ? 'is-active' : ''}`}
            onClick={() => setSegment('all')}
          >
            All ({event.attendees.length})
          </button>
          <button
            type="button"
            className={`filter-chip ${segment === 'going' ? 'is-active' : ''}`}
            onClick={() => setSegment('going')}
          >
            Confirmed ({metrics.goingCount})
          </button>
          <button
            type="button"
            className={`filter-chip ${segment === 'waitlisted' ? 'is-active' : ''}`}
            onClick={() => setSegment('waitlisted')}
          >
            Waitlist ({metrics.waitlistCount})
          </button>
          <button
            type="button"
            className={`filter-chip ${segment === 'checked_in' ? 'is-active' : ''}`}
            onClick={() => setSegment('checked_in')}
          >
            Checked In ({metrics.checkedInCount})
          </button>
        </div>
      </div>

      {filteredAttendees.length === 0 ? (
        <EmptyState
          icon={<Users size={22} />}
          title="No attendees in this view"
          description="Registered students and waitlisted guests will appear here automatically."
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {filteredAttendees.map((attendee) => (
            <div
              key={attendee.id}
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                padding: '12px 14px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-hairline)',
                background: attendee.checkedIn ? '#f4fbf7' : 'var(--bg-surface)',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <strong style={{ fontSize: '0.92rem' }}>{attendee.name}</strong>
                  <Badge
                    tone={attendee.status === 'going' ? 'success' : 'warning'}
                  >
                    {attendee.status === 'going' ? 'Confirmed' : 'Waitlisted'}
                  </Badge>
                  {attendee.checkedIn ? (
                    <Badge tone="info">Checked In</Badge>
                  ) : null}
                </div>
                <div
                  style={{
                    fontSize: '0.8rem',
                    color: 'var(--ink-secondary)',
                    marginTop: 2,
                  }}
                >
                  {attendee.email} &bull; {attendee.major} &rsquo;{attendee.classYear.slice(2)}
                </div>
              </div>

              <div>
                {attendee.status === 'going' ? (
                  <button
                    type="button"
                    className={`btn btn-sm ${attendee.checkedIn ? 'btn-confirmed' : 'btn-secondary'}`}
                    onClick={() => toggleAttendeeCheckIn(event.id, attendee.id)}
                  >
                    {attendee.checkedIn ? (
                      <>
                        <CheckCircle2 size={15} />
                        <span>Checked In</span>
                      </>
                    ) : (
                      <>
                        <UserCheck size={15} />
                        <span>Check In</span>
                      </>
                    )}
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    onClick={() => promoteAttendee(event.id, attendee.id)}
                  >
                    <ArrowUpCircle size={15} />
                    <span>Promote to Going</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </Modal>
  );
};
