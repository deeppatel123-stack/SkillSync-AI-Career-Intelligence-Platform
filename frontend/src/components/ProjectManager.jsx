import { useState } from 'react';

export default function ProjectManager({ value = [], onChange, label = 'Projects' }) {
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [newProject, setNewProject] = useState({
    title: '',
    technologies: '',
    githubLink: '',
    liveLink: '',
  });

  function addProject() {
    if (!newProject.title.trim()) return;

    for (const key of ['githubLink', 'liveLink']) {
      const link = newProject[key].trim();
      if (link && (!URL.canParse(link) || !['http:', 'https:'].includes(new URL(link).protocol))) {
        setError('Enter a website address starting with https:// or http://.');
        return;
      }
    }
    setError('');
    onChange([
      ...value,
      {
        title: newProject.title.trim(),
        technologies: newProject.technologies.trim(),
        githubLink: newProject.githubLink.trim(),
        liveLink: newProject.liveLink.trim(),
      },
    ]);

    setNewProject({ title: '', technologies: '', githubLink: '', liveLink: '' });
    setShowForm(false);
  }

  function removeProject(index) {
    onChange(value.filter((_, i) => i !== index));
  }

  return (
    <div>
      <label className="ai-form-label">{label}</label>

      {/* List existing projects */}
      {value.length > 0 && (
        <div className="mb-2">
          {value.map((proj, index) => (
            <div
              key={index}
              style={{
                background: '#f7fafc', border: '1px solid #e2e8f0',
                borderRadius: 8, padding: '10px 14px', marginBottom: 8,
                display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
              }}
            >
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 14, color: '#1a202c' }}>
                  {proj.title}
                </div>
                {proj.technologies && (
                  <div style={{ fontSize: 13, color: '#718096', marginTop: 2 }}>
                    Tech: {proj.technologies}
                  </div>
                )}
                <div style={{ display: 'flex', gap: 12, marginTop: 4 }}>
                  {proj.githubLink && (
                    <a href={proj.githubLink} target="_blank" rel="noreferrer"
                      style={{ fontSize: 12, color: '#4299e1' }}>
                      <i className="bi bi-github" /> GitHub
                    </a>
                  )}
                  {proj.liveLink && (
                    <a href={proj.liveLink} target="_blank" rel="noreferrer"
                      style={{ fontSize: 12, color: '#38a169' }}>
                      <i className="bi bi-box-arrow-up-right" /> Live
                    </a>
                  )}
                </div>
              </div>
              <button
                type="button"
                aria-label={'Remove ' + proj.title}
                onClick={() => removeProject(index)}
                style={{
                  background: 'none', border: 'none', color: '#e53e3e',
                  cursor: 'pointer', padding: '4px', fontSize: 16,
                }}
              >
                <i className="bi bi-trash" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Add new project form */}
      {showForm ? (
        <div style={{
          background: '#fff', border: '1px solid #4299e1', borderRadius: 8,
          padding: 16, marginTop: 8,
        }}>
          {error && <p role="alert" className="text-danger">{error}</p>}
          <div className="row g-2">
            <label className="col-12"><span className="ai-form-label">Project title (required)</span>
              <input
                type="text"
                className="ai-form-input"
                value={newProject.title}
                onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
              />
            </label>
            <label className="col-12"><span className="ai-form-label">Technologies, separated by commas</span>
              <input
                type="text"
                className="ai-form-input"
                value={newProject.technologies}
                onChange={(e) => setNewProject({ ...newProject, technologies: e.target.value })}
              />
            </label>
            <label className="col-12 col-sm-6"><span className="ai-form-label">GitHub URL</span>
              <input
                type="url"
                className="ai-form-input"
                value={newProject.githubLink}
                onChange={(e) => setNewProject({ ...newProject, githubLink: e.target.value })}
              />
            </label>
            <label className="col-12 col-sm-6"><span className="ai-form-label">Project website URL</span>
              <input
                type="url"
                className="ai-form-input"
                value={newProject.liveLink}
                onChange={(e) => setNewProject({ ...newProject, liveLink: e.target.value })}
              />
            </label>
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
            <button
              type="button"
              className="ai-btn-primary"
              onClick={addProject}
              disabled={!newProject.title.trim()}
              style={{ padding: '8px 16px', fontSize: 13 }}
            >
              Add Project
            </button>
            <button
              type="button"
              className="ai-btn-secondary"
              onClick={() => { setError(''); setShowForm(false); }}
              style={{ padding: '8px 16px', fontSize: 13 }}
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setShowForm(true)}
          style={{
            width: '100%',
            padding: '10px 16px',
            fontSize: 14,
            fontWeight: 600,
            background: '#f7fafc',
            color: '#4299e1',
            border: '2px dashed #cbd5e0',
            borderRadius: 8,
            cursor: 'pointer',
            transition: 'all 0.2s',
            marginTop: 4,
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = '#ebf8ff'; e.currentTarget.style.borderColor = '#90cdf4'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = '#f7fafc'; e.currentTarget.style.borderColor = '#cbd5e0'; }}
        >
          <i className="bi bi-plus-circle me-1" /> Add Project
        </button>
      )}
    </div>
  );
}
