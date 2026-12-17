import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import StudentNavigation from './StudentNavigation';
import Brand from './Brand';
import Sidebar from './Sidebar';
import ThemeToggle from './ThemeToggle';
import NotificationBell from './NotificationBell';
import WorkspaceSearch from './WorkspaceSearch';
import { authApi } from '../utils/api';
import { clearSession, getSession } from '../utils/userSession';
import { getWorkspace, isWorkspacePage } from '../utils/workspaceNavigation';

export default function AppLayout({ children, role, adminSection, onAdminSectionChange, onLogout }) {
  const drawer = useRef(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [signOutError, setSignOutError] = useState('');
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const session = getSession();
  const resolvedRole = !role || role === 'organizer' ? session?.role : role;
  const workspace = getWorkspace(resolvedRole);
  const student = workspace.home === '/student/dashboard';
  const currentPage = workspace.groups.flatMap((group) => group.items)
    .find((item) => isWorkspacePage(item, pathname, adminSection));
  const name = session?.name || workspace.label;
  const initials = name.split(/\s+/).slice(0, 2).map((word) => word[0]).join('');
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 992px)');
    const closeOnDesktop = () => {
      if (desktop.matches && drawer.current?.open) drawer.current.close();
    };
    desktop.addEventListener('change', closeOnDesktop);
    return () => desktop.removeEventListener('change', closeOnDesktop);
  }, []);

  async function logout() {
    try {
      await authApi.logout();
      clearSession();
      if (onLogout) onLogout();
      else navigate('/login', { replace: true });
    } catch {
      setSignOutError('Could not sign out. Please try again.');
    }
  }

  const sidebarProps = { workspace, pathname, adminSection, onAdminSectionChange };

  return (
    <div className={student ? "workspace student-workspace" : "workspace"}>
      <a className="site-skip" href="#workspace-main">Skip to content</a>
      {!student && <aside className="workspace-sidebar">
        <Sidebar {...sidebarProps} />
      </aside>}
      <dialog id="workspace-drawer" className="workspace-drawer" ref={drawer} aria-label="Workspace menu" onClose={() => setDrawerOpen(false)}>
        <button type="button" className="workspace-icon-button workspace-drawer-close" aria-label="Close workspace menu"
          onClick={() => drawer.current.close()}><i className="bi bi-x-lg" aria-hidden="true" /></button>
        {student ? <>
          <div className="workspace-sidebar-identity"><Brand /></div>
          <StudentNavigation key={pathname} workspace={workspace} pathname={pathname} onNavigate={() => drawer.current.close()} />
        </> : <Sidebar {...sidebarProps} onNavigate={() => drawer.current.close()} />}
      </dialog>
      <div className="workspace-stage">
        <header className="workspace-topbar">
          <div className="workspace-location">
            <button type="button" className="workspace-icon-button workspace-menu-button" aria-label="Open workspace menu"
              aria-controls="workspace-drawer" aria-expanded={drawerOpen} onClick={() => {
                drawer.current.showModal();
                setDrawerOpen(true);
              }}><i className="bi bi-list" aria-hidden="true" /></button>
            {student && <span className="student-brand"><Brand /></span>}
            <Link to={workspace.home}>{workspace.label}</Link>
            <i className="bi bi-chevron-right" aria-hidden="true" />
            <span>{currentPage?.label || 'Workspace'}</span>
          </div>
          <div className="workspace-tools">
            <WorkspaceSearch groups={workspace.groups} onSectionChange={onAdminSectionChange} />
            <ThemeToggle />
            <NotificationBell />
            <details className="workspace-account">
              <summary aria-label={`Account menu for ${name}`}>
                <span className="workspace-avatar" aria-hidden="true">{initials}</span>
                <span className="workspace-account-name">{name}</span>
                <i className="bi bi-chevron-down" aria-hidden="true" />
              </summary>
              <div className="workspace-account-panel">
                <strong>{name}</strong>
                {session?.email && <small>{session.email}</small>}
                {resolvedRole === 'superadmin' || resolvedRole === 'admin' ? (
                  <button type="button" onClick={(event) => {
                    event.currentTarget.closest('details').open = false;
                    onAdminSectionChange?.('profile');
                  }}><i className="bi bi-person" aria-hidden="true" /> Admin profile</button>
                ) : (
                  <Link to={resolvedRole === 'student' ? '/student/profile' : '/profile'} onClick={(event) => {
                    event.currentTarget.closest('details').open = false;
                  }}><i className="bi bi-person" aria-hidden="true" /> My profile</Link>
                )}
                <button type="button" onClick={logout}><i className="bi bi-box-arrow-right" aria-hidden="true" /> Sign out</button>
                {signOutError && <small role="alert">{signOutError}</small>}
              </div>
            </details>
          </div>
        </header>
        {student && <div className="student-desktop-navigation"><StudentNavigation key={pathname} workspace={workspace} pathname={pathname} /></div>}
        <main id="workspace-main" className="workspace-main" tabIndex={-1}>{children}</main>
      </div>
    </div>
  );
}
