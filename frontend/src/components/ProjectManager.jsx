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
                background: 'var(--bg-secondary)', border: '1px solid var(--border)',
                borderRadius: 8, padding: '10px 14px', marginBottom: 8,
                display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
              }}
            >
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--text-primary)' }}>
                  {proj.title}
                </div>
                {proj.technologies && (
                  <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>
                    Tech: {proj.technologies}
                  </div>
                )}
                <div style={{ display: 'flex', gap: 12, marginTop: 4 }}>
                  {proj.githubLink && (
                    <a href={proj.githubLink} target="_blank" rel="noreferrer"
                      style={{ fontSize: 12, color: 'var(--accent-deeper)' }}>
                      <i className="bi bi-github" /> GitHub
                    </a>
                  )}
                  {proj.liveLink && (
                    <a href={proj.liveLink} target="_blank" rel="noreferrer"
                      style={{ fontSize: 12, color: 'var(--accent-deeper)' }}>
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
        <div className="record-editor">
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
          className="record-add"
        >
          <i className="bi bi-plus-circle me-1" /> Add Project
        </button>
      )}
    </div>
  );
}
