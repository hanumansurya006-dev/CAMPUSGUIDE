import React from 'react';
import {
  CalendarSearch,
  CheckCircle2,
  Compass,
  Search,
  Sparkles,
  Utensils,
  X,
} from 'lucide-react';
import { filterAndSortEvents, getStudentRsvp } from '../../domain/eventRules';
import type { EventCategory } from '../../domain/types';
import { useCampusGuide } from '../../state/CampusGuideContext';
import { EmptyState } from '../ui/EmptyState';
import { EventCard } from './EventCard';

const CATEGORIES: Array<EventCategory | 'All'> = [
  'All',
  'Career & Tech',
  'Arts & Culture',
  'Academic',
  'Clubs & Orgs',
  'Sports & Rec',
  'Wellness',
  'Social',
];

export const DiscoveryView: React.FC = () => {
  const {
    events,
    student,
    filters,
    updateFilters,
    resetFilters,
    setStudentTab,
  } = useCampusGuide();

  const publishedEvents = events.filter((e) => e.status === 'published');
  const todayCount = filterAndSortEvents(publishedEvents, {
    search: '',
    category: 'All',
    timeframe: 'today',
    onlyOpenSpots: false,
    onlyFreeFood: false,
    sortBy: 'soonest',
  }).length;

  const myRsvpCount = publishedEvents.filter((e) =>
    Boolean(getStudentRsvp(e, student.id))
  ).length;

  const visibleEvents = filterAndSortEvents(publishedEvents, filters);
  const hasActiveFilters =
    filters.search.trim().length > 0 ||
    filters.category !== 'All' ||
    filters.timeframe !== 'all' ||
    filters.onlyOpenSpots ||
    filters.onlyFreeFood;

  return (
    <section aria-label="Discover campus events">
      <div className="hero-banner">
        <div>
          <span className="hero-eyebrow">
            <Sparkles size={13} />
            Spring Campus Guide
          </span>
          <h1 className="hero-title">
            Discover what&apos;s happening across campus today.
          </h1>
          <p className="hero-subtitle">
            Browse workshops, live music, club showcases, and wellness sessions.
            Reserve your spot in one click or join automatic waitlists.
          </p>
        </div>

        <div className="hero-stats">
          <div className="hero-stat-card">
            <span className="hero-stat-value">{publishedEvents.length}</span>
            <span className="hero-stat-label">Upcoming Events</span>
          </div>
          <div className="hero-stat-card">
            <span className="hero-stat-value">{todayCount}</span>
            <span className="hero-stat-label">Happening Today</span>
          </div>
          <button
            type="button"
            className="hero-stat-card"
            onClick={() => setStudentTab('rsvps')}
            style={{
              textAlign: 'left',
              color: '#fff',
              cursor: 'pointer',
              transition: 'background-color 0.15s',
            }}
          >
            <span className="hero-stat-value">{myRsvpCount}</span>
            <span className="hero-stat-label">Your RSVPs &rarr;</span>
          </button>
        </div>
      </div>

      <div className="filter-panel">
        <div className="search-row">
          <div className="search-input-wrap">
            <Search size={17} className="search-icon" />
            <input
              type="search"
              className="text-input search-input"
              placeholder="Search by event, building (e.g. INNV 204), club, or perk..."
              value={filters.search}
              onChange={(e) => updateFilters({ search: e.target.value })}
              aria-label="Search campus events"
            />
            {filters.search ? (
              <button
                type="button"
                className="clear-search-btn"
                onClick={() => updateFilters({ search: '' })}
                aria-label="Clear search"
              >
                <X size={13} />
              </button>
            ) : null}
          </div>

          <div className="filter-controls-inline">
            <select
              className="select-input"
              style={{ width: 'auto', minWidth: 140 }}
              value={filters.timeframe}
              onChange={(e) =>
                updateFilters({
                  timeframe: e.target.value as 'all' | 'today' | 'week',
                })
              }
              aria-label="Filter by timeframe"
            >
              <option value="all">All Upcoming</option>
              <option value="today">Today Only</option>
              <option value="week">Next 7 Days</option>
            </select>

            <select
              className="select-input"
              style={{ width: 'auto', minWidth: 150 }}
              value={filters.sortBy}
              onChange={(e) =>
                updateFilters({
                  sortBy: e.target.value as 'soonest' | 'popular' | 'spots',
                })
              }
              aria-label="Sort events"
            >
              <option value="soonest">Sort: Soonest</option>
              <option value="popular">Sort: Most Popular</option>
              <option value="spots">Sort: Most Spots Left</option>
            </select>

            <button
              type="button"
              className={`filter-chip ${filters.onlyOpenSpots ? 'is-active' : ''}`}
              onClick={() =>
                updateFilters({ onlyOpenSpots: !filters.onlyOpenSpots })
              }
              aria-pressed={filters.onlyOpenSpots}
            >
              <CheckCircle2 size={14} />
              <span>Open Spots</span>
            </button>

            <button
              type="button"
              className={`filter-chip ${filters.onlyFreeFood ? 'is-accent-active' : ''}`}
              onClick={() =>
                updateFilters({ onlyFreeFood: !filters.onlyFreeFood })
              }
              aria-pressed={filters.onlyFreeFood}
            >
              <Utensils size={14} />
              <span>Free Food</span>
            </button>
          </div>
        </div>

        <div className="chip-scroll" role="tablist" aria-label="Event categories">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={filters.category === category}
              className={`filter-chip ${filters.category === category ? 'is-active' : ''}`}
              onClick={() => updateFilters({ category })}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      <div className="results-bar">
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
          <h2 className="section-heading">
            {filters.category === 'All' ? 'All Campus Events' : filters.category}
          </h2>
          <span style={{ fontSize: '0.85rem', color: 'var(--ink-muted)' }}>
            {visibleEvents.length} {visibleEvents.length === 1 ? 'listing' : 'listings'}
          </span>
        </div>

        {hasActiveFilters ? (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={resetFilters}
          >
            Reset filters
          </button>
        ) : null}
      </div>

      {visibleEvents.length === 0 ? (
        <EmptyState
          icon={<CalendarSearch size={22} />}
          title="No campus events match those filters"
          description="Try broadening your search keywords, switching to All Upcoming dates, or clearing the category filter."
          action={
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={resetFilters}
            >
              <Compass size={15} />
              <span>Show all upcoming events</span>
            </button>
          }
        />
      ) : (
        <div className="events-grid">
          {visibleEvents.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      )}
    </section>
  );
};
