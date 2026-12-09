import React from 'react';
import { Compass, CalendarCheck, LayoutDashboard, GraduationCap, Sparkles } from 'lucide-react';
import { getStudentRsvp } from '../../domain/eventRules';
import { useCampusGuide } from '../../state/CampusGuideContext';

export const AppHeader: React.FC = () => {
  const {
    events,
    student,
    host,
    role,
    studentTab,
    setRole,
    setStudentTab,
  } = useCampusGuide();

  const studentRsvpCount = events.filter(
    (ev) => ev.status === 'published' && Boolean(getStudentRsvp(ev, student.id))
  ).length;

  const initials =
    role === 'student'
      ? student.name
          .split(' ')
          .map((p) => p[0])
          .join('')
      : 'CAB';

  return (
    <header className="app-header">
      <div className="app-header-inner">
        <button
          type="button"
          className="brand-button"
          onClick={() => {
            setRole('student');
            setStudentTab('discover');
          }}
        >
          <span className="brand-mark" aria-hidden="true">
            <Compass size={20} strokeWidth={2.2} />
          </span>
          <span>
            <span className="brand-title">Campus Guide</span>
            <span className="brand-subtitle">Events &amp; Host Hub</span>
          </span>
        </button>

        {role === 'student' ? (
          <nav className="desktop-nav" aria-label="Student navigation">
            <button
              type="button"
              className={`nav-pill ${studentTab === 'discover' ? 'is-active' : ''}`}
              onClick={() => setStudentTab('discover')}
            >
              <Sparkles size={16} />
              <span>Discover Events</span>
            </button>
            <button
              type="button"
              className={`nav-pill ${studentTab === 'rsvps' ? 'is-active' : ''}`}
              onClick={() => setStudentTab('rsvps')}
            >
              <CalendarCheck size={16} />
              <span>My RSVPs</span>
              {studentRsvpCount > 0 ? (
                <span className="nav-count">{studentRsvpCount}</span>
              ) : null}
            </button>
          </nav>
        ) : (
          <nav className="desktop-nav" aria-label="Host navigation">
            <div className="nav-pill is-active" style={{ cursor: 'default' }}>
              <LayoutDashboard size={16} />
              <span>Host Studio &bull; {host.name}</span>
            </div>
          </nav>
        )}

        <div className="header-actions">
          <div className="role-switcher" role="group" aria-label="Switch workspace mode">
            <button
              type="button"
              className={`role-option ${role === 'student' ? 'is-active' : ''}`}
              onClick={() => setRole('student')}
            >
              <GraduationCap size={15} />
              <span>Student</span>
            </button>
            <button
              type="button"
              className={`role-option ${role === 'host' ? 'is-active' : ''}`}
              onClick={() => setRole('host')}
            >
              <LayoutDashboard size={15} />
              <span>Event Host</span>
            </button>
          </div>

          <div className="profile-chip" title={role === 'student' ? student.email : host.department}>
            <span className="avatar-circle">{initials}</span>
            <span>{role === 'student' ? `${student.name} '${student.classYear.slice(2)}` : host.name}</span>
          </div>
        </div>
      </div>
    </header>
  );
};
