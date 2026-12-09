import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  CalendarPlus,
  CheckCircle2,
  Copy,
  Edit3,
  Eye,
  EyeOff,
  RotateCcw,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import { formatEventSchedule, getEventMetrics } from '../../domain/eventRules';
import type { CampusEvent, EventFormInput, EventStatus } from '../../domain/types';
import { useCampusGuide } from '../../state/CampusGuideContext';
import { Badge } from '../ui/Badge';
import { EmptyState } from '../ui/EmptyState';
import { Modal } from '../ui/Modal';
import { AttendeeDrawer } from './AttendeeDrawer';
import { EventFormModal } from './EventFormModal';

export const HostDashboardView: React.FC = () => {
  const {
    events,
    host,
    createEvent,
    updateEvent,
    updateEventStatus,
    duplicateEvent,
    deleteEvent,
    openEventDetail,
    resetDemoData,
  } = useCampusGuide();

  const [scope, setScope] = useState<'mine' | 'all'>('mine');
  const [statusFilter, setStatusFilter] = useState<'all' | EventStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CampusEvent | null>(null);
  const [rosterEventId, setRosterEventId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CampusEvent | null>(null);

  const scopedEvents = useMemo(() => {
    return scope === 'mine'
      ? events.filter((e) => e.hostId === host.id)
      : events;
  }, [events, scope, host.id]);

  const kpis = useMemo(() => {
    const published = scopedEvents.filter((e) => e.status === 'published');
    let totalGoing = 0;
    let totalCapacity = 0;
    let totalWaitlist = 0;
    let totalCheckIns = 0;

    for (const ev of published) {
      const m = getEventMetrics(ev);
      totalGoing += m.goingCount;
      totalCapacity += ev.capacity;
      totalWaitlist += m.waitlistCount;
      totalCheckIns += m.checkedInCount;
    }

    const avgFill =
      totalCapacity > 0 ? Math.round((totalGoing / totalCapacity) * 100) : 0;

    return {
      publishedCount: published.length,
      draftCount: scopedEvents.filter((e) => e.status === 'draft').length,
      totalGoing,
      totalWaitlist,
      avgFill,
      totalCheckIns,
    };
  }, [scopedEvents]);

  const filteredListings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return scopedEvents
      .filter((ev) => {
        if (statusFilter !== 'all' && ev.status !== statusFilter) return false;
        if (q) {
          const hay = `${ev.title} ${ev.location} ${ev.buildingCode} ${ev.category}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort(
        (a, b) =>
          new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
      );
  }, [scopedEvents, statusFilter, searchQuery]);

  const rosterEvent = events.find((e) => e.id === rosterEventId) ?? null;

  const handleOpenCreate = () => {
    setEditingEvent(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (event: CampusEvent) => {
    setEditingEvent(event);
    setIsFormOpen(true);
  };

  const handleFormSubmit = (input: EventFormInput) => {
    if (editingEvent) {
      updateEvent(editingEvent.id, input);
    } else {
      createEvent(input);
    }
  };

  const statusBadge = (status: EventStatus) => {
    if (status === 'published') return <Badge tone="success">Published</Badge>;
    if (status === 'draft') return <Badge tone="warning">Draft</Badge>;
    return <Badge tone="neutral">Archived</Badge>;
  };

  return (
    <section aria-label="Event Host Dashboard">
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
            Event Host Studio &bull; {host.department}
          </span>
          <h1 className="section-heading" style={{ fontSize: '2rem', marginTop: 4 }}>
            Manage Campus Listings
          </h1>
          <p style={{ margin: '4px 0 0', color: 'var(--ink-secondary)' }}>
            Publish new events, monitor seat fill rates, and run door check-ins seamlessly.
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={resetDemoData}
            title="Restore initial sample events"
          >
            <RotateCcw size={16} />
            <span>Reset Demo</span>
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleOpenCreate}
          >
            <CalendarPlus size={17} />
            <span>Create Event</span>
          </button>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-top">
            <span>Active Listings</span>
            <span className="kpi-icon">
              <Eye size={16} />
            </span>
          </div>
          <div className="kpi-value">{kpis.publishedCount}</div>
          <div className="kpi-sub">{kpis.draftCount} saved as draft</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span>Confirmed RSVPs</span>
            <span className="kpi-icon">
              <Users size={16} />
            </span>
          </div>
          <div className="kpi-value">{kpis.totalGoing}</div>
          <div className="kpi-sub">
            {kpis.totalWaitlist > 0
              ? `${kpis.totalWaitlist} students waitlisted`
              : 'All seats currently open'}
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span>Avg Capacity Fill</span>
            <span className="kpi-icon">
              <BarChart3 size={16} />
            </span>
          </div>
          <div className="kpi-value">{kpis.avgFill}%</div>
          <div className="kpi-sub">Across published events</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span>Door Check-ins</span>
            <span className="kpi-icon">
              <CheckCircle2 size={16} />
            </span>
          </div>
          <div className="kpi-value">{kpis.totalCheckIns}</div>
          <div className="kpi-sub">Live attendance verified</div>
        </div>
      </div>

      <div className="panel-card">
        <div className="panel-toolbar">
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
            <div className="role-switcher" role="group" aria-label="Listing ownership scope">
              <button
                type="button"
                className={`role-option ${scope === 'mine' ? 'is-active' : ''}`}
                onClick={() => setScope('mine')}
              >
                My Org ({events.filter((e) => e.hostId === host.id).length})
              </button>
              <button
                type="button"
                className={`role-option ${scope === 'all' ? 'is-active' : ''}`}
                onClick={() => setScope('all')}
              >
                All Campus ({events.length})
              </button>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {(['all', 'published', 'draft', 'archived'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  className={`filter-chip ${statusFilter === st ? 'is-active' : ''}`}
                  onClick={() => setStatusFilter(st)}
                >
                  {st === 'all'
                    ? 'All Statuses'
                    : st.charAt(0).toUpperCase() + st.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="search-input-wrap" style={{ minWidth: 240, maxWidth: 320 }}>
            <Search size={16} className="search-icon" />
            <input
              type="search"
              className="text-input search-input"
              placeholder="Filter listings..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {filteredListings.length === 0 ? (
          <div style={{ padding: 24 }}>
            <EmptyState
              icon={<CalendarPlus size={22} />}
              title="No matching listings"
              description="Create a new campus event or adjust your status filter."
              action={
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={handleOpenCreate}
                >
                  Create Event
                </button>
              }
            />
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="host-table-wrap host-table-desktop">
              <table className="host-table">
                <thead>
                  <tr>
                    <th>Event</th>
                    <th>Schedule &amp; Venue</th>
                    <th>Status</th>
                    <th>Capacity</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredListings.map((ev) => {
                    const m = getEventMetrics(ev);
                    const { dayLabel, timeRange } = formatEventSchedule(
                      ev.startTime,
                      ev.endTime
                    );

                    return (
                      <tr key={ev.id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <span
                              className={`theme-${ev.coverTheme}`}
                              style={{
                                width: 10,
                                height: 38,
                                borderRadius: 'var(--radius-full)',
                                flexShrink: 0,
                              }}
                            />
                            <div>
                              <button
                                type="button"
                                onClick={() => openEventDetail(ev.id)}
                                style={{
                                  border: 'none',
                                  background: 'transparent',
                                  padding: 0,
                                  fontWeight: 700,
                                  fontSize: '0.94rem',
                                  textAlign: 'left',
                                }}
                              >
                                {ev.title}
                              </button>
                              <div
                                style={{
                                  fontSize: '0.78rem',
                                  color: 'var(--ink-secondary)',
                                  marginTop: 2,
                                }}
                              >
                                {ev.category} &bull; {ev.format}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td>
                          <div style={{ fontSize: '0.86rem', fontWeight: 600 }}>
                            {dayLabel} &bull; {timeRange}
                          </div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>
                            {ev.location} ({ev.buildingCode})
                          </div>
                        </td>

                        <td>{statusBadge(ev.status)}</td>

                        <td style={{ minWidth: 155 }}>
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              fontSize: '0.8rem',
                              fontWeight: 600,
                              marginBottom: 5,
                            }}
                          >
                            <span>
                              {m.goingCount}/{ev.capacity}
                            </span>
                            <span style={{ color: 'var(--ink-muted)' }}>
                              {m.fillPercentage}%
                              {m.waitlistCount > 0 ? ` (+${m.waitlistCount} WL)` : ''}
                            </span>
                          </div>
                          <div className="capacity-bar-track">
                            <div
                              className={`capacity-bar-fill ${m.isFull ? 'is-full' : ''}`}
                              style={{ width: `${m.fillPercentage}%` }}
                            />
                          </div>
                        </td>

                        <td>
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'flex-end',
                              gap: 6,
                            }}
                          >
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => setRosterEventId(ev.id)}
                              title="Manage attendees & check-ins"
                            >
                              <Users size={14} />
                              <span>Roster ({ev.attendees.length})</span>
                            </button>

                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              onClick={() => handleOpenEdit(ev)}
                              title="Edit listing"
                              aria-label={`Edit ${ev.title}`}
                            >
                              <Edit3 size={15} />
                            </button>

                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              onClick={() =>
                                updateEventStatus(
                                  ev.id,
                                  ev.status === 'published' ? 'draft' : 'published'
                                )
                              }
                              title={
                                ev.status === 'published'
                                  ? 'Move to drafts'
                                  : 'Publish listing'
                              }
                              aria-label={
                                ev.status === 'published'
                                  ? `Unpublish ${ev.title}`
                                  : `Publish ${ev.title}`
                              }
                            >
                              {ev.status === 'published' ? (
                                <EyeOff size={15} />
                              ) : (
                                <Eye size={15} />
                              )}
                            </button>

                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              onClick={() => duplicateEvent(ev.id)}
                              title="Duplicate as draft"
                              aria-label={`Duplicate ${ev.title}`}
                            >
                              <Copy size={15} />
                            </button>

                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              onClick={() => setDeleteTarget(ev)}
                              title="Delete listing"
                              aria-label={`Delete ${ev.title}`}
                              style={{ color: 'var(--status-danger)' }}
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="host-mobile-cards">
              {filteredListings.map((ev) => {
                const m = getEventMetrics(ev);
                const { dayLabel, timeRange } = formatEventSchedule(
                  ev.startTime,
                  ev.endTime
                );
                return (
                  <div
                    key={ev.id}
                    style={{
                      border: '1px solid var(--border-hairline)',
                      borderRadius: 'var(--radius-sm)',
                      padding: 14,
                      background: 'var(--bg-canvas)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        gap: 8,
                      }}
                    >
                      <div>
                        <strong style={{ fontSize: '0.96rem' }}>{ev.title}</strong>
                        <div
                          style={{
                            fontSize: '0.78rem',
                            color: 'var(--ink-secondary)',
                            marginTop: 2,
                          }}
                        >
                          {dayLabel} &bull; {timeRange} &bull; {ev.buildingCode}
                        </div>
                      </div>
                      {statusBadge(ev.status)}
                    </div>

                    <div className="capacity-row">
                      <span>
                        {m.goingCount}/{ev.capacity} going ({m.fillPercentage}%)
                      </span>
                      <span>{m.checkedInCount} checked in</span>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setRosterEventId(ev.id)}
                      >
                        <Users size={14} />
                        <span>Roster ({ev.attendees.length})</span>
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleOpenEdit(ev)}
                      >
                        <Edit3 size={14} />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() =>
                          updateEventStatus(
                            ev.id,
                            ev.status === 'published' ? 'draft' : 'published'
                          )
                        }
                      >
                        {ev.status === 'published' ? 'Unpublish' : 'Publish'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger-soft btn-sm"
                        onClick={() => setDeleteTarget(ev)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      <EventFormModal
        isOpen={isFormOpen}
        editingEvent={editingEvent}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleFormSubmit}
      />

      <AttendeeDrawer
        event={rosterEvent}
        onClose={() => setRosterEventId(null)}
      />

      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Event Listing?"
        footer={
          <>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setDeleteTarget(null)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-danger-soft btn-sm"
              onClick={() => {
                if (deleteTarget) {
                  deleteEvent(deleteTarget.id);
                  setDeleteTarget(null);
                }
              }}
            >
              Confirm Delete
            </button>
          </>
        }
      >
        <p style={{ margin: 0, color: 'var(--ink-secondary)' }}>
          Are you sure you want to permanently delete{' '}
          <strong style={{ color: 'var(--ink-primary)' }}>
            {deleteTarget?.title}
          </strong>
          ? This will also remove its {deleteTarget?.attendees.length ?? 0} attendee
          records.
        </p>
      </Modal>
    </section>
  );
};
