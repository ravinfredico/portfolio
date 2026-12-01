import Nav from '@/components/Nav';
import Stage from '@/components/Stage';
import HeroName from '@/components/HeroName';
import MotionRoot from '@/components/MotionRoot';
import Carousel from '@/components/Carousel';
import ShippingRecord from '@/components/ShippingRecord';
import StackRows from '@/components/StackRows';
import PhotoStrip from '@/components/PhotoStrip';
import CopyEmail from '@/components/Contact';
import { DownloadIcon, GitHubIcon, LinkedInIcon, LINKS } from '@/components/icons';
import { PROJECTS, withDemos } from '@/lib/projects';
import { getGitHub } from '@/lib/github';

export const revalidate = 3600;   // the GitHub calendar refreshes hourly

export default async function Home() {
  const gh = await getGitHub();
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Nav />
      <MotionRoot />
      <main id="main">
        {/* Stage: the sticky particle canvas sits behind the hero and about sections */}
        <div className="stage" id="stage">
          <Stage />
          <section className="hero" id="top" aria-labelledby="hero-name">
            <div className="hero-sticky">
              <div className="wrap">
                <div className="hero-copy">
                  <HeroName name="Ravin Fredico" />
                  <p className="role" data-enter>Computer Science (AI) graduate, Taylor&apos;s University</p>
                  <p className="lead" data-enter>I build AI agents and the software around them. At Aivion Technologies I was the primary developer of <strong>AgentCX</strong>, an AI-agent customer operations platform: <strong>85% of commits</strong> and <strong>1,657 automated tests</strong>.</p>
                  <div className="ctas" data-enter>
                    <a className="btn btn-primary" href="#projects">View projects</a>
                    <a className="btn btn-ghost" href={LINKS.cv} download data-umami-event="cv-download" data-umami-event-from="hero"><DownloadIcon />Download CV</a>
                  </div>
                </div>
              </div>
              <p className="scroll-hint" data-enter aria-hidden="true"><span />Scroll</p>
            </div>
          </section>
          <section className="about" id="about" aria-labelledby="about-h">
            <div className="wrap">
              <div className="about-copy" data-reveal>
                <h2 id="about-h">About</h2>
                <p>Computer Science graduate from Taylor&apos;s University, Malaysia, with a specialisation in AI and a minor in Fintech. At Aivion Technologies I started as an analyst, mapping a client&apos;s warehouse workflows and writing the requirements, then became the main developer of the platform those requirements were for.</p>
              </div>
            </div>
          </section>
        </div>

        <section className="projects section" id="projects" aria-labelledby="projects-h">
          <div className="wrap"><Carousel projects={withDemos(PROJECTS)} /></div>
        </section>

        <ShippingRecord gh={gh} />

        <section className="experience section" id="experience" aria-labelledby="exp-h">
          <div className="wrap">
            <h2 id="exp-h" data-reveal>Experience</h2>
            <div className="xp" data-reveal>
              <div className="xp-when"><p className="mono">Apr 2026 – Aug 2026</p><p className="xp-where">Puchong Jaya, Selangor, On-site</p></div>
              <div className="xp-what">
                <h3>AI System Analyst Intern</h3>
                <p className="xp-org">Aivion Technologies <span>(formerly Synergy XYZ)</span></p>
                <ul>
                  <li>Mapped the client&apos;s warehouse workflows, compared CRM and AI platforms (Salesforce, HubSpot, Attio) and wrote the integration requirements and user stories.</li>
                  <li>Became primary developer of AgentCX: 473 of 556 commits (85%), about 133,000 lines and about 150 pull requests in seven weeks.</li>
                  <li>Supported a live client system migration and delivered 7 client web pages from Figma designs.</li>
                  <li>Worked spec-first with Claude Code; every merge was verified by a test suite pinned offline from live AI providers.</li>
                </ul>
              </div>
            </div>
            <div className="xp" data-reveal>
              <div className="xp-when"><p className="mono">Final semester, Feb 2027</p><p className="xp-where">Subang Jaya, Malaysia</p></div>
              <div className="xp-what">
                <h3>Bachelor of Computer Science</h3>
                <p className="xp-org">Taylor&apos;s University<span>, specialisation in AI, minor in Fintech</span></p>
                <ul>
                  <li>CGPA 3.56 / 4.00. Dean&apos;s List for 5 semesters.</li>
                  <li>Coursework: Data Analytics and Machine Learning, Big Data, Computer Vision, NLP.</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="stack section" id="stack" aria-labelledby="stack-h">
          <div className="wrap"><h2 id="stack-h" data-reveal>Tech stack</h2><StackRows /></div>
        </section>

        <section className="leadership section" id="leadership" aria-labelledby="lead-h">
          <div className="wrap"><h2 id="lead-h" data-reveal>Leadership</h2></div>
          <PhotoStrip />
          <div className="wrap">
            <div className="lead-roles" data-reveal>
              <article><p className="pmeta">Aug 2025 – Aug 2026, member since Aug 2023</p><h3>Treasurer, Executive Committee</h3><p className="lead-org">Komando&apos;45 Indonesian Student Society</p><p>Ran an RM 20,000 operating budget with cash-flow tracking and quarterly reports, and handed an RM 5,000 surplus to the next committee.</p></article>
              <article><p className="pmeta">Dec 2024 – May 2025</p><h3>Project Manager</h3><p className="lead-org">Komando Cup 2025</p><p>Led the PR and logistics teams for a 500+ attendee tournament, managed RM 12,000 in resources and secured external sponsorship.</p></article>
            </div>
          </div>
        </section>

        <section className="work section" id="work" aria-labelledby="work-h">
          <div className="wrap">
            <h2 id="work-h" data-reveal>Work with me</h2>
            <div className="svc">
              <div className="svc-row">
                <svg viewBox="0 0 180 112" aria-hidden="true"><rect x="8" y="8" width="164" height="96" rx="8" fill="#0D110E" stroke="#2A352D" /><path d="M8 26h164" stroke="#2A352D" /><circle cx="20" cy="17" r="3" fill="#2A352D" /><circle cx="30" cy="17" r="3" fill="#2A352D" /><circle cx="40" cy="17" r="3" fill="#2A352D" /><rect x="20" y="38" width="70" height="8" rx="3" fill="#E6ECE7" /><rect x="20" y="52" width="54" height="5" rx="2" fill="#808C84" /><rect x="20" y="70" width="34" height="14" rx="5" fill="#4ADE80" /><rect x="104" y="38" width="56" height="54" rx="6" fill="#131915" stroke="#2A352D" /><path d="M110 84l14-16 10 10 8-8 12 14z" fill="#2A352D" /><circle cx="146" cy="52" r="5" fill="#2A352D" /></svg>
                <div><h3>Websites</h3><p className="tag">Built from your Figma file or a written brief.</p><p className="desc">Fast pages for phone and desktop, with the motion and 3D kept light so they load quickly.</p></div>
                <a className="go" href="#contact" aria-label="Ask about a website">→</a>
              </div>
              <div className="svc-row">
                <svg viewBox="0 0 180 112" aria-hidden="true"><defs><marker id="a2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#4ADE80" /></marker></defs><rect x="6" y="40" width="40" height="30" rx="6" fill="#131915" stroke="#2A352D" /><rect x="66" y="34" width="48" height="42" rx="8" fill="#0f2418" stroke="#4ADE80" /><circle cx="90" cy="55" r="7" fill="#4ADE80" /><rect x="134" y="40" width="40" height="30" rx="6" fill="#131915" stroke="#2A352D" /><rect x="66" y="88" width="48" height="18" rx="6" fill="#1f1a0e" stroke="#E9B44C" /><g stroke="#4ADE80" strokeWidth="1.5" fill="none" markerEnd="url(#a2)"><path d="M46 55h18" /><path d="M114 55h18" /><path d="M90 76v10" /></g></svg>
                <div><h3>AI agents</h3><p className="tag">Agents that use your tools.</p><p className="desc">They ask a person before risky actions and keep a log of everything they do.</p></div>
                <a className="go" href="#contact" aria-label="Ask about an AI agent">→</a>
              </div>
            </div>
          </div>
        </section>

        <section className="contact section" id="contact" aria-labelledby="contact-h">
          <div className="wrap contact-in">
            <h2 id="contact-h" data-reveal>Contact</h2>
            <p className="section-lead" data-reveal>Email is the fastest way to reach me, for roles or freelance work.</p>
            <div className="contact-row" data-reveal><CopyEmail /></div>
            <div className="contact-row contact-links" data-reveal>
              <a className="btn btn-li" href={LINKS.linkedin} target="_blank" rel="noopener" data-umami-event="outbound" data-umami-event-to="linkedin" data-umami-event-from="contact"><LinkedInIcon />LinkedIn</a>
              <a className="btn btn-ghost" href={LINKS.github} target="_blank" rel="noopener" data-umami-event="outbound" data-umami-event-to="github" data-umami-event-from="contact"><GitHubIcon />GitHub</a>
              <a className="btn btn-ghost" href={LINKS.cv} download data-umami-event="cv-download" data-umami-event-from="contact"><DownloadIcon />Download CV</a>
            </div>
          </div>
        </section>
      </main>
      <footer className="foot">
        <div className="wrap foot-in"><p>© 2026 Ravin Fredico (黄照伟)</p><p>Logos: Simple Icons (CC0)</p></div>
      </footer>
    </>
  );
}
