import React, { useEffect, useState } from 'react';
import type {
  CampusEvent,
  CoverTheme,
  EventCategory,
  EventFormInput,
  EventFormat,
  EventPerk,
  EventStatus,
} from '../../domain/types';
import { Modal } from '../ui/Modal';

const CATEGORIES: EventCategory[] = [
  'Career & Tech',
  'Arts & Culture',
  'Academic',
  'Clubs & Orgs',
  'Sports & Rec',
  'Wellness',
  'Social',
];

const FORMATS: EventFormat[] = ['In-Person', 'Hybrid', 'Virtual'];

const PERKS: EventPerk[] = [
  'Free Food',
  'Swag',
  'Career Credit',
  'Live Music',
  'Certificate',
  'Open to All',
];

const THEMES: Array<{ id: CoverTheme; label: string; color: string }> = [
  { id: 'emerald', label: 'Forest', color: '#164e3f' },
  { id: 'terracotta', label: 'Terracotta', color: '#c8553d' },
  { id: 'indigo', label: 'Indigo', color: '#374793' },
  { id: 'amber', label: 'Amber', color: '#b45309' },
  { id: 'rose', label: 'Rose', color: '#9f1239' },
  { id: 'teal', label: 'Teal', color: '#134e4a' },
];

function toLocalDateTimeInput(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function defaultTimes() {
  const start = new Date();
  start.setDate(start.getDate() + 2);
  start.setHours(17, 0, 0, 0);
  const end = new Date(start);
  end.setHours(18, 30, 0, 0);
  return {
    start: toLocalDateTimeInput(start.toISOString()),
    end: toLocalDateTimeInput(end.toISOString()),
  };
}

interface EventFormModalProps {
  isOpen: boolean;
  editingEvent: CampusEvent | null;
  onClose: () => void;
  onSubmit: (input: EventFormInput) => void;
}

export const EventFormModal: React.FC<EventFormModalProps> = ({
  isOpen,
  editingEvent,
  onClose,
  onSubmit,
}) => {
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<EventCategory>('Clubs & Orgs');
  const [format, setFormat] = useState<EventFormat>('In-Person');
  const [startLocal, setStartLocal] = useState('');
  const [endLocal, setEndLocal] = useState('');
  const [location, setLocation] = useState('');
  const [buildingCode, setBuildingCode] = useState('');
  const [capacity, setCapacity] = useState(40);
  const [perks, setPerks] = useState<EventPerk[]>(['Open to All']);
  const [coverTheme, setCoverTheme] = useState<CoverTheme>('emerald');
  const [featured, setFeatured] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!isOpen) return;
    setErrors({});
    if (editingEvent) {
      setTitle(editingEvent.title);
      setSubtitle(editingEvent.subtitle);
      setDescription(editingEvent.description);
      setCategory(editingEvent.category);
      setFormat(editingEvent.format);
      setStartLocal(toLocalDateTimeInput(editingEvent.startTime));
      setEndLocal(toLocalDateTimeInput(editingEvent.endTime));
      setLocation(editingEvent.location);
      setBuildingCode(editingEvent.buildingCode);
      setCapacity(editingEvent.capacity);
      setPerks(editingEvent.perks);
      setCoverTheme(editingEvent.coverTheme);
      setFeatured(Boolean(editingEvent.featured));
    } else {
      const defaults = defaultTimes();
      setTitle('');
      setSubtitle('');
      setDescription('');
      setCategory('Clubs & Orgs');
      setFormat('In-Person');
      setStartLocal(defaults.start);
      setEndLocal(defaults.end);
      setLocation('');
      setBuildingCode('');
      setCapacity(40);
      setPerks(['Open to All']);
      setCoverTheme('emerald');
      setFeatured(false);
    }
  }, [isOpen, editingEvent]);

  const togglePerk = (perk: EventPerk) => {
    setPerks((prev) =>
      prev.includes(perk) ? prev.filter((p) => p !== perk) : [...prev, perk]
    );
  };

  const handleSave = (targetStatus: EventStatus) => {
    const nextErrors: Record<string, string> = {};
    if (!title.trim()) nextErrors.title = 'Event title is required.';
    if (!subtitle.trim()) nextErrors.subtitle = 'Short summary is required.';
    if (!location.trim()) nextErrors.location = 'Campus location is required.';
    if (!buildingCode.trim()) nextErrors.buildingCode = 'Building code is required.';
    if (!startLocal || !endLocal) {
      nextErrors.schedule = 'Start and end time are required.';
    } else if (new Date(endLocal) <= new Date(startLocal)) {
      nextErrors.schedule = 'End time must be after start time.';
    }
    if (!Number.isFinite(capacity) || capacity < 1) {
      nextErrors.capacity = 'Capacity must be at least 1.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSubmit({
      title: title.trim(),
      subtitle: subtitle.trim(),
      description:
        description.trim() ||
        subtitle.trim(),
      category,
      format,
      status: targetStatus,
      startTime: new Date(startLocal).toISOString(),
      endTime: new Date(endLocal).toISOString(),
      location: location.trim(),
      buildingCode: buildingCode.trim().toUpperCase(),
      capacity: Math.round(capacity),
      perks,
      coverTheme,
      featured,
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingEvent ? 'Edit Event Listing' : 'Create New Campus Event'}
      wide
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => handleSave('draft')}
            >
              Save as Draft
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => handleSave('published')}
            >
              {editingEvent?.status === 'published' ? 'Save Changes' : 'Publish Listing'}
            </button>
          </div>
        </>
      }
    >
      <div className="form-grid">
        <div className="form-field">
          <label className="form-label" htmlFor="evt-title">
            Event Title *
          </label>
          <input
            id="evt-title"
            className="text-input"
            placeholder="e.g. Spring Startup Pitch Mixer"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          {errors.title ? <span className="form-error">{errors.title}</span> : null}
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="evt-subtitle">
            One-line Subtitle *
          </label>
          <input
            id="evt-subtitle"
            className="text-input"
            placeholder="What will students experience?"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
          />
          {errors.subtitle ? <span className="form-error">{errors.subtitle}</span> : null}
        </div>

        <div className="form-grid form-grid-2">
          <div className="form-field">
            <label className="form-label" htmlFor="evt-category">
              Category
            </label>
            <select
              id="evt-category"
              className="select-input"
              value={category}
              onChange={(e) => setCategory(e.target.value as EventCategory)}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="evt-format">
              Format
            </label>
            <select
              id="evt-format"
              className="select-input"
              value={format}
              onChange={(e) => setFormat(e.target.value as EventFormat)}
            >
              {FORMATS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-grid form-grid-2">
          <div className="form-field">
            <label className="form-label" htmlFor="evt-start">
              Start Date &amp; Time *
            </label>
            <input
              id="evt-start"
              type="datetime-local"
              className="text-input"
              value={startLocal}
              onChange={(e) => setStartLocal(e.target.value)}
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="evt-end">
              End Date &amp; Time *
            </label>
            <input
              id="evt-end"
              type="datetime-local"
              className="text-input"
              value={endLocal}
              onChange={(e) => setEndLocal(e.target.value)}
            />
          </div>
        </div>
        {errors.schedule ? <span className="form-error">{errors.schedule}</span> : null}

        <div className="form-grid form-grid-2">
          <div className="form-field">
            <label className="form-label" htmlFor="evt-location">
              Venue / Room *
            </label>
            <input
              id="evt-location"
              className="text-input"
              placeholder="e.g. Memorial Union, Room 210"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
            {errors.location ? <span className="form-error">{errors.location}</span> : null}
          </div>

          <div className="form-grid form-grid-2">
            <div className="form-field">
              <label className="form-label" htmlFor="evt-bldg">
                Building Code *
              </label>
              <input
                id="evt-bldg"
                className="text-input"
                placeholder="MUB 210"
                value={buildingCode}
                onChange={(e) => setBuildingCode(e.target.value)}
              />
              {errors.buildingCode ? (
                <span className="form-error">{errors.buildingCode}</span>
              ) : null}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="evt-cap">
                Seat Capacity *
              </label>
              <input
                id="evt-cap"
                type="number"
                min={1}
                max={2000}
                className="text-input"
                value={capacity}
                onChange={(e) => setCapacity(Number(e.target.value))}
              />
              {errors.capacity ? (
                <span className="form-error">{errors.capacity}</span>
              ) : null}
            </div>
          </div>
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="evt-desc">
            Full Description
          </label>
          <textarea
            id="evt-desc"
            rows={3}
            className="textarea-input"
            placeholder="Share agenda, speakers, what to bring, and accessibility notes..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="form-field">
          <span className="form-label">Student Perks</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {PERKS.map((perk) => {
              const selected = perks.includes(perk);
              return (
                <button
                  key={perk}
                  type="button"
                  className={`filter-chip ${selected ? 'is-active' : ''}`}
                  onClick={() => togglePerk(perk)}
                >
                  {perk}
                </button>
              );
            })}
          </div>
        </div>

        <div className="form-grid form-grid-2" style={{ alignItems: 'center' }}>
          <div className="form-field">
            <span className="form-label">Card Theme</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {THEMES.map((theme) => (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => setCoverTheme(theme.id)}
                  title={theme.label}
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 'var(--radius-full)',
                    background: theme.color,
                    border:
                      coverTheme === theme.id
                        ? '3px solid var(--ink-primary)'
                        : '2px solid transparent',
                  }}
                  aria-label={`Select ${theme.label} theme`}
                />
              ))}
            </div>
          </div>

          <label
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              fontSize: '0.88rem',
              fontWeight: 600,
              cursor: 'pointer',
              marginTop: 14,
            }}
          >
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              style={{ width: 17, height: 17, accentColor: 'var(--brand-primary)' }}
            />
            <span>Highlight as Featured Campus Event</span>
          </label>
        </div>
      </div>
    </Modal>
  );
};
