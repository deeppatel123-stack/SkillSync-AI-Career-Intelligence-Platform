import { useState } from 'react';
import { categories, deadlinePassed, usePublicOpenings } from '../utils/publicOpenings';
import { Link, useNavigate } from 'react-router-dom';
import PublicNavbar from '../components/PublicNavbar';
import Footer from '../components/Footer';
import { getDashboardPath, getSession } from '../utils/userSession';
import '../styles/landing.css';

const portals = [
  {
    id: 'student', title: 'Students', icon: 'mortarboard', action: 'Create student account',
    description: 'Build your resume, find roles worth applying for, and see where each application stands.',
    steps: [['person-vcard', 'Build your profile'], ['compass', 'Find an opportunity'], ['calendar2-check', 'Track your next step']],
  },
  {
    id: 'college', title: 'Colleges', icon: 'buildings', action: 'Create college account',
    description: 'Coordinate placement drives, publish college events, and help students stay informed.',
    steps: [['calendar-plus', 'Publish a drive'], ['people', 'Manage participation'], ['bar-chart', 'Review placement progress']],
  },
  {
    id: 'company', title: 'Companies', icon: 'briefcase', action: 'Create company account',
    description: 'Publish early-career roles, review applicants, and schedule interviews from the same workspace.',
    steps: [['plus-circle', 'Post an opening'], ['file-earmark-text', 'Review applications'], ['calendar2-check', 'Schedule interviews']],
  },
];

