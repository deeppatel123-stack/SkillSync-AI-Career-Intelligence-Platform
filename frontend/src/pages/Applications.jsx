import { useEffect, useState } from 'react';
import AppLayout from '../components/AppLayout';
import PageHeading from '../components/PageHeading';
import WorkspaceDialog from '../components/WorkspaceDialog';
import { applicationApi, opportunityApi, companyApi } from '../utils/api';
import { getSession } from '../utils/userSession';

const stages = [
  ['applied', 'Applied'], ['reviewed', 'Review'], ['shortlisted', 'Shortlist'],
  ['interview', 'Interview'], ['accepted', 'Selected'],
];

function StageProgressStepper({ currentStatus }) {
  if (currentStatus === 'rejected') {
    return <p className="workspace-stage-rejected">The organizer closed this application.</p>;
  }
  const index = Math.max(0, stages.findIndex(([key]) => key === currentStatus));
  return (
    <ol className="workspace-stepper" aria-label="Application progress">
      {stages.map(([key, label], step) => (
        <li key={key} data-complete={step < index} aria-current={step === index ? 'step' : undefined}>
          <span aria-hidden="true">{step < index ? <i className="bi bi-check2" /> : step + 1}</span>
          {label}
        </li>
      ))}
    </ol>
  );
}

