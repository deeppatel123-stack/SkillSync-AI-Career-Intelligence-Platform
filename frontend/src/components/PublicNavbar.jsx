import { useState } from 'react';
import { Link } from 'react-router-dom';
import ThemeToggle from './ThemeToggle';

export default function PublicNavbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="landing-header">
      <nav className="landing-shell landing-nav" aria-label="Main navigation">
        <Link className="landing-brand" to="/" onClick={() => setMenuOpen(false)}>
          <span className="landing-mark"><i className="bi bi-bezier2" aria-hidden="true" /></span> SkillSync
        </Link>
        <button
          type="button"
          className="landing-menu-button"
          aria-controls="landing-navigation"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <i className={`bi bi-${menuOpen ? 'x-lg' : 'list'}`} aria-hidden="true" />
        </button>
        <div id="landing-navigation" className={`landing-nav-content${menuOpen ? ' is-open' : ''}`}>
          <div className="landing-nav-links">
            <a href="#portals" onClick={() => setMenuOpen(false)}>Who it’s for</a>
            <a href="#career-tools" onClick={() => setMenuOpen(false)}>Career tools</a>
          </div>
          <div className="landing-nav-actions">
            <ThemeToggle />
            <Link className="landing-nav-signin" to="/login">Sign in</Link>
            <Link className="landing-button landing-button-primary" to="/register">Get started <i className="bi bi-arrow-up-right" aria-hidden="true" /></Link>
          </div>
        </div>
      </nav>
    </header>
  );
}
