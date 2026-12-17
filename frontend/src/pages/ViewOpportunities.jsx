import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import AppLayout from '../components/AppLayout';
import PageHeading from '../components/PageHeading';
import { applicationApi, opportunityApi, userApi } from '../utils/api';
import { getSession } from '../utils/userSession';

const types = { job: 'Job', internship: 'Internship', hackathon: 'Hackathon', event: 'Event' };
const reviews = { approved: 'Approved', rejected: 'Rejected', pending: 'Pending review' };
const formatter = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' });

function isClosed(opportunity) {
  return opportunity.status === 'closed' || new Date(opportunity.deadline) < new Date();
}

function OpportunityMeta({ opportunity }) {
  return (
    <div className="workspace-opportunity-meta">
      <span><i className="bi bi-building" aria-hidden="true" /> {opportunity.organizerName || 'Organizer'}</span>
      {opportunity.location && <span><i className="bi bi-geo-alt" aria-hidden="true" /> {opportunity.location}</span>}
      {opportunity.deadline && <span><i className="bi bi-calendar3" aria-hidden="true" /> <time dateTime={opportunity.deadline}>{formatter.format(new Date(opportunity.deadline))}</time></span>}
    </div>
  );
}

function OpportunityDialog({ opportunity, isStudent, applied, onApplied, onClose }) {
  const dialog = useRef(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => { if (element.open) element.close(); };
  }, []);

  async function submit(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const resume = fields.get('resume');
    if (!resume?.size) fields.delete('resume');
    else if (resume.size > 5 * 1024 * 1024) {
      setError('Choose a resume file of 5 MB or less.');
      return;
    }
    fields.set('opportunityId', opportunity.id);
    setSubmitting(true);
    setError('');
    try {
      await applicationApi.create(fields);
      onApplied(opportunity.id);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <dialog ref={dialog} className="workspace-opportunity-dialog" aria-labelledby="opportunity-dialog-title" onCancel={(event) => {
      event.preventDefault();
      if (!submitting) onClose();
    }}>
      <header>
        <div>
          <span className={`workspace-opportunity-tag tag-${opportunity.type}`}>{types[opportunity.type]}</span>
          <h2 id="opportunity-dialog-title">{opportunity.title}</h2>
          <OpportunityMeta opportunity={opportunity} />
        </div>
        <button className="workspace-icon-button" aria-label="Close opportunity" type="button" onClick={onClose} disabled={submitting}>
          <i className="bi bi-x-lg" aria-hidden="true" />
        </button>
      </header>
      <div className="workspace-opportunity-dialog-body">
        <p>{opportunity.description}</p>
        {opportunity.requirements && <><h3>Requirements</h3><p>{opportunity.requirements}</p></>}
        {opportunity.benefits && <><h3>Benefits</h3><p>{opportunity.benefits}</p></>}
        {isStudent && applied ? (
          <div className="workspace-application-success" role="status">
            <strong><i className="bi bi-check-circle" aria-hidden="true" /> Application submitted</strong>
            <Link to="/applications">Track in My applications <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
          </div>
        ) : isStudent && !isClosed(opportunity) ? (
          <form className="workspace-application-form" onSubmit={submit}>
            <h3>Apply for this opportunity</h3>
            <p>Your application will use the contact and education details in your profile.</p>
            <div className="application-materials"><div>
            <label htmlFor="application-note">Message to the organizer <span>(optional)</span></label>
            <textarea id="application-note" className="form-control" name="coverLetter" rows={3} maxLength={2000} />
            </div><div className="application-attachment">
            <label htmlFor="application-resume"><i className="bi bi-paperclip" aria-hidden="true" /> Resume <span>(optional)</span></label>
            <input className="form-control" id="application-resume" type="file" name="resume" accept=".pdf,.doc,.docx" aria-describedby="resume-file-hint" />
            <small id="resume-file-hint">PDF, DOC, or DOCX up to 5 MB.</small>
            </div></div>
            {error && <p className="alert alert-danger mb-0" role="alert">{error}</p>}
            <button className="btn btn-primary" type="submit" disabled={submitting}>{submitting ? 'Submitting…' : 'Submit application'}</button>
          </form>
        ) : isStudent && <p className="mb-0">Applications are closed.</p>}
      </div>
    </dialog>
  );
}

