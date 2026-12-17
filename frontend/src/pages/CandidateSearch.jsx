import FormSection from '../components/FormSection';
import { useEffect, useState } from 'react';
import AppLayout from '../components/AppLayout';
import PageHeading from '../components/PageHeading';
import WorkspaceDialog from '../components/WorkspaceDialog';
import { companyApi, interviewApi } from '../utils/api';

export default function CandidateSearch() {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);

  const [skills, setSkills] = useState('');
  const [minCgpa, setMinCgpa] = useState('');
  const [branch, setBranch] = useState('all');
  const [query, setQuery] = useState({ skills: '', minCgpa: '', branch: 'all' });

  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [scheduleForm, setScheduleForm] = useState({
    jobTitle: 'Software Engineer',
    scheduledAt: '',
    interviewType: 'technical',
    meetingLink: '',
    notes: '',
  });
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [scheduleError, setScheduleError] = useState('');
  const [scheduling, setScheduling] = useState(false);

  function openSchedule(candidate) {
    setSelectedCandidate(candidate);
    setScheduleError('');
    setShowScheduleModal(true);
  }

  useEffect(() => {
    let active = true;
    companyApi.searchCandidates(query)
      .then(res => {
        if (active && res.success) setCandidates(res.candidates || []);
      })
      .catch(err => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [query]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    setQuery({ skills, minCgpa, branch });
  };

  const handleScheduleInterview = (e) => {
    e.preventDefault();
    setMsg('');
    setScheduleError('');
    setScheduling(true);
    interviewApi.schedule({
      studentId: selectedCandidate.id,
      jobTitle: scheduleForm.jobTitle,
      scheduledAt: new Date(scheduleForm.scheduledAt).toISOString(),
      interviewType: scheduleForm.interviewType,
      meetingLink: scheduleForm.meetingLink,
      notes: scheduleForm.notes,
    })
      .then(res => {
        if (res.success) {
          setMsg(`Interview scheduled successfully with ${selectedCandidate.name}!`);
          setShowScheduleModal(false);
          setSelectedCandidate(null);
        }
      })
      .catch(err => setScheduleError(err.message || 'Failed to schedule interview'))
      .finally(() => setScheduling(false));
  };

  return (
    <AppLayout role="company">
      <div className="container-fluid px-3">
        <PageHeading title="Candidate search" description="Find students who have opted into recruiter discovery. Filter by skills, CGPA, or department." />

        {msg && <div className="alert alert-success alert-dismissible fade show">{msg}</div>}
        {error && <div className="alert alert-danger alert-dismissible fade show">{error}</div>}

        {/* Search Controls */}
        <div className="card shadow-sm border-0 mb-4 p-3 bg-white">
          <form onSubmit={handleSearchSubmit} className="directory-controls">
            <div className="col-md-4">
              <label htmlFor="candidate-skills" className="form-label small fw-semibold text-muted">Skills (comma separated)</label>
              <input
                id="candidate-skills"
                type="text"
                className="form-control"
                placeholder="Enter skills separated by commas"
                value={skills}
                onChange={e => setSkills(e.target.value)}
              />
            </div>

            <div className="col-md-3">
              <label htmlFor="candidatesearch-minimum-cgpa" className="form-label small fw-semibold text-muted">Minimum CGPA</label>
              <input id="candidatesearch-minimum-cgpa"
                type="number"
                step="0.5"
                className="form-control"
                placeholder="Minimum grade point average"
                value={minCgpa}
                onChange={e => setMinCgpa(e.target.value)}
              />
            </div>

            <div className="col-md-3">
              <label htmlFor="candidatesearch-department-branch" className="form-label small fw-semibold text-muted">Department / Branch</label>
              <select id="candidatesearch-department-branch" className="form-select" value={branch} onChange={e => {
                setBranch(e.target.value);
                setError('');
                setLoading(true);
                setQuery({ skills, minCgpa, branch: e.target.value });
              }}>
                <option value="all">All Departments</option>
                <option value="Computer Science">Computer Science / IT</option>
                <option value="Electronics">Electronics / ECE</option>
                <option value="Mechanical">Mechanical</option>
              </select>
            </div>

            <div className="col-md-2 d-flex align-items-end">
              <button type="submit" className="btn btn-primary w-100 fw-semibold">
                <i className="bi bi-search me-1" /> Search
              </button>
            </div>
          </form>
        </div>

        {/* Candidate Cards Grid */}
        {loading ? (
          <div className="text-center py-5"><div className="spinner-border text-primary" /></div>
        ) : candidates.length > 0 ? (
          <div className="row g-4">
            {candidates.map(c => (
              <div key={c.id} className="col-lg-4 col-md-6">
                <div className="card shadow-sm border-0 h-100 p-3 hover-lift">
                  <div className="d-flex align-items-center mb-3">
                    <div className="rounded-circle bg-soft-primary text-primary fw-bold p-3 fs-4 me-3 d-flex align-items-center justify-content-center" style={{ width: '50px', height: '50px' }}>
                      {c.name ? c.name.charAt(0).toUpperCase() : 'S'}
                    </div>
                    <div>
                      <h5 className="fw-bold mb-0 text-dark">{c.name}</h5>
                      <span className="small text-muted">{c.branch || c.degree || 'Student'}</span>
                    </div>
                  </div>

                  <div className="d-flex justify-content-between small text-muted mb-2 bg-light p-2 rounded">
                    <span>CGPA: <strong className="text-dark">{c.cgpa || 'N/A'}</strong></span>
                      <span>Graduation: <strong className="text-dark">{c.passingYear || 'N/A'}</strong></span>
                  </div>

                  <div className="mb-3">
                    <span className="small text-muted d-block mb-1">Top Skills:</span>
                    {(c.skills || []).slice(0, 5).map(sk => (
                      <span key={sk} className="badge bg-light text-dark border me-1 mb-1">{sk}</span>
                    ))}
                    {(c.skills || []).length === 0 && <span className="small text-muted">No skills listed</span>}
                  </div>

                  <div className="mt-auto d-flex gap-2">
                    <button
                      className="btn btn-sm btn-outline-primary flex-grow-1"
                      onClick={() => setSelectedCandidate(c)}
                    >
                      <i className="bi bi-person me-1" /> View Profile
                    </button>
                    <button
                      className="btn btn-sm btn-success flex-grow-1"
                      onClick={() => openSchedule(c)}
                    >
                      <i className="bi bi-calendar-plus me-1" /> Schedule
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="card border-0 shadow-sm text-center py-5">
            <i className="bi bi-search fs-1 text-muted d-block mb-2" />
            <h5>No Candidates Found</h5>
            <p className="text-muted">Try adjusting your skill or CGPA filter parameters.</p>
          </div>
        )}

        {!showScheduleModal && selectedCandidate && (
          <WorkspaceDialog title={selectedCandidate.name} onClose={() => setSelectedCandidate(null)}>
            <p>{[selectedCandidate.degree, selectedCandidate.branch, selectedCandidate.collegeName].filter(Boolean).join(' · ')}</p>
            {selectedCandidate.bio && <p>{selectedCandidate.bio}</p>}
            <h3>Skills</h3>
            <p>{selectedCandidate.skills?.length ? selectedCandidate.skills.join(', ') : 'No skills listed.'}</p>
            <button className="btn btn-primary" type="button" onClick={() => openSchedule(selectedCandidate)}>
              <i className="bi bi-calendar-plus me-1" aria-hidden="true" /> Schedule interview
            </button>
          </WorkspaceDialog>
        )}
        {showScheduleModal && selectedCandidate && (
          <WorkspaceDialog title={`Schedule interview with ${selectedCandidate.name}`} busy={scheduling} onClose={() => {
            setShowScheduleModal(false);
            setSelectedCandidate(null);
          }}>
                <form onSubmit={handleScheduleInterview}>
                  {scheduleError && <p className="alert alert-danger" role="alert">{scheduleError}</p>}
                  <FormSection title="Interview schedule" icon="calendar3">
                    <div className="mb-3">
                      <label htmlFor="interview-position" className="form-label fw-semibold">Position</label>
                      <input id="interview-position" type="text" className="form-control" required value={scheduleForm.jobTitle} onChange={e => setScheduleForm({...scheduleForm, jobTitle: e.target.value})} />
                    </div>
                    <div className="mb-3">
                      <label htmlFor="interview-date" className="form-label fw-semibold">Date and time</label>
                      <input id="interview-date" type="datetime-local" className="form-control" required value={scheduleForm.scheduledAt} onChange={e => setScheduleForm({...scheduleForm, scheduledAt: e.target.value})} />
                    </div>
                    <div className="mb-3">
                      <label htmlFor="interview-type" className="form-label fw-semibold">Interview type</label>
                      <select id="interview-type" className="form-select" value={scheduleForm.interviewType} onChange={e => setScheduleForm({...scheduleForm, interviewType: e.target.value})}>
                        <option value="technical">Technical Round</option>
                        <option value="hr">HR Round</option>
                        <option value="screening">Screening Call</option>
                        <option value="final">Final Round</option>
                      </select>
                    </div>
                  </FormSection>
                  <FormSection title="Candidate instructions" icon="chat-left-text">
                    <div className="mb-3">
                      <label htmlFor="interview-link" className="form-label fw-semibold">Meeting link</label>
                      <input id="interview-link" type="url" className="form-control" placeholder="Meeting URL" value={scheduleForm.meetingLink} onChange={e => setScheduleForm({...scheduleForm, meetingLink: e.target.value})} />
                    </div>
                    <div className="mb-3">
                      <label htmlFor="interview-notes" className="form-label fw-semibold">Notes for the candidate</label>
                      <textarea id="interview-notes" className="form-control" rows="2" placeholder="Interview format or preparation instructions" value={scheduleForm.notes} onChange={e => setScheduleForm({...scheduleForm, notes: e.target.value})} />
                    </div>
                  </FormSection>
                  <button type="submit" className="btn btn-primary mt-3" disabled={scheduling}>{scheduling ? 'Scheduling…' : 'Schedule and notify candidate'}</button>
                </form>
          </WorkspaceDialog>
        )}
      </div>
    </AppLayout>
  );
}
