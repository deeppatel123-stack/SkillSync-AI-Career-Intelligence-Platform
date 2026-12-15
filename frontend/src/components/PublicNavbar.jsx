import { useState } from 'react';
import { Link } from 'react-router-dom';
import Brand from './Brand';
import ThemeToggle from './ThemeToggle';
import { getDashboardPath, getSession } from '../utils/userSession';

export default function PublicNavbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const session = getSession();
  const close = () => setMenuOpen(false);

  return (
    <header className="landing-header">
      <nav className="landing-shell landing-nav" aria-label="Main navigation">
        <Brand onClick={close} />
        <button type="button" className="landing-menu-button" aria-controls="landing-navigation"
          aria-expanded={menuOpen} aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
          onClick={() => setMenuOpen(!menuOpen)}>
          <i className={`bi bi-${menuOpen ? 'x-lg' : 'list'}`} aria-hidden="true" />
        </button>
        <div id="landing-navigation" className={`landing-nav-content${menuOpen ? ' is-open' : ''}`}>
          <div className="landing-nav-links">
            <Link to="/explore" onClick={close}>Opportunities</Link>
            <Link to="/#portals" onClick={close}>Workspaces</Link>
            <Link to="/#career-tools" onClick={close}>Career tools</Link>
          </div>
          <div className="landing-nav-actions">
            <ThemeToggle />
            {session ? (
              <Link className="landing-button landing-button-primary" to={getDashboardPath(session.role)}>Open workspace <i className="bi bi-arrow-up-right" aria-hidden="true" /></Link>
            ) : (
              <>
                <Link className="landing-nav-signin" to="/login">Sign in</Link>
                <Link className="landing-button landing-button-primary" to="/register">Get started <i className="bi bi-arrow-up-right" aria-hidden="true" /></Link>
              </>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}