export default function ViewOpportunities() {
  const session = getSession();
  const role = session?.role || 'student';
  const isStudent = role === 'student';
  const isOrganizer = ['college', 'company'].includes(role);
  const organizerId = isOrganizer ? session?.id : undefined;
  const [params, setParams] = useSearchParams();
  const selectedId = params.get('opening');
  const [type, setType] = useState('all');
  const [search, setSearch] = useState('');
  const [savedOnly, setSavedOnly] = useState(false);
  const [applied, setApplied] = useState(new Set());
  const [saved, setSaved] = useState(new Set());
  const [result, setResult] = useState({ state: 'loading', opportunities: [] });
  const [linkedOpportunity, setLinkedOpportunity] = useState(null);
  const [counts, setCounts] = useState({});
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    opportunityApi.list(organizerId ? { organizerId } : { forStudent: 'true' })
      .then((data) => { if (active) setResult({ state: 'loaded', opportunities: data.opportunities || [] }); })
      .catch(() => { if (active) setResult({ state: 'error', opportunities: [] }); });
    if (isStudent || isOrganizer) {
      applicationApi.list().then((data) => {
        if (!active) return;
        if (isStudent) setApplied((current) => new Set([...current, ...(data.applications || []).map((item) => item.opportunityId)]));
        else setCounts((data.applications || []).reduce((values, item) => {
          values[item.opportunityId] = (values[item.opportunityId] || 0) + 1;
          return values;
        }, {}));
      }).catch(() => {});
    }
    if (isStudent) {
      userApi.getSaved().then((data) => {
        if (active) setSaved(new Set((data.opportunities || []).map((item) => item.id)));
      }).catch(() => {});
    }
    return () => { active = false; };
  }, [organizerId, isOrganizer, isStudent, retry]);

  const query = search.trim().toLowerCase();
  const filtered = result.opportunities.filter((item) => (
    (type === 'all' || item.type === type) &&
    (!savedOnly || saved.has(item.id)) &&
    (!query || [item.title, item.description, item.organizerName, item.location].some((value) => value?.toLowerCase().includes(query)))
  ));
  const listSelection = result.opportunities.find((item) => item.id === selectedId);
  const selected = listSelection || (linkedOpportunity?.id === selectedId ? linkedOpportunity.opportunity : null);

  useEffect(() => {
    if (!selectedId || listSelection || result.state === 'loading') return;
    let active = true;
    opportunityApi.get(selectedId)
      .then((data) => { if (active) setLinkedOpportunity({ id: selectedId, opportunity: data.opportunity }); })
      .catch(() => { if (active) setLinkedOpportunity({ id: selectedId, opportunity: null }); });
    return () => { active = false; };
  }, [selectedId, listSelection, result.state]);

  function selectOpportunity(id) {
    setParams((current) => {
      const next = new URLSearchParams(current);
      if (id) next.set('opening', id);
      else next.delete('opening');
      return next;
    }, { replace: true });
  }

  async function toggleSaved(id) {
    setError('');
    try {
      const response = await (saved.has(id) ? userApi.unsaveOpportunity(id) : userApi.saveOpportunity(id));
      setSaved((current) => {
        const next = new Set(current);
        if (response.saved) next.add(id);
        else next.delete(id);
        return next;
      });
    } catch (failure) {
      setError(failure.message);
    }
  }

  return (
    <AppLayout role={role}>
      <PageHeading title={isOrganizer ? 'My opportunities' : 'Explore opportunities'}
        description={isOrganizer ? 'See your listings, approval status, and applications.' : 'Find roles and events, save your shortlist, and apply from your workspace.'}>
        {isOrganizer && <Link to="/opportunities/add" className="btn btn-primary"><i className="bi bi-plus-lg me-1" aria-hidden="true" /> Post opportunity</Link>}
      </PageHeading>
      <div className="workspace-filters">
        <label>Search<input className="form-control" type="search" value={search} placeholder="Role, organization, or location" onChange={(event) => setSearch(event.target.value)} /></label>
        <label>Type<select className="form-select" value={type} onChange={(event) => setType(event.target.value)}>
          <option value="all">All types</option>
          {Object.entries(types).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select></label>
        {isStudent && <button type="button" className={`btn ${savedOnly ? 'btn-primary' : 'btn-outline-primary'}`}
          aria-pressed={savedOnly} onClick={() => setSavedOnly((current) => !current)}>
          <i className="bi bi-bookmark me-1" aria-hidden="true" /> Saved only
        </button>}
      </div>
      {error && <p className="alert alert-danger" role="alert">{error}</p>}
      {selectedId && linkedOpportunity?.id === selectedId && !selected && <p className="alert alert-secondary" role="status">This opportunity is no longer available in your workspace.</p>}
      {result.state === 'loading' && <p className="workspace-list-status" role="status">Loading opportunities…</p>}
      {result.state === 'error' && <div className="workspace-empty" role="alert">
        <h2>Could not load opportunities</h2>
        <button type="button" className="btn btn-outline-primary" onClick={() => {
          setResult({ state: 'loading', opportunities: [] });
          setRetry((current) => current + 1);
        }}>Try again</button>
      </div>}
      {result.state === 'loaded' && <>
        <p className="workspace-list-status" role="status">{filtered.length} {filtered.length === 1 ? 'opportunity' : 'opportunities'}</p>
        {!filtered.length && <div className="workspace-empty">
          <i className="bi bi-compass" aria-hidden="true" />
          <h2>No opportunities match</h2>
          <p>Try changing your search or filters.</p>
          <button type="button" className="btn btn-outline-primary" onClick={() => { setSearch(''); setType('all'); setSavedOnly(false); }}>Clear filters</button>
        </div>}
        <div className="workspace-opportunity-grid">
          {filtered.map((item) => (
            <article className="workspace-opportunity-card" key={item.id}>
              <div className="workspace-opportunity-card-top">
                <span className={`workspace-opportunity-tag tag-${item.type}`}>{types[item.type]}</span>
                {isStudent && <button className="workspace-icon-button" type="button" aria-pressed={saved.has(item.id)}
                  aria-label={`Save ${item.title}`} onClick={() => toggleSaved(item.id)}>
                  <i className={saved.has(item.id) ? 'bi bi-bookmark-fill' : 'bi bi-bookmark'} aria-hidden="true" />
                </button>}
              </div>
              <h2>{item.title}</h2>
              <p>{item.description}</p>
              <OpportunityMeta opportunity={item} />
              <footer>
                {isOrganizer && <span>{reviews[item.reviewStatus] || 'Pending review'} · {counts[item.id] || 0} applications</span>}
                {isStudent && applied.has(item.id) && <span><i className="bi bi-check2" aria-hidden="true" /> Applied</span>}
                {isClosed(item) && <span>Closed</span>}
                <button type="button" className="btn btn-sm btn-outline-primary ms-auto" onClick={() => selectOpportunity(item.id)}>View details</button>
                {isOrganizer && <Link to={`/opportunities/edit/${item.id}`} className="btn btn-sm btn-outline-secondary">Edit</Link>}
              </footer>
            </article>
          ))}
        </div>
      </>}
      {selected && <OpportunityDialog key={selected.id} opportunity={selected} isStudent={isStudent}
        applied={applied.has(selected.id)} onClose={() => selectOpportunity(null)}
        onApplied={(id) => setApplied((current) => new Set(current).add(id))} />}
    </AppLayout>
  );
}
