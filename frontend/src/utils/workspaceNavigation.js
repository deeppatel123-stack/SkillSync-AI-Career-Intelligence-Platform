const entry = (to, label, icon) => ({ to, label, icon });

export const workspaces = {
  student: {
    label: 'Student workspace',
    home: '/student/dashboard',
    groups: [
      { title: 'Workspace', items: [
        entry('/student/dashboard', 'Overview', 'grid'),
        entry('/student/profile', 'My profile', 'person-circle'),
        entry('/todo', 'My tasks', 'check2-square'),
      ] },
      { title: 'Opportunities', items: [
        entry('/opportunities', 'Explore opportunities', 'compass'),
        entry('/student/saved', 'Saved opportunities', 'bookmark'),
        entry('/applications', 'My applications', 'file-earmark-text'),
        entry('/student/interviews', 'Interviews', 'calendar2-check'),
        entry('/student/drives', 'Campus drives', 'building'),
      ] },
      { title: 'Career development', items: [
        entry('/resume', 'Résumé builder', 'file-earmark-person'),
        entry('/ai/profile-analysis', 'Profile analysis', 'bar-chart'),
        entry('/ai/career-role', 'Career recommendations', 'signpost-split'),
        entry('/ai/skill-gap', 'Skill gap analysis', 'bullseye'),
        entry('/learning-hub/roadmap', 'Learning roadmap', 'map'),
      ] },
    ],
  },
  college: {
    label: 'College workspace',
    home: '/college/dashboard',
    groups: [
      { title: 'Workspace', items: [
        entry('/college/dashboard', 'Placement overview', 'grid'),
        entry('/college/students', 'Student directory', 'people'),
        entry('/college/drives', 'Campus drives', 'building'),
        entry('/college/events', 'College events', 'calendar3'),
      ] },
      { title: 'Opportunities', items: [
        entry('/opportunities', 'My opportunities', 'briefcase'),
        entry('/opportunities/add', 'Post an opportunity', 'plus-circle'),
        entry('/applications', 'Applications', 'file-earmark-text'),
      ] },
      { title: 'Account', items: [entry('/profile', 'College profile', 'person-circle')] },
    ],
  },
  company: {
    label: 'Recruiter workspace',
    home: '/company/dashboard',
    groups: [
      { title: 'Workspace', items: [
        entry('/company/dashboard', 'Recruitment overview', 'grid'),
        entry('/opportunities', 'My postings', 'briefcase'),
        entry('/opportunities/add', 'Post a job or internship', 'plus-circle'),
      ] },
      { title: 'Hiring', items: [
        entry('/applications', 'Recruitment pipeline', 'diagram-3'),
        entry('/company/candidates', 'Candidate search', 'person-search'),
        entry('/company/interviews', 'Interviews', 'calendar2-check'),
      ] },
      { title: 'Account', items: [entry('/profile', 'Company profile', 'person-circle')] },
    ],
  },
  superadmin: {
    label: 'Admin workspace',
    home: '/admin/dashboard',
    groups: [
      { title: 'Manage platform', items: [
        { key: 'dashboard', label: 'Overview', icon: 'grid' },
        { key: 'opportunities', label: 'Opportunities', icon: 'briefcase' },
        { key: 'applications', label: 'Applications', icon: 'file-earmark-text' },
        { key: 'users', label: 'Users and organizations', icon: 'people' },
        { key: 'profile', label: 'Admin profile', icon: 'person-circle' },
      ] },
    ],
  },
};

export function getWorkspace(role) {
  return workspaces[role === 'admin' ? 'superadmin' : role === 'organizer' ? 'college' : role] || workspaces.student;
}

export function isWorkspacePage(item, pathname, section) {
  if (item.key) return item.key === (section || 'dashboard');
  return item.to === pathname || (item.to === '/opportunities' && pathname.startsWith('/opportunities/edit/'));
}
