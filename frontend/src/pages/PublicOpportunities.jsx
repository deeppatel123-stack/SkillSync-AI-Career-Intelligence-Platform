import { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import PublicNavbar from '../components/PublicNavbar';
import Footer from '../components/Footer';
import { categories, deadlinePassed, usePublicOpenings } from '../utils/publicOpenings';

const typeLabels = Object.fromEntries(categories.map(([key, label]) => [key, label]));
const opportunityTypes = { job: 'Job', internship: 'Internship', hackathon: 'Hackathon', event: 'Event' };
const deadlineFormat = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' });

export default function PublicOpportunities() {
  const [params, setParams] = useSearchParams();
  const type = params.get('type') || 'all';
  const search = params.get('q') || '';
  const selected = params.get('opening');
  const { status, openings, retry } = usePublicOpenings();
  useEffect(() => {
    if (status === 'loaded' && selected) document.getElementById('listing-' + selected)?.scrollIntoView({ block: 'center' });
  }, [status, selected]);

  function updateFilter(key, value) {
    setParams(previous => {
      const next = new URLSearchParams(previous);
      next.delete('opening');
      if (value) next.set(key, value);
      else next.delete(key);
      return next;
    }, { replace: true });
  }

  const query = search.trim().toLowerCase();
  const opportunities = openings.filter((item) => {
    const typeMatches = !Object.hasOwn(typeLabels, type) || type === item.type;
    const queryMatches = [item.title, item.location, item.organizerName, item.description]
      .some((value) => value?.toLowerCase().includes(query));
    return typeMatches && (!query || queryMatches);
  });

  return (
    <div className="landing">
      <a className="site-skip" href="#main-content">Skip to content</a>
      <PublicNavbar />
      <main className="landing-shell public-opportunities" id="main-content" tabIndex={-1}>
        <header>
          <h1>Explore opportunities</h1>
          <p>Browse jobs, internships, hackathons, and campus events posted on SkillSync.</p>
        </header>
        <div className="public-opportunity-filters">
          <label className="public-opportunity-search"><span>Search opportunities</span>
            <input type="search" placeholder="Search by role, organization, or location" value={search} onChange={(event) => updateFilter('q', event.target.value)} />
          </label>
          <label><span>Opportunity type</span>
            <select value={Object.hasOwn(typeLabels, type) ? type : 'all'}
              onChange={(event) => updateFilter('type', event.target.value === 'all' ? '' : event.target.value)}>
              <option value="all">All opportunities</option>
              {Object.entries(typeLabels).map(([key, label]) => <option value={key} key={key}>{label}</option>)}
            </select>
          </label>
        </div>
        {status === 'loading' && <p className="public-opportunity-message" role="status">Loading opportunities…</p>}
        {status === 'error' && <div className="public-opportunity-message" role="alert">
          <p>Opportunities are temporarily unavailable.</p>
          <button className="landing-button landing-button-outline" type="button" onClick={retry}>Try again</button>
        </div>}
        {status === 'loaded' && <>
          <p role="status" className="public-opportunity-total">{opportunities.length} {opportunities.length === 1 ? 'opportunity' : 'opportunities'}</p>
          {!opportunities.length && <p className="public-opportunity-message">{query || type !== 'all' ? 'No opportunities match this search.' : 'No opportunities have been published yet.'}</p>}
          <div className="public-opportunity-grid">
            {opportunities.map((item) => (
              <article className="public-opportunity-card" id={'listing-' + item.id} key={item.id}>
                <span className="public-opportunity-type">{opportunityTypes[item.type] || 'Opportunity'}{deadlinePassed(item) && ' / Closed'}</span>
                <h2>{item.title}</h2>
                <p>{[item.organizerName, item.location].filter(Boolean).join(' · ')}</p>
                {item.deadline && <span className="public-opportunity-deadline"><i className="bi bi-calendar3" aria-hidden="true" /> <time dateTime={item.deadline}>{deadlineFormat.format(new Date(item.deadline))}</time></span>}
                <details open={selected === item.id || undefined}>
                  <summary>Opportunity details</summary>
                  <p>{item.description}</p>
                  {item.requirements && <><h3>Requirements</h3><p>{item.requirements}</p></>}
                  {item.benefits && <><h3>Benefits</h3><p>{item.benefits}</p></>}
                </details>
                <Link className="landing-role-link" to={`/opportunities?opening=${encodeURIComponent(item.id)}`}>
                  Open in workspace <i className="bi bi-arrow-right" aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>
        </>}
      </main>
      <Footer />
    </div>
  );
}
