import FormSection from '../components/FormSection';
import { useEffect, useState } from 'react';
import AppLayout from '../components/AppLayout';
import PageHeading from '../components/PageHeading';
import { collegeApi } from '../utils/api';
import { getSession } from '../utils/userSession';

const eventTypes = [
  ['workshop', 'Workshop'], ['career_fair', 'Career fair'], ['seminar', 'Seminar'],
  ['prep_session', 'Preparation session'], ['hackathon', 'Hackathon'],
];

export default function CollegeEvents() {
  const collegeId = getSession()?.id;
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    collegeApi.getEvents({ collegeId })
      .then((data) => { if (active) setEvents(data.events); })
      .catch((err) => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [collegeId]);

  async function createEvent(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setSaving(true);
    setError('');
    try {
      const result = await collegeApi.createEvent(Object.fromEntries(new FormData(form)));
      setEvents((current) => [...current, result.event].sort((a, b) => a.eventDate.localeCompare(b.eventDate)));
      form.reset();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppLayout role="college">
      <PageHeading title="College events" description="Publish workshops, career fairs, seminars, and hackathons for your students." />
      {error && <p role="alert" className="alert alert-danger">{error}</p>}
      <div className="row g-4">
        <div className="col-lg-7">
          <h2 className="h5 mb-3">Published events</h2>
          {loading && <p role="status">Loading events…</p>}
          {!loading && !error && !events.length && <p className="text-muted">No events published yet.</p>}
          <ul className="list-unstyled d-grid gap-3">
            {events.map((event) => (
              <li key={event.id} className="card card-body">
                <p className="text-muted small mb-1"><time dateTime={event.eventDate}>{event.eventDate}</time> · {event.location}</p>
                <h3 className="h5">{event.title}</h3>
                <p className="mb-0">{event.description}</p>
              </li>
            ))}
          </ul>
        </div>
        <div className="col-lg-5">
          <form className="card card-body" onSubmit={createEvent}>
            <h2 className="h5 mb-3">Publish an event</h2>
            <FormSection title="Event details" icon="calendar-plus">
            <label htmlFor="event-title" className="form-label">Event name</label>
            <input id="event-title" name="title" className="form-control mb-3" required maxLength={120} />
            <label htmlFor="event-type" className="form-label">Event type</label>
            <select id="event-type" name="type" className="form-select mb-3">
              {eventTypes.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
            </select>
            </FormSection>
            <FormSection title="Time and place" icon="geo-alt">
            <label htmlFor="event-date" className="form-label">Date</label>
            <input id="event-date" type="date" name="eventDate" className="form-control mb-3" required />
            <label htmlFor="event-location" className="form-label">Location</label>
            <input id="event-location" name="location" className="form-control mb-3" required maxLength={160} />
            </FormSection>
            <FormSection title="Event overview" icon="card-text">
            <label htmlFor="event-description" className="form-label">Description</label>
            <textarea id="event-description" name="description" className="form-control mb-3" required maxLength={2000} rows={3} />
            </FormSection>
            <button className="btn btn-primary align-self-start mt-3" disabled={saving} type="submit">
              {saving ? 'Publishing…' : 'Publish event'}
            </button>
          </form>
        </div>
      </div>
    </AppLayout>
  );
}
