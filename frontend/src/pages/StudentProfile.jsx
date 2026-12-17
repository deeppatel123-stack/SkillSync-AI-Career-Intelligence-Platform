import FormSection from '../components/FormSection';
import { useEffect, useState } from 'react';
import AppLayout from '../components/AppLayout';
import PageHeading from '../components/PageHeading';
import SkillSelector from '../components/SkillSelector';
import ProjectManager from '../components/ProjectManager';
import InternshipManager from '../components/InternshipManager';
import { aiApi } from '../utils/aiApi';
import { getSession, setSession } from '../utils/userSession';
import '../styles/ai.css';

const languageOptions = ['English', 'Hindi', 'Gujarati', 'Marathi', 'Tamil', 'Telugu', 'Kannada', 'Bengali', 'Punjabi', 'French', 'German', 'Spanish'];

export default function StudentProfile() {
  const currentUser = getSession();

  const [profile, setProfile] = useState({
    name: '', phone: '', dateOfBirth: '', gender: '', address: '', city: '', state: '', country: '',
    collegeName: '', degree: '', branch: '', semester: '', passingYear: '', cgpa: '',
    skills: [], certifications: [], projects: [], internships: [], languages: [],
    github: '', linkedin: '', portfolio: '', bio: '', recruiterVisible: false,
  });

  const [beforeEditing, setBeforeEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    aiApi.getStudentProfile()
      .then((data) => {
        const p = data.data || {};
        setProfile({
          name: p.name || '', phone: p.phone || '', dateOfBirth: p.dateOfBirth?.slice(0, 10) || '', gender: p.gender || '',
          address: p.address || '', city: p.city || '', state: p.state || '', country: p.country || '',
          collegeName: p.collegeName || '', degree: p.degree || '', branch: p.branch || '',
          semester: p.semester || '', passingYear: p.passingYear || '', cgpa: p.cgpa ?? '',
          skills: p.skills || [], certifications: p.certifications || [],
          projects: p.projects || [], internships: p.internships || [], languages: p.languages || [],
          github: p.github || '', linkedin: p.linkedin || '', portfolio: p.portfolio || '', bio: p.bio || '',
          recruiterVisible: p.recruiterVisible === true,
        });
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
        showToast('Failed to load profile.', 'danger');
      });
  }, []);

  function showToast(text, type = 'success') {
    setToast({ text, type });
    setTimeout(() => setToast(null), 3500);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const data = await aiApi.updateStudentProfile(profile);
      if (data.data) {
        const updated = { ...currentUser, ...data.data };
        setSession(updated);
      }
      showToast('Profile saved successfully!');
      setEditMode(false);
    } catch (err) {
      showToast(err.message, 'danger');
    } finally {
      setSaving(false);
    }
  }

  function beginEditing() {
    setBeforeEditing(profile);
    setEditMode(true);
  }

  function cancelEditing() {
    setProfile(beforeEditing);
    setEditMode(false);
  }

  function handleChange(e) {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  }

  function toggleLanguage(lang) {
    const current = profile.languages;
    if (current.includes(lang)) {
      setProfile({ ...profile, languages: current.filter((l) => l !== lang) });
    } else {
      setProfile({ ...profile, languages: [...current, lang] });
    }
  }

  const profileStrengthChecks = [
    { label: 'Basic details filled', done: Boolean(profile.name && profile.phone) },
    { label: 'About / bio added', done: Boolean(profile.bio) },
    { label: 'Education details added', done: Boolean(profile.collegeName && profile.degree) },
    { label: 'CGPA added', done: Boolean(profile.cgpa) },
    { label: 'At least 3 skills', done: profile.skills.length >= 3 },
    { label: 'At least 1 project', done: profile.projects.length >= 1 },
    { label: 'At least 1 internship', done: profile.internships.length >= 1 },
    { label: 'At least 1 certification', done: profile.certifications.length >= 1 },
    { label: 'At least 1 social link', done: Boolean(profile.github || profile.linkedin || profile.portfolio) },
    { label: 'Languages added', done: profile.languages.length >= 1 },
  ];

  const profileStrength = Math.round(
    (profileStrengthChecks.filter((c) => c.done).length / profileStrengthChecks.length) * 100,
  );

  function strengthColor(score) {
    if (score < 40) return { color: '#e53e3e', label: 'Needs Improvement' };
    if (score < 70) return { color: '#dd6b20', label: 'Good' };
    return { color: '#38a169', label: 'Excellent' };
  }

  if (loading) {
    return (
      <AppLayout role="student">
        <div className="ai-loading"><i className="bi bi-arrow-repeat" /> Loading profile...</div>
      </AppLayout>
    );
  }

  return (
    <AppLayout role="student">
      <div className="container-fluid px-3" style={{ maxWidth: 960, margin: '0 auto' }}>

        {/* Toast notification */}
        {toast && (
          <div style={{
            position: 'fixed', top: 20, right: 20, zIndex: 9999,
            background: toast.type === 'danger' ? '#fee2e2' : '#d1fae5',
            color: toast.type === 'danger' ? '#991b1b' : '#065f46',
            border: `1px solid ${toast.type === 'danger' ? '#fecaca' : '#a7f3d0'}`,
            borderRadius: 12, padding: '14px 20px', fontWeight: 600, fontSize: 15,
            boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
            display: 'flex', alignItems: 'center', gap: 10,
          }}>
            <i className={`bi ${toast.type === 'danger' ? 'bi-exclamation-circle' : 'bi-check-circle-fill'}`} style={{ fontSize: 18 }} />
            {toast.text}
          </div>
        )}

        <PageHeading title="My profile" description="Keep your education, skills, and projects current for your resume and applications.">
          <button type="button" className="btn btn-primary" onClick={editMode ? cancelEditing : beginEditing}>
            <i className={`bi ${editMode ? 'bi-eye' : 'bi-pencil-square'} me-1`} aria-hidden="true" />
            {editMode ? 'View profile' : 'Edit profile'}
          </button>
        </PageHeading>
        <section className="workspace-profile-summary" aria-label="Profile overview">
          <span className="workspace-avatar" aria-hidden="true">
              {(profile.name || currentUser?.name || '?')[0].toUpperCase()}
          </span>
          <div>
            <h2>{profile.name || currentUser?.name || 'Student'}</h2>
            <p>{[profile.degree, profile.branch, profile.collegeName].filter(Boolean).join(' · ')}</p>
          </div>
        </section>

        {/* Edit Mode */}
        {editMode ? (
          <div className="ai-card">
            <div className="ai-card-header">
              <i className="bi bi-pencil-square" />
              <div>
                <h3>Edit Profile</h3>
                <p>Update your information below</p>
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              <nav className="editor-jumps" aria-label="Profile sections">
                <a href="#profile-person-lines-fill">Contact</a>
                <a href="#profile-book-fill">Education</a>
                <a href="#profile-tools">Skills</a>
                <a href="#profile-code-square">Projects</a>
                <a href="#profile-briefcase-fill">Internships</a>
                <a href="#profile-chat-dots-fill">Languages</a>
                <a href="#profile-link-45deg">Links</a>
                <a href="#profile-quote">Bio</a>
              </nav>
              <FormSection id="profile-person-lines-fill" title="Personal Information" icon="person-lines-fill">
              <div className="row g-3">
                <div className="col-md-4">
                  <label htmlFor="studentprofile-full-name" className="ai-form-label">Full Name *</label>
                  <input id="studentprofile-full-name" type="text" className="ai-form-input" name="name" value={profile.name} onChange={handleChange} required />
                </div>
                <div className="col-md-4">
                  <label htmlFor="studentprofile-mobile-number" className="ai-form-label">Mobile Number</label>
                  <input id="studentprofile-mobile-number" type="text" className="ai-form-input" name="phone" value={profile.phone} onChange={handleChange} />
                </div>
                <div className="col-md-4">
                  <label htmlFor="studentprofile-date-of-birth" className="ai-form-label">Date of Birth</label>
                  <input id="studentprofile-date-of-birth" type="date" className="ai-form-input" name="dateOfBirth" value={profile.dateOfBirth} onChange={handleChange} />
                </div>
                <div className="col-md-4">
                  <label htmlFor="studentprofile-gender" className="ai-form-label">Gender</label>
                  <select id="studentprofile-gender" className="ai-form-input" name="gender" value={profile.gender} onChange={handleChange}>
                    <option value="">Select</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="col-md-8">
                  <label htmlFor="studentprofile-address" className="ai-form-label">Address</label>
                  <input id="studentprofile-address" type="text" className="ai-form-input" name="address" value={profile.address} onChange={handleChange} />
                </div>
                <div className="col-md-4">
                  <label htmlFor="studentprofile-city" className="ai-form-label">City</label>
                  <input id="studentprofile-city" type="text" className="ai-form-input" name="city" value={profile.city} onChange={handleChange} />
                </div>
                <div className="col-md-4">
                  <label htmlFor="studentprofile-state" className="ai-form-label">State</label>
                  <input id="studentprofile-state" type="text" className="ai-form-input" name="state" value={profile.state} onChange={handleChange} />
                </div>
                <div className="col-md-4">
                  <label htmlFor="studentprofile-country" className="ai-form-label">Country</label>
                  <input id="studentprofile-country" type="text" className="ai-form-input" name="country" value={profile.country} onChange={handleChange} />
                </div>
              </div>

               </FormSection>
              <FormSection id="profile-book-fill" title="Education" icon="book-fill">
              <div className="row g-3">
                <div className="col-md-4">
                  <label htmlFor="studentprofile-college-name" className="ai-form-label">College Name</label>
                  <input id="studentprofile-college-name" type="text" className="ai-form-input" name="collegeName" value={profile.collegeName} onChange={handleChange} />
                </div>
                <div className="col-md-4">
                  <label htmlFor="studentprofile-degree" className="ai-form-label">Degree</label>
                  <input id="studentprofile-degree" type="text" className="ai-form-input" name="degree" value={profile.degree} onChange={handleChange} placeholder="Degree or qualification" />
                </div>
                <div className="col-md-4">
                  <label htmlFor="studentprofile-branch-major" className="ai-form-label">Branch / Major</label>
                  <input id="studentprofile-branch-major" type="text" className="ai-form-input" name="branch" value={profile.branch} onChange={handleChange} placeholder="Major or field of study" />
                </div>
                <div className="col-md-4">
                  <label htmlFor="studentprofile-current-semester" className="ai-form-label">Current Semester</label>
                  <input id="studentprofile-current-semester" type="text" className="ai-form-input" name="semester" value={profile.semester} onChange={handleChange} />
                </div>
                <div className="col-md-4">
                  <label htmlFor="studentprofile-passing-year" className="ai-form-label">Passing Year</label>
                  <input id="studentprofile-passing-year" type="text" inputMode="numeric" pattern="[0-9]{4}" maxLength={4} className="ai-form-input" name="passingYear" value={profile.passingYear} onChange={handleChange} placeholder="Four-digit year" />
                </div>
                <div className="col-md-4">
                  <label htmlFor="studentprofile-cgpa" className="ai-form-label">CGPA</label>
                  <input id="studentprofile-cgpa" type="number" step="0.1" className="ai-form-input" name="cgpa" value={profile.cgpa} onChange={handleChange} min="0" max="10" />
                </div>
              </div>

               </FormSection>
              <FormSection id="profile-tools" title="Skills" icon="tools">
              <SkillSelector value={profile.skills} onChange={(val) => setProfile({ ...profile, skills: val })} />

               </FormSection>
              <FormSection id="profile-code-square" title="Projects" icon="code-square">
              <ProjectManager value={profile.projects} onChange={(val) => setProfile({ ...profile, projects: val })} />

               </FormSection>
              <FormSection id="profile-briefcase-fill" title="Internships" icon="briefcase-fill">
              <InternshipManager value={profile.internships} onChange={(val) => setProfile({ ...profile, internships: val })} />

               </FormSection>
              <FormSection id="profile-chat-dots-fill" title="Languages" icon="chat-dots-fill">
              <div className="ai-skills-container mb-3">
                {languageOptions.map((lang) => (
                  <button type="button" aria-pressed={profile.languages.includes(lang)} key={lang} onClick={() => toggleLanguage(lang)}
                    className={`ai-skill-tag ${profile.languages.includes(lang) ? 'matched' : ''}`}
                    style={{ cursor: 'pointer' }}>
                    {lang}{profile.languages.includes(lang) ? ' ✓' : ''}
                  </button>
                ))}
              </div>

               </FormSection>
              <FormSection id="profile-link-45deg" title="Social Links" icon="link-45deg">
              <div className="row g-3">
                <div className="col-md-4">
                  <label htmlFor="studentprofile-github-url" className="ai-form-label">GitHub URL</label>
                  <input id="studentprofile-github-url" type="url" className="ai-form-input" name="github" value={profile.github} onChange={handleChange} placeholder="GitHub profile URL" />
                </div>
                <div className="col-md-4">
                  <label htmlFor="studentprofile-linkedin-url" className="ai-form-label">LinkedIn URL</label>
                  <input id="studentprofile-linkedin-url" type="url" className="ai-form-input" name="linkedin" value={profile.linkedin} onChange={handleChange} placeholder="LinkedIn profile URL" />
                </div>
                <div className="col-md-4">
                  <label htmlFor="studentprofile-portfolio-url" className="ai-form-label">Portfolio URL</label>
                  <input id="studentprofile-portfolio-url" type="url" className="ai-form-input" name="portfolio" value={profile.portfolio} onChange={handleChange} placeholder="Portfolio URL" />
                </div>
              </div>

               </FormSection>
              <FormSection id="profile-quote" title="About / Bio" icon="quote">
              <textarea aria-label="Biography" className="ai-form-input" name="bio" value={profile.bio} onChange={handleChange} rows="3"
                placeholder="Write a short bio about yourself..." style={{ minHeight: 80 }} />

              <div className="form-check mt-4">
                <input className="form-check-input" type="checkbox" id="recruiter-visibility"
                  checked={profile.recruiterVisible}
                  onChange={(event) => setProfile({ ...profile, recruiterVisible: event.target.checked })} />
                <label className="form-check-label" htmlFor="recruiter-visibility">
                  Let recruiters find my profile and send interview invitations
                </label>
              </div>

              </FormSection>
              <div className="editor-actions">
                <button type="submit" className="ai-btn-primary" disabled={saving}>
                  {saving ? <><i className="bi bi-arrow-repeat me-1" /> Saving...</> : <><i className="bi bi-check-lg me-1" /> Save Profile</>}
                </button>
                <button type="button" className="ai-btn-secondary" onClick={cancelEditing}>Cancel</button>
              </div>
            </form>
          </div>
        ) : (
          /* View Mode */
          <div className="row g-4">

            {/* Profile Strength */}
            <div className="col-12">
              <div className="ai-card" style={{ borderLeft: `4px solid ${strengthColor(profileStrength).color}` }}>
                <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
                  <div>
                    <h5 style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>
                      <i className="bi bi-gauge me-2" style={{ color: strengthColor(profileStrength).color }} />Profile Strength
                    </h5>
                    <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-muted)' }}>
                      {strengthColor(profileStrength).label} - {profileStrength}%
                    </p>
                  </div>
                  <div style={{ width: 180, height: 10, borderRadius: 8, background: 'var(--bg-tertiary)', overflow: 'hidden' }}>
                    <div style={{ width: `${profileStrength}%`, height: '100%', borderRadius: 8, background: strengthColor(profileStrength).color, transition: 'width 0.5s ease' }} />
                  </div>
                </div>
                <div className="row g-2 mt-2">
                  {profileStrengthChecks.map((c) => (
                    <div className="col-md-6" key={c.label}>
                      <span style={{ fontSize: 13, color: c.done ? 'var(--success-text)' : 'var(--text-muted)' }}>
                        <i className={`bi ${c.done ? 'bi-check-circle-fill' : 'bi-circle'} me-1`} />
                        {c.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* About section */}
            {profile.bio && (
              <div className="col-12">
                <div className="ai-card">
                  <h5 style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: 12 }}>
                    <i className="bi bi-quote me-2" style={{ color: 'var(--accent)' }} />About
                  </h5>
                  <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, margin: 0 }}>{profile.bio}</p>
                </div>
              </div>
            )}

            {/* Personal Information */}
            <div className="col-md-6">
              <div className="ai-card h-100">
                <h5 style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: 16 }}>
                  <i className="bi bi-person-lines-fill me-2" style={{ color: 'var(--accent)' }} />Personal Details
                </h5>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <tbody>
                    {renderRow('Full Name', profile.name)}
                    {renderRow('Phone', profile.phone)}
                    {renderRow('Date of Birth', profile.dateOfBirth)}
                    {renderRow('Gender', profile.gender)}
                    {renderRow('Address', profile.address)}
                    {renderRow('City', profile.city)}
                    {renderRow('State', profile.state)}
                    {renderRow('Country', profile.country)}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Education */}
            <div className="col-md-6">
              <div className="ai-card h-100">
                <h5 style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: 16 }}>
                  <i className="bi bi-book-fill me-2" style={{ color: 'var(--accent)' }} />Education
                </h5>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <tbody>
                    {renderRow('College', profile.collegeName)}
                    {renderRow('Degree', profile.degree)}
                    {renderRow('Branch', profile.branch)}
                    {renderRow('Semester', profile.semester)}
                    {renderRow('Passing Year', profile.passingYear)}
                    {renderRow('CGPA', profile.cgpa)}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Social Links */}
            {(profile.github || profile.linkedin || profile.portfolio) && (
              <div className="col-md-6">
                <div className="ai-card h-100">
                  <h5 style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: 16 }}>
                    <i className="bi bi-link-45deg me-2" style={{ color: 'var(--accent)' }} />Social Links
                  </h5>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {profile.github && <SocialLink icon="bi-github" label="GitHub" url={profile.github} />}
                    {profile.linkedin && <SocialLink icon="bi-linkedin" label="LinkedIn" url={profile.linkedin} />}
                    {profile.portfolio && <SocialLink icon="bi-globe2" label="Portfolio" url={profile.portfolio} />}
                  </div>
                </div>
              </div>
            )}

            {/* Languages */}
            {profile.languages.length > 0 && (
              <div className="col-md-6">
                <div className="ai-card h-100">
                  <h5 style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: 16 }}>
                    <i className="bi bi-chat-dots-fill me-2" style={{ color: 'var(--accent)' }} />Languages
                  </h5>
                  <div className="ai-skills-container">
                    {profile.languages.map((l) => (
                      <span key={l} className="ai-skill-tag matched">{l}</span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Skills */}
            {profile.skills.length > 0 && (
              <div className="col-12">
                <div className="ai-card">
                  <h5 style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: 16 }}>
                    <i className="bi bi-tools me-2" style={{ color: 'var(--accent)' }} />Skills
                  </h5>
                  <div className="ai-skills-container">
                    {profile.skills.map((s) => (
                      <span key={s} className="ai-skill-tag">{s}</span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Projects */}
            {profile.projects.length > 0 && (
              <div className="col-12">
                <div className="ai-card">
                  <h5 style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: 16 }}>
                    <i className="bi bi-code-square me-2" style={{ color: 'var(--accent)' }} />Projects
                  </h5>
                  <div className="row g-3">
                    {profile.projects.map((proj, i) => (
                      <div className="col-md-6" key={i}>
                        <div style={{ background: 'var(--bg-secondary)', borderRadius: 10, padding: 16, border: '1px solid var(--border)' }}>
                          <h6 style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: 6 }}>{proj.title}</h6>
                          {proj.technologies && (
                            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 8 }}>
                              <i className="bi bi-cpu me-1" />{proj.technologies}
                            </p>
                          )}
                          <div style={{ display: 'flex', gap: 8 }}>
                            {proj.githubLink && <a href={proj.githubLink} target="_blank" rel="noreferrer" style={{ fontSize: 13, color: 'var(--accent)' }}><i className="bi bi-github me-1" />Code</a>}
                            {proj.liveLink && <a href={proj.liveLink} target="_blank" rel="noreferrer" style={{ fontSize: 13, color: 'var(--accent)' }}><i className="bi bi-box-arrow-up-right me-1" />Live</a>}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Internships */}
            {profile.internships.length > 0 && (
              <div className="col-12">
                <div className="ai-card">
                  <h5 style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: 16 }}>
                    <i className="bi bi-briefcase-fill me-2" style={{ color: 'var(--accent)' }} />Internships
                  </h5>
                  <div className="row g-3">
                    {profile.internships.map((inv, i) => (
                      <div className="col-md-6" key={i}>
                        <div style={{ background: 'var(--bg-secondary)', borderRadius: 10, padding: 16, border: '1px solid var(--border)' }}>
                          <h6 style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>{inv.role} @ {inv.company}</h6>
                          <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0 }}>
                            {inv.duration && <><i className="bi bi-clock me-1" />{inv.duration}</>}
                            {inv.mode && <><span className="mx-2">|</span>{inv.mode}</>}
                          </p>
                          {inv.description && <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 8, marginBottom: 0 }}>{inv.description}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Empty state */}
            {!profile.bio && !profile.skills.length && !profile.certifications.length && !profile.projects.length && !profile.internships.length && (
              <div className="col-12 text-center py-5">
                <div style={{ fontSize: 48, color: 'var(--border-strong)', marginBottom: 16 }}>
                  <i className="bi bi-person" />
                </div>
                <h5 style={{ color: 'var(--text-muted)' }}>No profile details yet</h5>
                <p style={{ color: 'var(--text-muted)', marginBottom: 20 }}>Fill in your profile to showcase your skills and experience.</p>
                <button className="ai-btn-primary" onClick={beginEditing}>
                  <i className="bi bi-pencil-square me-1" /> Complete Profile
                </button>
              </div>
            )}

          </div>
        )}
      </div>
    </AppLayout>
  );
}

