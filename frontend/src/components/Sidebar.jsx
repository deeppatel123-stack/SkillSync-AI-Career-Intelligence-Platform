import { Link } from 'react-router-dom';
import Brand from './Brand';
import { isWorkspacePage } from '../utils/workspaceNavigation';

export default function Sidebar({ workspace, pathname, adminSection, onAdminSectionChange, onNavigate }) {
  return (
    <>
      <div className="workspace-sidebar-identity">
        <Brand to={workspace.home} onClick={onNavigate} />
        <span>{workspace.label}</span>
      </div>
      <nav className="workspace-nav" aria-label={workspace.label}>
        {workspace.groups.map((group) => (
          <div className="workspace-nav-group" key={group.title}>
            <p>{group.title}</p>
            <ul>
              {group.items.map((item) => {
                const current = isWorkspacePage(item, pathname, adminSection);
                const contents = <><i className={`bi bi-${item.icon}`} aria-hidden="true" /><span>{item.label}</span></>;
                return (
                  <li key={item.to || item.key}>
                    {item.to ? (
                      <Link to={item.to} aria-current={current ? 'page' : undefined} onClick={onNavigate}>
                        {contents}
                      </Link>
                    ) : (
                      <button type="button" aria-current={current ? 'page' : undefined} onClick={() => {
                        onAdminSectionChange?.(item.key);
                        onNavigate?.();
                      }}>
                        {contents}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      <div className="workspace-sidebar-bottom">
        <Link to="/"><i className="bi bi-arrow-up-right" aria-hidden="true" /> SkillSync home</Link>
      </div>
    </>
  );
}
