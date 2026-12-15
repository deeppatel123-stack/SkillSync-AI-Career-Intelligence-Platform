import { Link } from 'react-router-dom';
import Brand from './Brand';

export default function Footer() {
  return (
    <footer className="landing-footer">
      <div className="landing-shell landing-footer-inner">
        <Brand />
        <small>© {new Date().getFullYear()} SkillSync</small>
        <nav aria-label="Footer navigation">
          <Link to="/explore">Opportunities</Link>
          <Link to="/#portals">Workspaces</Link>
          <Link to="/#career-tools">Career tools</Link>
          <Link to="/#guide-heading">Application guide</Link>
          <Link to="/admin/login">Admin portal</Link>
        </nav>
      </div>
    </footer>
  );
}