function renderRow(label, value) {
  if (!value) return null;
  return (
    <tr>
      <td style={{ padding: '6px 12px 6px 0', color: 'var(--text-muted)', fontSize: 14, whiteSpace: 'nowrap', verticalAlign: 'top', fontWeight: 500 }}>{label}</td>
      <td style={{ padding: '6px 0', color: 'var(--text-primary)', fontSize: 14, fontWeight: 600 }}>{value}</td>
    </tr>
  );
}

function SocialLink({ icon, label, url }) {
  const displayUrl = url.length > 35 ? url.substring(0, 35) + '...' : url;
  return (
    <a href={url} target="_blank" rel="noreferrer"
      style={{
        display: 'flex', alignItems: 'center', gap: 12,
        padding: '10px 14px', borderRadius: 10, background: 'var(--bg-secondary)',
        textDecoration: 'none', color: 'var(--text-primary)', border: '1px solid var(--border)',
        transition: 'all 0.2s',
      }}
      onMouseEnter={(e) => { e.currentTarget.style.background = '#ebf8ff'; e.currentTarget.style.borderColor = '#90cdf4'; }}
      onMouseLeave={(e) => { e.currentTarget.style.background = 'var(--bg-secondary)'; e.currentTarget.style.borderColor = 'var(--border)'; }}
    >
      <i className={`bi ${icon}`} style={{ fontSize: 20, color: 'var(--accent)' }} />
      <div>
        <div style={{ fontWeight: 600, fontSize: 14 }}>{label}</div>
        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{displayUrl}</div>
      </div>
      <i className="bi bi-box-arrow-up-right" style={{ marginLeft: 'auto', fontSize: 14, color: 'var(--text-muted)' }} />
    </a>
  );
}
