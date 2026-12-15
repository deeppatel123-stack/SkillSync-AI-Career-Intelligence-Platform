import { Link } from 'react-router-dom';
import Brand from './Brand';
import ThemeToggle from './ThemeToggle';

export default function AuthNavbar({ actionLabel, actionTo, actionState }) {
  return (
    <header className="site-auth-header">
      <nav className="site-auth-nav" aria-label="Account navigation">
        <Brand />
        <div className="site-auth-nav-actions">
          <ThemeToggle />
          <Link to={actionTo} state={actionState}>{actionLabel}</Link>
        </div>
      </nav>
    </header>
  );
}
