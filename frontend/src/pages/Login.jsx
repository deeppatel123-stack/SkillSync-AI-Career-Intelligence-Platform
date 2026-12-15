import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AuthNavbar from '../components/AuthNavbar';
import AuthSidePanel from '../components/AuthSidePanel';
import { authApi } from '../utils/api';
import { getDashboardPath, isStudentReturnPath, setSession } from '../utils/userSession';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from;
  const registration = isStudentReturnPath(from?.pathname) ? '/register?role=student' : '/register';
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const email = e.target.loginEmail.value;
      const password = e.target.loginPassword.value;
      const data = await authApi.login({ email, password });
      setSession(data.user);
      if (data.user.role === 'student' && isStudentReturnPath(from?.pathname)) {
        navigate({ pathname: from.pathname, search: from.search }, { replace: true });
      } else {
        navigate(getDashboardPath(data.user.role), { replace: true });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <AuthNavbar actionLabel="Create account" actionTo={registration} actionState={location.state} />

      <main className="auth-wrapper">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-10">
              <div className="auth-container">
                <div className="row g-0">
                  <AuthSidePanel
                    title="Pick up where you left off."
                    description="Your opportunities, applications, and career tools are all in your workspace."
                    features={[
                      { icon: 'bi-check-circle-fill', text: 'Track your applications' },
                      { icon: 'bi-check-circle-fill', text: 'Discover new opportunities' },
                      { icon: 'bi-check-circle-fill', text: 'Connect with companies' },
                    ]}
                  />

                  <div className="col-md-7">
                    <div className="auth-card">
                      <div className="auth-header">
                        <h1>Sign in to SkillSync</h1>
                        <p className="text-muted">Use the email address associated with your account.</p>
                      </div>

                      {error && <div className="alert alert-danger" role="alert">{error}</div>}

                      <form onSubmit={handleSubmit}>
                        <div className="input-group-custom">
                          <label htmlFor="loginEmail">
                            <i className="bi bi-envelope-fill" /> Email Address
                          </label>
                          <input
                            id="loginEmail"
                            type="email"
                            autoComplete="username"
                            className="form-control"
                            placeholder="Enter your email address"
                            required
                          />
                        </div>

                        <div className="input-group-custom password-group">
                          <label htmlFor="loginPassword">
                            <i className="bi bi-lock-fill" /> Password
                          </label>
                          <div className="password-input-wrapper">
                            <input
                              id="loginPassword"
                              type={showPassword ? 'text' : 'password'}
                              autoComplete="current-password"
                              className="form-control"
                              placeholder="Enter your password"
                              required
                            />
                            <button
                              type="button"
                              className="password-toggle-btn"
                              onClick={() => setShowPassword((prev) => !prev)}
                              aria-label={showPassword ? 'Hide password' : 'Show password'}
                            >
                              <i className={showPassword ? 'bi bi-eye-slash' : 'bi bi-eye'} />
                            </button>
                          </div>
                        </div>

                        <button type="submit" className="btn btn-primary w-100 btn-auth" disabled={loading}>
                          {loading ? 'Signing in…' : 'Sign in'} <i className="bi bi-arrow-right ms-1" aria-hidden="true" />
                        </button>
                      </form>

                      <div className="auth-footer">
                        <p>
                          Don&apos;t have an account? <Link to={registration} state={location.state}>Create one</Link>
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
