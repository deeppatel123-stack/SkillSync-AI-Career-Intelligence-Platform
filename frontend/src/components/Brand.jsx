import { Link } from 'react-router-dom';

export default function Brand({ to = '/', onClick }) {
  return (
    <Link className="site-brand" to={to} onClick={onClick}>
      <span className="site-brand-mark" aria-hidden="true">
        <i className="bi bi-intersect" />
      </span>
      <span>SkillSync<span className="site-brand-dot">.</span></span>
    </Link>
  );
}
