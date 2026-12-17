import FormSection from '../components/FormSection';
import { useEffect, useState } from 'react';
import AppLayout from '../components/AppLayout';
import PageHeading from '../components/PageHeading';
import { authApi, userApi } from '../utils/api';
import { formatRoleLabel, getAppRole, getSession, setSession } from '../utils/userSession';

export default function ProfileSettings() {
  const session = getSession();
  const profileUser = session;
  const [editing, setEditing] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [form, setForm] = useState({
    name: profileUser.name,
    email: profileUser.email,
    role: formatRoleLabel(profileUser.role || 'student'),
    userId: profileUser.id,
    phone: profileUser.phone || '',
    bio: profileUser.bio || '',
    location: profileUser.location || '',
    website: profileUser.website || '',
  });

  useEffect(() => {
    authApi
      .me()
      .then((data) => {
        const u = data.user;
        setForm({
          name: u.name,
          email: u.email,
          role: formatRoleLabel(u.role),
          userId: u.id,
          phone: u.phone || '',
          bio: u.bio || '',
          location: u.location || '',
          website: u.website || '',
        });
        setSession(u);
      })
      .catch((error) => setFeedback({ error: true, message: error.message }));
  }, []);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.id]: e.target.value }));
  };

  return (
    <AppLayout role={getAppRole(profileUser.role || 'student')}>
      <PageHeading title="Profile and settings" description="Update your account details and the information that appears on your profile." />
      {feedback && <p role={feedback.error ? 'alert' : 'status'} className={`alert ${feedback.error ? 'alert-danger' : 'alert-success'}`}>{feedback.message}</p>}

      <div className="profile-container">
        <div className="profile-card-main">
          <div className="card-header-custom">
            <div className="card-header-title">
              <i className="bi bi-person-vcard" />
              <span>Profile Information</span>
            </div>
            {!editing && (
                <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => { setFeedback(null); setEditing(true); }}>
                <i className="bi bi-pencil-square" /> Edit Profile
              </button>
            )}
          </div>

          <div className="card-body-custom">
            <FormSection title="Account identity" icon="person-vcard">
            <div className="profile-form-grid">
              <div className="form-group">
                <label htmlFor="name">Full Name</label>
                <input
                  type="text"
                  id="name"
                  className="form-control-custom"
                  value={form.name}
                  onChange={handleChange}
                  disabled={!editing}
                />
              </div>
              <div className="form-group">
                <label htmlFor="email">Email Address</label>
                <input type="email" id="email" className="form-control-custom" value={form.email} disabled />
              </div>
              <div className="form-group">
                <label htmlFor="role">Account Type</label>
                <input type="text" id="role" className="form-control-custom" value={form.role} disabled />
              </div>
              <div className="form-group">
                <label htmlFor="userId">User ID</label>
                <input type="text" id="userId" className="form-control-custom" value={form.userId} disabled />
              </div>
            </div></FormSection>
            <FormSection title="Contact and background" icon="chat-left-text">
            <div className="profile-form-grid">
              <div className="form-group">
                <label htmlFor="phone">Phone Number</label>
                <input
                  type="text"
                  id="phone"
                  className="form-control-custom"
                  value={form.phone}
                  onChange={handleChange}
                  disabled={!editing}
                />
              </div>
              <div className="form-group form-group-full">
                <label htmlFor="bio">Bio</label>
                <textarea
                  id="bio"
                  className="form-control-custom"
                  value={form.bio}
                  onChange={handleChange}
                  disabled={!editing}
                />
              </div>
              <div className="form-group">
                <label htmlFor="location">Location</label>
                <input
                  type="text"
                  id="location"
                  className="form-control-custom"
                  value={form.location}
                  onChange={handleChange}
                  disabled={!editing}
                />
              </div>
              <div className="form-group">
                <label htmlFor="website">Website</label>
                <input
                  type="text"
                  id="website"
                  className="form-control-custom"
                  value={form.website}
                  onChange={handleChange}
                  disabled={!editing}
                />
              </div>
            </div>

            </FormSection>
            {editing && (
              <div className="editor-actions">
                <button
                  type="button"
                  className="btn-save"
                  onClick={async () => {
                    try {
                      const data = await userApi.updateProfile({
                        name: form.name,
                        phone: form.phone,
                        bio: form.bio,
                        location: form.location,
                        website: form.website,
                      });
                      setSession(data.user);
                      setEditing(false);
                      setFeedback({ error: false, message: 'Profile updated.' });
                    } catch (err) {
                      setFeedback({ error: true, message: err.message });
                    }
                  }}
                >
                  <i className="bi bi-check-circle" /> Save Changes
                </button>
                <button type="button" className="btn-cancel" onClick={() => setEditing(false)}>
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        {profileUser.createdAt && <div className="account-actions-card">
          <div className="settings-header">
            <i className="bi bi-gear" />
            <span>Account details</span>
          </div>

          <div className="settings-list">
            <div className="settings-item">
              <div className="settings-item-header">
                <h6>Account Created</h6>
              </div>
              <p><time dateTime={profileUser.createdAt}>{new Date(profileUser.createdAt).toLocaleDateString('en', { dateStyle: 'medium' })}</time></p>
            </div>
          </div>
        </div>}
      </div>
    </AppLayout>
  );
}
