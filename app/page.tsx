"use client";

import Link from "next/link";

const features = [
  { number: "01", title: "A welcome that feels personal", copy: "Every guest receives a greeting made for them — whether they are attending alone, as a couple, or with family." },
  { number: "02", title: "One private invitation link", copy: "Create one invitation for a person, couple, or household. Share it directly without putting names in the URL." },
  { number: "03", title: "A clearer guest list", copy: "Keep guest groups, contact numbers, event details, and RSVP responses together in one place." },
];

export default function Home() {
  return (
    <main className="landing">
      <nav className="landing-nav">
        <Link href="/" className="wordmark">The Wedding <i>✳</i> Edit</Link>
        <div className="nav-links"><a href="#how-it-works">How it works</a><a href="#features">Features</a><Link href="/admin" className="nav-cta">Open workspace <span>↗</span></Link></div>
      </nav>
      <section className="landing-hero">
        <div className="hero-copy">
          <p className="eyebrow">A MORE THOUGHTFUL WAY TO INVITE</p>
          <h1>Make every<br/><em>invitation</em> feel<br/>like it was made<br/>just for them.</h1>
          <p className="hero-lede">Beautiful, personal wedding invitations — with a simpler way to manage every guest, household, and reply.</p>
          <div className="hero-actions"><Link href="/admin" className="primary-cta">Create your wedding space <span>↗</span></Link><a href="#how-it-works" className="text-cta">See how it works ↓</a></div>
          <div className="hero-proof"><span className="proof-dot"/> PERSONAL INVITATIONS. ONE PLACE.</div>
        </div>
        <div className="hero-art" aria-label="Illustrated wedding invitation preview">
          <div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/>
          <div className="flower flower-a">✿</div><div className="flower flower-b">✳</div>
          <div className="invite-preview">
            <div className="preview-top">THE HONOUR OF YOUR PRESENCE</div>
            <div className="preview-flourish">❧</div>
            <div className="preview-small">TO CELEBRATE THE WEDDING OF</div>
            <div className="preview-names">Aarav <span>&</span><br/>Meera</div>
            <div className="preview-rule"/>
            <div className="preview-date">SUNDAY · 18 FEBRUARY 2027</div>
            <div className="preview-venue">The Garden Courtyard<br/>Nagpur, Maharashtra</div>
            <div className="preview-bottom">WITH LOVE, WE INVITE YOU</div>
          </div>
          <div className="floating-note"><span>✧</span><div><b>A personal hello</b><small>Dear Sharma Family,</small></div></div>
          <div className="art-caption">A LITTLE MORE PERSONAL <span>✦</span></div>
        </div>
      </section>
      <section className="landing-strip"><span>THOUGHTFUL BY DESIGN</span><span>PRIVATE BY DEFAULT</span><span>MADE FOR EVERY GUEST</span></section>
      <section className="landing-section" id="how-it-works">
        <div className="section-intro"><p className="eyebrow">SIMPLE FROM THE FIRST HELLO</p><h2>From your guest list<br/>to their <em>front door.</em></h2></div>
        <div className="steps">
          <article><span>01</span><h3>Set up your wedding</h3><p>Add your names, date, venue, and the celebrations you are hosting.</p></article>
          <article><span>02</span><h3>Build your guest book</h3><p>Add a single guest, a couple, or a whole family with one shared invitation.</p></article>
          <article><span>03</span><h3>Share & hear back</h3><p>Send each private link and keep track of who is coming.</p></article>
        </div>
      </section>
      <section className="feature-section" id="features">
        <div className="feature-heading"><p className="eyebrow">THE DETAILS MATTER</p><h2>Everything starts<br/>with a <em>good welcome.</em></h2></div>
        <div className="feature-list">{features.map(f=><article key={f.number}><span>{f.number}</span><div><h3>{f.title}</h3><p>{f.copy}</p></div><b>↗</b></article>)}</div>
      </section>
      <section className="closing-cta"><p className="eyebrow">YOUR DAY. YOUR PEOPLE. YOUR WAY.</p><h2>Let’s make the<br/><em>first hello</em> special.</h2><Link href="/admin" className="primary-cta">Get started <span>↗</span></Link></section>
      <footer className="landing-footer"><Link href="/" className="wordmark">The Wedding <i>✳</i> Edit</Link><span>Made for the moments that matter.</span><span>© 2026</span></footer>
    </main>
  );
}
