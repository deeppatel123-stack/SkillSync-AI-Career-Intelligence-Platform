import { useState } from 'react';
import { Link } from 'react-router-dom';
import PublicNavbar from '../components/PublicNavbar';
import Footer from '../components/Footer';
import '../styles/landing.css';

const portals = [
  {
    id: 'student', title: 'Students', icon: 'mortarboard', action: 'Create student account',
    description: 'Build your résumé, find roles worth applying for, and see where each application stands.',
    previewTitle: 'Your opportunity tracker', previewDescription: 'Keep deadlines and next steps in one place.',
    rows: [
      ['Frontend Engineering Intern', 'Internship', 'Shortlisted', 'green', 'code-slash'],
      ['Campus Design Sprint', 'Hackathon', 'Saved', 'sand', 'lightning-charge'],
      ['Graduate Product Analyst', 'Job', 'Interview', 'lilac', 'bar-chart'],
    ],
    steps: [['person-vcard', 'Build your profile'], ['compass', 'Find an opportunity'], ['calendar2-check', 'Track your next step']],
  },
  {
    id: 'college', title: 'Colleges', icon: 'buildings', action: 'Create college account',
    description: 'Coordinate placement drives, publish college events, and help students stay informed.',
    previewTitle: 'Your placement activity', previewDescription: 'Publish events and manage recruiting on campus.',
    rows: [
      ['Autumn Placement Drive', 'Campus drive', 'Open', 'green', 'building'],
      ['Interview Preparation', 'Workshop', 'Upcoming', 'sand', 'chat-square-dots'],
      ['Campus Careers Fair', 'Career fair', 'Upcoming', 'lilac', 'calendar3'],
    ],
    steps: [['calendar-plus', 'Publish a drive'], ['people', 'Manage participation'], ['bar-chart', 'Review placement progress']],
  },
  {
    id: 'company', title: 'Companies', icon: 'briefcase', action: 'Create company account',
    description: 'Publish early-career roles, review applicants, and schedule interviews from the same workspace.',
    previewTitle: 'Your recruitment pipeline', previewDescription: 'Move candidates from application to interview.',
    rows: [
      ['Software Engineering Intern', 'Internship', 'Review', 'sand', 'code-square'],
      ['Junior Product Designer', 'Job', 'Shortlist', 'green', 'palette'],
      ['Graduate Data Analyst', 'Job', 'Interview', 'lilac', 'bar-chart-line'],
    ],
    steps: [['plus-circle', 'Post an opening'], ['file-earmark-text', 'Review applications'], ['calendar2-check', 'Schedule interviews']],
  },
];

export default function Home() {
  const [portal, setPortal] = useState(portals[0]);

  return (
    <div className="landing">
      <a className="site-skip" href="#main-content">Skip to content</a>
      <PublicNavbar />
      <main id="main-content" tabIndex={-1}>
        <section className="landing-hero" aria-labelledby="landing-title">
          <div className="landing-shell landing-hero-inner">
            <div className="landing-hero-copy">
              <p className="landing-kicker"><i className="bi bi-compass" aria-hidden="true" /> CAMPUS TO CAREER</p>
              <h1 id="landing-title">Find your next <em>opportunity.</em></h1>
              <p className="landing-intro">Discover jobs and internships, build your résumé, and manage every application in one place.</p>
              <div className="landing-actions">
                <Link to="/explore" className="landing-button landing-button-primary">
                  Explore opportunities <i className="bi bi-arrow-up-right" aria-hidden="true" />
                </Link>
                <Link to="/register" className="landing-button landing-button-outline">Create an account</Link>
              </div>
            </div>

            <div className="landing-demo" aria-label="Interactive workspace preview">
              <div className="landing-demo-top">
                <span><i className="bi bi-intersect" aria-hidden="true" /> Workspace preview</span>
                <small>Sample data</small>
              </div>
              <div className="landing-demo-body">
                <div className="landing-demo-switch" aria-label="Preview a portal">
                  {portals.map((item) => (
                    <button type="button" key={item.id} onClick={() => setPortal(item)} aria-pressed={item.id === portal.id}>
                      <i className={`bi bi-${item.icon}`} aria-hidden="true" /> {item.title}
                    </button>
                  ))}
                </div>
                <div className="landing-demo-panel" aria-live="polite">
                  <h2>{portal.previewTitle}</h2>
                  <p>{portal.previewDescription}</p>
                  <ul className="landing-demo-rows">
                    {portal.rows.map(([title, type, status, tone, icon]) => (
                      <li key={title}>
                        <span className={`landing-demo-icon tone-${tone}`}><i className={`bi bi-${icon}`} aria-hidden="true" /></span>
                        <span className="landing-demo-row-text"><strong>{title}</strong><small>{type}</small></span>
                        <span className={`landing-demo-status tone-${tone}`}>{status}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link className="landing-demo-link" to={`/register?role=${portal.id}`}>{portal.action} <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
              </div>
            </div>
          </div>
        </section>

        <div className="landing-category-band">
          <div className="landing-shell landing-category-inner">
            <span>Browse by type</span>
            <Link to="/explore?type=job"><i className="bi bi-briefcase" aria-hidden="true" /> Jobs <i className="bi bi-arrow-up-right" aria-hidden="true" /></Link>
            <Link to="/explore?type=internship"><i className="bi bi-lightning-charge" aria-hidden="true" /> Internships <i className="bi bi-arrow-up-right" aria-hidden="true" /></Link>
            <Link to="/explore?type=hackathon"><i className="bi bi-code-slash" aria-hidden="true" /> Hackathons <i className="bi bi-arrow-up-right" aria-hidden="true" /></Link>
            <Link to="/explore?type=event"><i className="bi bi-calendar3" aria-hidden="true" /> Events <i className="bi bi-arrow-up-right" aria-hidden="true" /></Link>
          </div>
        </div>

        <section id="portals" className="landing-shell landing-section" aria-labelledby="portals-title">
          <header className="landing-section-heading">
            <h2 id="portals-title">A workspace for your role.</h2>
            <p>See what you can do from your first day on SkillSync.</p>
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
                <Link to={`/register?role=${id}`} className="landing-role-link">{action} <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
              </article>
            ))}
          </div>
        </section>

        <section id="career-tools" className="landing-career" aria-labelledby="career-title">
          <div className="landing-shell landing-career-inner">
            <div>
              <h2 id="career-title">Prepare for the role you want.</h2>
              <Link to="/register?role=student" className="landing-button landing-button-light">
                Get started as a student <i className="bi bi-arrow-up-right" aria-hidden="true" />
              </Link>
            </div>
            <div className="landing-career-list">
              <div><i className="bi bi-file-earmark-person" aria-hidden="true" /><div><h3>Résumé builder</h3><p>Turn your profile, projects, and skills into a résumé you can export.</p></div></div>
              <div><i className="bi bi-signpost-split" aria-hidden="true" /><div><h3>Career recommendations</h3><p>Explore roles that use the skills you already have.</p></div></div>
              <div><i className="bi bi-map" aria-hidden="true" /><div><h3>Skill gaps and learning roadmaps</h3><p>Compare your skills with a target role and plan what to learn next.</p></div></div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
