import { Link } from 'react-router-dom';
import PublicNavbar from '../components/PublicNavbar';
import Footer from '../components/Footer';
import '../styles/landing.css';

const roles = [
  { id: 'student', title: 'Students', icon: 'mortarboard', description: 'Find internships, jobs and hackathons. Save opportunities and track every application.', action: 'Join as a student' },
  { id: 'college', title: 'Colleges', icon: 'building', description: 'Run campus drives, share opportunities and follow your students’ placement progress.', action: 'Join as a college' },
  { id: 'company', title: 'Companies', icon: 'briefcase', description: 'Post openings, review applications and coordinate interviews with early-career candidates.', action: 'Join as a company' },
];

const tools = [
  { title: 'Build a résumé', icon: 'file-earmark-text', description: 'Turn your skills, projects and experience into a résumé you can download.' },
  { title: 'Plan what to learn next', icon: 'signpost-split', description: 'Compare your skills with a target role and explore a learning roadmap.' },
  { title: 'Track your applications', icon: 'columns-gap', description: 'See what you’ve applied for, check status updates and keep interview details in one place.' },
];

export default function Home() {
  return (
    <div className="landing">
      <a className="landing-skip" href="#main-content">Skip to content</a>
      <PublicNavbar />
      <main id="main-content">
        <section className="landing-hero" aria-labelledby="landing-title">
          <div className="landing-shell landing-hero-inner">
            <div className="landing-hero-copy">
              <p className="landing-label"><span /> The campus career platform</p>
              <h1 id="landing-title">Your career<br className="landing-desktop-break" /> starts <em>here.</em></h1>
              <p className="landing-intro">Find your first internship or job, build a résumé, and keep track of every application.</p>
              <div className="landing-actions">
                <Link to="/register?role=student" className="landing-button landing-button-lime">
                  Create student account <i className="bi bi-arrow-up-right" aria-hidden="true" />
                </Link>
                <a href="#portals" className="landing-button landing-button-outline">
                  Explore SkillSync <i className="bi bi-arrow-down" aria-hidden="true" />
                </a>
              </div>
            </div>
            <div className="landing-hero-media">
              <img src="/campus-careers.jpg" alt="University students working together at a laptop" fetchPriority="high" width="1200" height="900" />
            </div>
          </div>
        </section>

        <div className="landing-categories">
          <ul className="landing-shell" aria-label="Opportunity types">
            <li><i className="bi bi-briefcase" aria-hidden="true" /> Jobs</li>
            <li><i className="bi bi-building" aria-hidden="true" /> Internships</li>
            <li><i className="bi bi-code-slash" aria-hidden="true" /> Hackathons</li>
            <li><i className="bi bi-calendar3" aria-hidden="true" /> Campus drives</li>
          </ul>
        </div>

        <section id="portals" className="landing-shell landing-section" aria-labelledby="portals-title">
          <div className="landing-section-heading">
            <h2 id="portals-title">Find your place on SkillSync</h2>
          </div>
          <div className="landing-role-grid">
            {roles.map(({ id, title, icon, description, action }) => (
              <article key={id} className="landing-role-card">
                <span className="landing-role-icon"><i className={`bi bi-${icon}`} aria-hidden="true" /></span>
                <h3>{title}</h3>
                <p>{description}</p>
                <Link to={`/register?role=${id}`} className="landing-role-link">
                  {action} <i className="bi bi-arrow-up-right" aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>
        </section>

        <section id="career-tools" className="landing-tools" aria-labelledby="tools-title">
          <div className="landing-shell landing-tools-inner">
            <div>
              <h2 id="tools-title">Get ready for your first role</h2>
              <Link to="/register?role=student" className="landing-button landing-button-primary">
                Create student account <i className="bi bi-arrow-up-right" aria-hidden="true" />
              </Link>
            </div>
            <ul>
              {tools.map(({ title, icon, description }) => (
                <li key={title}>
                  <span className="landing-role-icon"><i className={`bi bi-${icon}`} aria-hidden="true" /></span>
                  <div><h3>{title}</h3><p>{description}</p></div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
