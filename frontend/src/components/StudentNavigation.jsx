import { useState } from 'react';
import { Link } from 'react-router-dom';
import { isWorkspacePage } from '../utils/workspaceNavigation';

export default function StudentNavigation({ workspace, pathname, onNavigate }) {
  const currentGroup = workspace.groups.find(group => group.items.some(item => isWorkspacePage(item, pathname)));
  const [selected, setSelected] = useState(currentGroup || workspace.groups[0]);
  return (
    <nav className="student-navigation" aria-label="Student navigation">
      <div className="student-sections" aria-label="Page groups">
        {workspace.groups.map(group => (
          <button type="button" key={group.title} aria-pressed={group === selected}
            onClick={() => setSelected(group)}>{group.title}</button>
        ))}
      </div>
      <div className="student-destinations" aria-label={selected.title}>
        {selected.items.map(item => <Link key={item.to} to={item.to}
          aria-current={isWorkspacePage(item, pathname) ? 'page' : undefined} onClick={onNavigate}>
          <i className={'bi bi-' + item.icon} aria-hidden="true" />{item.label}
        </Link>)}
      </div>
    </nav>
  );
}
