import Link from 'next/link';
export const metadata = { title: 'Page not found' };
export default function NotFound() {
  return (
    <main id="main" className="wrap nf">
      <p className="pmeta">404</p>
      <h1 className="cs-title">This page doesn&apos;t exist.</h1>
      <p className="section-lead">The link may be old. The projects and contact details are on the home page.</p>
      <p className="ctas"><Link className="btn btn-primary" href="/">Go to the home page</Link><Link className="btn btn-ghost" href="/#projects">See projects</Link></p>
    </main>
  );
}
