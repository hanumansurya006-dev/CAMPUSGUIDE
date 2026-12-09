import React from 'react';
import { CalendarCheck, Compass, LayoutDashboard } from 'lucide-react';
import { getStudentRsvp } from '../../domain/eventRules';
import { useCampusGuide } from '../../state/CampusGuideContext';

export const MobileNav: React.FC = () => {
  const { events, student, role, studentTab, setRole, setStudentTab } =
    useCampusGuide();

  const rsvpCount = events.filter(
    (ev) => ev.status === 'published' && Boolean(getStudentRsvp(ev, student.id))
  ).length;

  return (
    <nav className="mobile-nav" aria-label="Mobile navigation">
      <button
        type="button"
        className={`mobile-nav-btn ${role === 'student' && studentTab === 'discover' ? 'is-active' : ''}`}
        onClick={() => {
          setRole('student');
          setStudentTab('discover');
        }}
      >
        <Compass size={20} />
        <span>Discover</span>
      </button>

      <button
        type="button"
        className={`mobile-nav-btn ${role === 'student' && studentTab === 'rsvps' ? 'is-active' : ''}`}
        onClick={() => {
          setRole('student');
          setStudentTab('rsvps');
        }}
      >
        <CalendarCheck size={20} />
        <span>My RSVPs</span>
        {rsvpCount > 0 ? <span className="mobile-nav-badge">{rsvpCount}</span> : null}
      </button>

      <button
        type="button"
        className={`mobile-nav-btn ${role === 'host' ? 'is-active' : ''}`}
        onClick={() => setRole('host')}
      >
        <LayoutDashboard size={20} />
        <span>Host Studio</span>
      </button>
    </nav>
  );
};