function ApplicationDetailsModal({ application, opportunity, onClose, isOrganizer, canAddNote, onUpdateStatus, onAddNote }) {
  const [noteInput, setNoteInput] = useState('');
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState('');
  const details = application.applicantDetails || {};

  async function update(action) {
    setUpdating(true);
    setError('');
    try {
      await action();
    } catch (failure) {
      setError(failure.message);
    } finally {
      setUpdating(false);
    }
  }

  return (
    <WorkspaceDialog title={isOrganizer ? `Application from ${details.fullName || 'candidate'}` : 'Application details'} onClose={onClose} busy={updating}>
      <StageProgressStepper currentStatus={application.status} />
      {error && <p className="alert alert-danger" role="alert">{error}</p>}
      <div className="row g-3 mb-3">
        <section className="col-md-6">
          <h3>Position</h3>
          <p>{opportunity?.title || 'Position'}</p>
          <h3>Applicant</h3>
          <p className="mb-1">{[details.fullName, details.email].filter(Boolean).join(' · ')}</p>
          {details.phone && <p className="mb-1">{details.phone}</p>}
          <p className="mb-0">{[details.university, details.course, details.cgpa ? `CGPA ${details.cgpa}` : ''].filter(Boolean).join(' · ')}</p>
        </section>
        <section className="col-md-6">
          <h3>Résumé and links</h3>
          {details.resume ? <a href={applicationApi.resumeUrl(application.id)} className="btn btn-sm btn-outline-primary mb-2">
            <i className="bi bi-download me-1" aria-hidden="true" /> Download résumé
          </a> : <p className="text-muted">No résumé attached.</p>}
          <dl className="workspace-application-links">
            {Object.entries({ GitHub: details.github, LinkedIn: details.linkedin, Portfolio: details.portfolio })
              .filter(([, value]) => value)
              .map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>
        </section>
      </div>
      {details.coverLetter && <section className="workspace-application-section"><h3>Message to the organizer</h3><p>{details.coverLetter}</p></section>}
      {details.skills?.length > 0 && <section className="workspace-application-section">
        <h3>Skills</h3>
        {details.skills.map((skill) => <span key={skill} className="workspace-opportunity-tag me-1 mb-1">{skill}</span>)}
      </section>}
      {details.projects?.length > 0 && <section className="workspace-application-section">
        <h3>Projects</h3>
        {details.projects.map((project, index) => <div key={index} className="mb-2">
          <strong>{project.title || 'Project'}</strong>
          <p className="mb-0">{project.technologies}</p>
        </div>)}
      </section>}
      {isOrganizer && <section className="workspace-application-section">
        <h3>Recruiter notes</h3>
        {(application.recruiterNotes || []).map((note, index) => <div key={index} className="mb-2">
          <p className="mb-0">{note.note}</p>
          <small className="text-muted">{note.addedBy} · {new Date(note.createdAt).toLocaleDateString('en')}</small>
        </div>)}
        {!application.recruiterNotes?.length && <p className="text-muted">No recruiter notes yet.</p>}
        {canAddNote && <form className="d-flex gap-2" onSubmit={(event) => {
          event.preventDefault();
          if (noteInput.trim()) update(async () => {
            await onAddNote(application.id, noteInput.trim());
            setNoteInput('');
          });
        }}>
          <input aria-label="Recruiter note" className="form-control" placeholder="Write an internal note" value={noteInput}
            onChange={(event) => setNoteInput(event.target.value)} />
          <button type="submit" className="btn btn-outline-primary text-nowrap" disabled={updating || !noteInput.trim()}>Add note</button>
        </form>}
      </section>}
      {isOrganizer && <div className="d-flex flex-wrap gap-2 workspace-application-section">
        {[...stages.slice(1), ['rejected', 'Reject']].map(([status, label]) => <button key={status} type="button"
          className={`btn btn-sm ${status === 'rejected' ? 'btn-outline-danger' : 'btn-outline-primary'}`}
          disabled={updating || status === application.status} onClick={() => update(() => onUpdateStatus(application.id, status))}>{label}</button>)}
      </div>}
    </WorkspaceDialog>
  );
}


export default function Applications() {
  const session = getSession();
  const role = session?.role || 'student';
  const isOrganizerView = role === 'college' || role === 'company' || role === 'superadmin';
  const organizerId = ['college', 'company'].includes(role) ? session?.id : undefined;

  const [applications, setApplications] = useState([]);
  const [opportunities, setOpportunities] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedApp, setSelectedApp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const params = statusFilter !== 'all' ? { status: statusFilter } : {};
    applicationApi
      .list(params)
      .then((data) => { if (active) setApplications(data.applications || []); })
      .catch((failure) => {
        if (active) {
          setApplications([]);
          setError(failure.message);
        }
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [statusFilter]);

  useEffect(() => {
    opportunityApi.list(organizerId ? { organizerId } : {})
      .then((data) => setOpportunities(data.opportunities || []))
      .catch(() => {});
  }, [organizerId]);

  const updateApplicationStatus = async (appId, status) => {
    const data = await applicationApi.updateStatus(appId, status);
    setApplications((prev) => prev.map((item) => (item.id === appId ? data.application : item)));
    setSelectedApp((prev) => (prev?.id === appId ? data.application : prev));
  };

  const handleAddNote = async (appId, note) => {
    const res = await companyApi.addNote(appId, note);
    if (res.success) {
      setApplications(prev => prev.map(item => item.id === appId ? res.application : item));
      setSelectedApp(res.application);
    }
  };

  function changeStage(id, status) {
    setError('');
    updateApplicationStatus(id, status).catch((failure) => setError(failure.message));
  }

  const selectedOpp = selectedApp
    ? opportunities.find((o) => o.id === selectedApp.opportunityId)
    : null;

  return (
    <AppLayout role={role}>
      <div className="container-fluid px-3">
        <PageHeading title={isOrganizerView ? 'Recruitment pipeline' : 'My applications'}
          description={isOrganizerView ? 'Review applicants and move them through each stage.' : 'See where each application stands and which interviews are next.'}>
          <div className="d-flex align-items-center gap-2">
            <label htmlFor="application-stage" className="small text-muted fw-semibold mb-0">Stage</label>
            <select
              id="application-stage"
              className="form-select form-select-sm"
              value={statusFilter}
              onChange={(e) => {
                setLoading(true);
                setError('');
                setStatusFilter(e.target.value);
              }}
              style={{ width: '160px' }}
            >
              <option value="all">All Stages</option>
              <option value="applied">Applied</option>
              <option value="reviewed">Under Review</option>
              <option value="shortlisted">Shortlisted</option>
              <option value="interview">Interview</option>
              <option value="accepted">Selected / Hired</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </PageHeading>

        {error && <p className="alert alert-danger" role="alert">{error}</p>}
        <div className="row g-3">
          {loading ? <p role="status" className="text-muted">Loading applications…</p> : !applications.length ? (
            <div className="col-12">
              <div className="card border-0 shadow-sm text-center py-5">
                <i className="bi bi-inbox fs-1 text-muted d-block mb-2" />
                <h5>No Applications Found</h5>
                <p className="text-muted">No submitted applications found matching the selected filter.</p>
              </div>
            </div>
          ) : (
            applications.map((app) => {
              const opp = opportunities.find((o) => o.id === app.opportunityId);
              const details = app.applicantDetails || {};

              return (
                <div key={app.id} className="col-12">
                  <div className="card shadow-sm border-0 p-3">
                    <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center">
                      <div className="mb-2 mb-md-0">
                        <div className="d-flex align-items-center gap-2 mb-1">
                          <h5 className="fw-bold text-dark mb-0">{opp?.title || 'Position'}</h5>
                          <span className={`badge text-uppercase ${
                            app.status === 'accepted' ? 'bg-success' :
                            app.status === 'rejected' ? 'bg-danger' :
                            app.status === 'shortlisted' ? 'bg-warning text-dark' :
                            app.status === 'interview' ? 'bg-indigo text-white' : 'bg-primary'
                          }`}>
                            {app.status === 'accepted' ? 'Selected' : app.status}
                          </span>
                        </div>
                        <p className="text-muted small mb-1">
                          {isOrganizerView ? (
                            <>Applicant: <strong>{details.fullName}</strong> ({details.email}) · CGPA: {details.cgpa || 'N/A'}</>
                          ) : (
                            <>Applied on: {app.appliedAt} · {opp?.type ? `Type: ${opp.type}` : ''}</>
                          )}
                        </p>
                      </div>

                      <div className="d-flex align-items-center gap-2">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => setSelectedApp(app)}
                        >
                          <i className="bi bi-eye me-1" /> Details & Pipeline
                        </button>
                        {isOrganizerView && (
                          <div className="dropdown">
                            <button className="btn btn-sm btn-light border dropdown-toggle" type="button" data-bs-toggle="dropdown">
                              Move Stage
                            </button>
                            <ul className="dropdown-menu dropdown-menu-end">
                              <li><button className="dropdown-item" onClick={() => changeStage(app.id, 'reviewed')}>Under review</button></li>
                              <li><button className="dropdown-item" onClick={() => changeStage(app.id, 'shortlisted')}>Shortlist</button></li>
                              <li><button className="dropdown-item" onClick={() => changeStage(app.id, 'interview')}>Interview</button></li>
                              <li><button className="dropdown-item text-success" onClick={() => changeStage(app.id, 'accepted')}>Select / offer</button></li>
                              <li><button className="dropdown-item text-danger" onClick={() => changeStage(app.id, 'rejected')}>Reject</button></li>
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Stepper Preview */}
                    <StageProgressStepper currentStatus={app.status} />
                  </div>
                </div>
              );
            })
          )}
        </div>

        {selectedApp && (
          <ApplicationDetailsModal
            application={selectedApp}
            opportunity={selectedOpp}
            onClose={() => setSelectedApp(null)}
            isOrganizer={isOrganizerView}
            canAddNote={role === 'company' || role === 'superadmin'}
            onUpdateStatus={updateApplicationStatus}
            onAddNote={handleAddNote}
          />
        )}
      </div>
    </AppLayout>
  );
}
