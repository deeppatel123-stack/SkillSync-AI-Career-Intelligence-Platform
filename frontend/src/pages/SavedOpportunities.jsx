import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AppLayout from '../components/AppLayout';
import PageHeading from '../components/PageHeading';
import { userApi } from '../utils/api';

export default function SavedOpportunities() {
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadSaved = () => {
    userApi.getSaved()
      .then(res => {
        if (res.success) setOpportunities(res.opportunities || []);
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadSaved();
  }, []);

  const handleUnsave = (id) => {
    userApi.unsaveOpportunity(id)
      .then(res => {
        if (res.success) loadSaved();
      })
      .catch(err => setError(err.message));
  };

  return (
    <AppLayout role="student">
      <div className="container-fluid px-3">
        {error && <p role="alert" className="alert alert-danger">{error}</p>}
        <PageHeading title="Saved opportunities" description="Revisit the listings you bookmarked and check their deadlines.">
          <Link to="/opportunities" className="btn btn-primary btn-sm">
            <i className="bi bi-search me-1" /> Browse opportunities
          </Link>
        </PageHeading>

        {loading ? (
          <div className="text-center py-5"><div className="spinner-border text-primary" /></div>
        ) : opportunities.length > 0 ? (
          <div className="row g-4">
            {opportunities.map(o => (
              <div key={o.id} className="col-lg-6">
                <div className="card shadow-sm border-0 h-100 p-3">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <div>
                      <span className="badge bg-soft-primary text-primary text-uppercase me-2">{o.type}</span>
                      <h4 className="fw-bold text-dark mt-2 mb-1">{o.title}</h4>
                      <h6 className="text-muted mb-0"><i className="bi bi-building me-1" />{o.organizerName || 'Organization'}</h6>
                    </div>
                    <button className="btn btn-sm btn-outline-primary" onClick={() => handleUnsave(o.id)} aria-label={`Remove ${o.title} from saved opportunities`}>
                      <i className="bi bi-bookmark-fill" aria-hidden="true" />
                    </button>
                  </div>

                  <p className="text-muted small my-2" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {o.description}
                  </p>

                  <div className="row g-2 text-muted small bg-light p-2 rounded mb-3">
                    <div className="col-6"><i className="bi bi-geo-alt me-1" />{o.location || 'Remote'}</div>
                    <div className="col-6"><i className="bi bi-calendar-event me-1" />Deadline: {o.deadline}</div>
                  </div>

                  <div className="mt-auto d-flex justify-content-between align-items-center pt-2 border-top">
                    <span className="workspace-opportunity-tag">{o.status === 'closed' || new Date(o.deadline) < new Date() ? 'Closed' : 'Open'}</span>
                    <Link to={`/opportunities?opening=${encodeURIComponent(o.id)}`} className="btn btn-sm btn-primary">
                      View opportunity <i className="bi bi-arrow-right ms-1" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="card border-0 shadow-sm text-center py-5">
            <i className="bi bi-bookmark-x fs-1 text-muted d-block mb-2" />
            <h5>No Saved Opportunities</h5>
            <p className="text-muted">You haven't saved any opportunities yet. Browse opportunities and click the bookmark icon to save them for later.</p>
            <div className="mt-2">
              <Link to="/opportunities" className="btn btn-primary btn-sm">Explore Opportunities</Link>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
