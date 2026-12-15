import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="landing-footer">
      <div className="landing-shell landing-footer-inner">
        <Link className="landing-brand" to="/">
          <span className="landing-mark"><i className="bi bi-bezier2" aria-hidden="true" /></span> SkillSync
        </Link>
        <small>© {new Date().getFullYear()} SkillSync</small>
        <nav aria-label="Footer navigation">
          <a href="#portals">Portals</a>
          <Link to="/login">Sign in</Link>
          <Link to="/admin/login">Admin portal</Link>
        </nav>
      </div>
    </footer>
  );
}