export default function Home() {
  const navigate = useNavigate();
  const session = getSession();
  const [portal, setPortal] = useState(() => portals.find(item => item.id === session?.role) || portals[0]);
  const { openings, status, retry } = usePublicOpenings();
  function search(event) {
    event.preventDefault();
    const params = new URLSearchParams();
    for (const [key, value] of new FormData(event.currentTarget)) {
      if (value.trim()) params.set(key, value.trim());
    }
    navigate({ pathname: '/explore', search: params.toString() });
  }

  return (
    <div className="landing">
      <a className="site-skip" href="#main-content">Skip to content</a>
      <PublicNavbar />
      <main id="main-content" tabIndex={-1}>
        <section className="discovery-hero" aria-labelledby="landing-title">
          <div className="landing-shell discovery-inner">
            <div className="discovery-copy">
              <h1 id="landing-title">Where campus meets <em>opportunity.</em></h1>
              <p>Find your first role, join a campus event, or bring your next hire onto the team.</p>
              <Link className="landing-button landing-button-light" to="/explore">Browse opportunities <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
            </div>
            <aside className="hero-workspace-card" aria-label="Explore a workspace">
              <header><i className="bi bi-intersect" aria-hidden="true" /> Workspace guide</header>
              <div className="hero-role-options">{portals.map(item =>
                <button type="button" key={item.id} aria-pressed={item.id === portal.id} onClick={() => setPortal(item)}>{item.title}</button>
              )}</div>
              <div className="hero-guide-body" aria-live="polite">
                <h2>{portal.id === 'student' ? 'Your career workspace' : portal.id === 'college' ? 'Your placement workspace' : 'Your hiring workspace'}</h2>
                <ul>{portal.steps.map(([icon, label]) => <li key={label}><i className={'bi bi-' + icon} aria-hidden="true" />{label}</li>)}</ul>
                <Link className="landing-role-link" to={session?.role === portal.id ? getDashboardPath(portal.id) : '/register?role=' + portal.id}>
                  {session?.role === portal.id ? 'Open your workspace' : portal.action} <i className="bi bi-arrow-right" aria-hidden="true" />
                </Link>
              </div>
            </aside>
          </div>
        </section>

        <section className="landing-shell category-directory" aria-label="Browse by opportunity type">
          {categories.map(([key, label, icon, description]) => (
            <Link key={key} to={'/explore?type=' + key}>
              <i className={'bi bi-' + icon + ' directory-icon'} aria-hidden="true" />
              <strong>{label}</strong><span>{description}</span><i className="bi bi-arrow-up-right" aria-hidden="true" />
            </Link>
          ))}
        </section>

        <section className="landing-shell landing-section board-section" aria-labelledby="board-heading">
          <header className="board-heading landing-section-heading">
            <div><h2 id="board-heading">Opportunity directory</h2><p>Browse listings from colleges and hiring teams.</p></div>
            <Link className="landing-role-link" to="/explore">View all opportunities <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
          </header>
            <form className="discovery-search board-search" role="search" onSubmit={search}>
              <label htmlFor="home-query">Keywords or location</label>
              <input id="home-query" type="search" name="q" placeholder="Role, organization, or city" />
              <label htmlFor="home-type">Opportunity type</label>
              <select id="home-type" name="type"><option value="">All opportunities</option>
                {categories.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
              </select>
              <button className="landing-button" type="submit"><i className="bi bi-search" aria-hidden="true" /> Search opportunities</button>
            </form>
          {status === 'loading' && <p className="board-message" role="status">Loading openings...</p>}
          {status === 'error' && <div className="board-message" role="alert">We could not load openings. <button className="landing-button landing-button-outline" onClick={retry}>Try again</button></div>}
          {status === 'loaded' && (openings.length ? <ul className="opening-list">{openings.slice(0, 4).map(item => (
            <li key={item.id}><Link to={'/explore?opening=' + encodeURIComponent(item.id)}>
              <span className="public-opportunity-type">{item.type}{deadlinePassed(item) && " / Closed"}</span><strong>{item.title}</strong>
              <span>{[item.organizerName, item.location].filter(Boolean).join(' / ')}</span><i className="bi bi-arrow-right" aria-hidden="true" />
            </Link></li>
          ))}</ul> : <p className="board-message">No opportunities have been published yet. You can build your profile and prepare your resume while you wait.</p>)}
        </section>

        <section className="journey-section" aria-labelledby="journey-title">
          <div className="landing-shell landing-section">
            <header className="landing-section-heading"><h2 id="journey-title">From discovery to interview</h2>
              <p>Keep the details of your job search together as you move through each stage.</p>
            </header>
            <ol className="journey-list">
              {[
                ['Find a role', 'Read the eligibility criteria and deadline. Save an opening in your student workspace to revisit it later.', '/explore', 'Find openings'],
                ['Prepare your application', 'Add your education, skills, and project links to your profile. Export your resume and attach it when you apply.', '/student/profile', 'Edit your profile'],
                ['Follow your progress', 'Review the applications you have sent. When an employer schedules an interview, find the date and meeting details in your workspace.', '/student/interviews', 'Check interviews'],
              ].map(([title, description, path, action]) => <li key={path}>
                <h3>{title}</h3><p>{description}</p><Link className="landing-role-link" to={path}>{action} <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
              </li>)}
            </ol>
          </div>
        </section>
        <section id="portals" className="landing-shell landing-section" aria-labelledby="portals-title">
          <header className="landing-section-heading">
            <h2 id="portals-title">Choose your workspace</h2>
            <p>Select your account type to get started.</p>
          </header>
          <div className="landing-role-grid">
            {portals.map(({ id, title, icon, description, action, steps }) => (
              <article key={id} className={`landing-role-card landing-role-${id}`}>
                <span className="landing-role-icon"><i className={`bi bi-${icon}`} aria-hidden="true" /></span>
                <h3>{title}</h3>
                <p>{description}</p>
                <ul className="landing-role-steps">
                  {steps.map(([stepIcon, label]) => <li key={label}><i className={`bi bi-${stepIcon}`} aria-hidden="true" /> {label}</li>)}
                </ul>
                <Link to={session?.role === id ? getDashboardPath(id) : `/register?role=${id}`} className="landing-role-link">{session?.role === id ? `Open your workspace` : action} <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
              </article>
            ))}
          </div>
        </section>

        <section id="career-tools" className="landing-career" aria-labelledby="career-title">
          <div className="landing-shell landing-career-inner">
            <div>
              <h2 id="career-title">Prepare for the role you want.</h2>
              <p>Start with your experience. Use your profile to decide where to apply and what to learn next.</p>
            </div>
            <div className="landing-career-list">
              <div><i className="bi bi-file-earmark-person" aria-hidden="true" /><div><h3>Resume builder</h3><p>Turn your profile, projects, and skills into a resume you can export.</p><Link to="/resume">Build your resume <i className="bi bi-arrow-right" aria-hidden="true" /></Link></div></div>
              <div><i className="bi bi-signpost-split" aria-hidden="true" /><div><h3>Career recommendations</h3><p>Explore roles that use the skills you already have.</p><Link to="/ai/career-role">Explore career paths <i className="bi bi-arrow-right" aria-hidden="true" /></Link></div></div>
              <div><i className="bi bi-map" aria-hidden="true" /><div><h3>Skill gaps and learning roadmaps</h3><p>Compare your skills with a target role and plan what to learn next.</p><Link to="/ai/skill-gap">Review your skills <i className="bi bi-arrow-right" aria-hidden="true" /></Link></div></div>
            </div>
          </div>
        </section>
        <section className="landing-shell landing-section landing-guide" aria-labelledby="guide-heading">
          <h2 id="guide-heading">Before you apply</h2>
          <div>
            {[
              ['Can I browse before creating an account?', 'Yes. Open a listing to read its requirements, benefits, and deadline. Sign in with a student account when you are ready to apply.', '/explore', 'Browse the directory'],
              ['What should I prepare for an application?', 'Review the eligibility requirements first. From your student workspace you can attach your resume and include a message to the organizer.', '/resume', 'Prepare your resume'],
              ['Where can I check my application status?', 'Open Applications to see the current status and submitted details. Scheduled interviews appear in the Interviews section of your workspace.', '/applications', 'View applications'],
            ].map(([question, answer, path, action]) => <details key={question}>
              <summary>{question}</summary><p>{answer}</p><Link to={path} className="landing-role-link">{action} <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
            </details>)}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
