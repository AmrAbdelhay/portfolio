"use client";

import { useMemo, useRef, useState, type MouseEvent } from "react";
import type { PortfolioContent } from "./cms/content";



export default function Home({ content }: { content: PortfolioContent }) {
  const { caseStudies, experience, projects, services, stack, profile } = content;
  const nogaMetrics = caseStudies.find(study => study.slug === "noga")?.metrics ?? [];
  const email = "amr743366@gmail.com";
  const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}`;
  const contact = useRef<HTMLDialogElement>(null);
  const address = useRef<HTMLInputElement>(null);
  const [copyStatus, setCopyStatus] = useState("");

  function openContact(event: MouseEvent<HTMLAnchorElement>) {
    if (!contact.current?.showModal || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    setCopyStatus("");
    contact.current.showModal();
  }

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      setCopyStatus("Email copied");
    } catch {
      address.current?.focus();
      address.current?.select();
      setCopyStatus("Select the address above and copy it manually.");
    }
  }

  const revenue = nogaMetrics.find(metric => metric.label === "Sales revenue")?.value;
  const [activeFilter, setActiveFilter] = useState("All");
  const filters = ["All", ...new Set(projects.filter(p => p.status === "live").map(p => p.category))];
  const visibleProjects = useMemo(
    () => projects.filter((project) => project.status === "live" && (activeFilter === "All" || project.category === activeFilter)),
    [activeFilter, projects],
  );

  return (
    <main>
      <nav className="nav shell" aria-label="Primary navigation">
        <a className="brand-mark" href="#" aria-label="Amr Ahmed Abdelhay, home">AA</a>
        <div className="nav-links"><a href="#work">Work</a><a href="#library">Library</a><a href="#experience">Experience</a><a href="#about">About</a></div>
        <a className="nav-cta" href="/Amr-Abdelhay-CV.pdf" download>Download CV <span aria-hidden="true">↓</span></a>
      </nav>

      <section className="hero shell" id="top">
        <div className="hero-kicker reveal"><span className="status-dot" /> {profile.location}</div>
        <h1 className="hero-title reveal delay-1">{profile.headline}<span>{profile.headlineSecond}</span></h1>
        <div className="hero-bottom reveal delay-2">
          <p>I&apos;m <strong>{profile.name}</strong>, a {profile.title} {profile.intro}
            {revenue && <> I founded Noga Home and grew it to <strong>{revenue} in sales</strong> while managing campaigns and selling directly to customers.</>}</p>
          <div className="hero-actions"><a className="button primary" href="#work">Explore my work <span>↓</span></a><a className="button ghost" href={gmail} onClick={openContact} aria-haspopup="dialog">Email me ↗</a></div>
        </div>
        <div className="hero-portrait">
          <img src={profile.portrait} alt={profile.name} />
        </div>
      </section>

      <section className="impact shell" aria-label="Selected performance results">
        <div className="section-label"><span>01</span> Measured impact</div>
        <div className="stat-grid">
          {nogaMetrics.map(metric => <article key={metric.label}><strong>{metric.value}</strong><span>{metric.label}</span></article>)}
          {caseStudies.some(study => study.slug === "noga") && <article><strong>4,623</strong><span>Conversations started · 26 Meta campaigns</span></article>}
        </div>
        <p className="data-note">Noga Home · Sales figures are my estimates. Meta reports cover 17 Aug 2025 to 10 Nov 2026. Contacts are summed across 38 campaigns and may repeat. The conversation count covers 26 campaigns. <a href="/work/noga#noga-messaging">See campaign results ↗</a></p>
      </section>

      <div className="service-rail" aria-label="Services"><div className="service-track">{[...services, ...services].map((service, index) => <span key={`${service}-${index}`}>{service}<b>✦</b></span>)}</div></div>

      <section className="case-section shell" id="work">
        <div className="section-head"><div className="section-label"><span>02</span> Selected case studies</div><p>How I built a brand, marketed financial services and wrote for Saudi learners.</p></div>
        <nav className="brand-shortcuts" aria-label="Open a case study">
          {caseStudies.map(study => <a key={study.slug} href={`/work/${study.slug}`}>{study.name} ↗</a>)}
          {caseStudies.some(study => study.slug === "rs") && <a href="/work/rs#rs-creative">RS videos ↗</a>}
          {caseStudies.some(study => study.slug === "noga") && <a href="/work/noga#noga-creative">Noga videos ↗</a>}
        </nav>
        <div className="case-list">
          {caseStudies.map((study, index) => (
            <article className={`case-card ${index === 0 ? "featured" : ""}`} key={study.name}>
              <div className={`case-visual ${study.image ? "has-logo" : ""}`} style={{ "--accent": study.accent } as React.CSSProperties}>
                <div className="visual-index">0{index + 1}</div>
                {study.image ? <img className={`case-logo logo-${study.slug}`} src={study.image} alt={`${study.name} logo`} /> : <div className="visual-monogram">{study.monogram}</div>}
                <div className="asset-note"><span>{study.image ? "BRAND IDENTITY" : "CASE STUDY VISUAL"}</span><small>{study.assetHint}</small></div>
              </div>
              <div className="case-copy">
                <div className="case-meta"><span>{study.market}</span><span>{study.period}</span></div><h2>{study.name}</h2><h3>{study.role}</h3><p>{study.summary}</p>
                <div className="tag-row">{study.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
                {study.template !== "rs" && !!study.metrics.length && <div className="mini-metrics">{study.metrics.map((metric) => <div key={metric.label}><strong>{metric.value}</strong><span>{metric.label}</span></div>)}</div>}
                <a className="case-work-link" href={`/work/${study.slug}`}>Explore the full {study.name} story ↗</a>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="project-section shell" id="library">
        <div className="section-head"><div className="section-label"><span>03</span> Work library</div><p>Browse campaigns, design work and software projects.</p></div>
        <div className="filters" role="group" aria-label="Filter projects">{filters.map((filter) => <button key={filter} aria-pressed={activeFilter === filter} className={activeFilter === filter ? "active" : ""} onClick={() => setActiveFilter(filter)}>{filter}</button>)}</div>
        <ProjectGrid items={visibleProjects.filter(item => item.category !== "Development")} />
        {visibleProjects.some(item => item.category === "Development") && <section className="development">
          <h2>Web &amp; app development</h2>
          <ProjectGrid items={visibleProjects.filter(item => item.category === "Development")} />
        </section>}
      </section>

      <section className="experience shell" id="experience">
        <div className="section-head"><div className="section-label"><span>04</span> Experience</div><p>A path built across operations, sales, creativity, and growth.</p></div>
        <div className="timeline">{experience.map((item) => <article key={`${item.company}-${item.role}`}><div className="timeline-period">{item.period}</div><div><h3>{item.role}</h3><p>{item.company}</p></div><p className="timeline-copy">{item.description}</p></article>)}</div>
      </section>

      <section className="about shell" id="about">
        <div className="about-copy"><div className="section-label"><span>05</span> About</div><h2>Business thinking.<br />Creative execution.<br /><em>Technical edge.</em></h2><p>{profile.about}</p>
          <div className="stack-group">
            <h3>Certificates</h3>
            <p>Marketing · Web Design · Photoshop (issued by Adobe)</p>
          </div>
          <div className="stack-group">
            <h3>English</h3>
            <p>A2 (CEFR, self-assessed)</p>
          </div>
        </div>
        <div className="stack-panel"><span className="stack-title">TOOLS &amp; CAPABILITIES</span>{stack.map((group) => <div className="stack-group" key={group.name}><h3>{group.name}</h3><p>{group.items.map(item => item === "Flutter" ? "Flutter app development" : item).join(" · ")}</p></div>)}</div>
      </section>

      <footer className="footer shell"><p>Open to digital marketing and brand growth roles.</p><h2>Amr Ahmed Abdelhay</h2><div className="footer-links"><a href={gmail} onClick={openContact} aria-haspopup="dialog">{email}</a><a href="/Amr-Abdelhay-CV.pdf" download>Download CV ↓</a><a href={profile.github} target="_blank" rel="noreferrer">GitHub ↗</a><a href="#">Back to top ↑</a></div><div className="footer-bottom"><span>{profile.name}</span><span>© 2026 · Cairo, Egypt</span></div></footer>
      <dialog className="contact-dialog" ref={contact} aria-labelledby="contact-heading">
        <form method="dialog"><button aria-label="Close">×</button></form>
        <h2 id="contact-heading">Email me</h2>
        <input ref={address} aria-label="Email address" readOnly value={email} onClick={e => e.currentTarget.select()} />
        <button type="button" className="button primary" onClick={copyEmail}>Copy email</button>
        <a className="button ghost" href={gmail} target="_blank" rel="noreferrer">Open Gmail ↗</a>
        <a className="button ghost" href={`mailto:${email}`}>Use my email app ↗</a>
        <div role="status">{copyStatus}</div>
      </dialog>
    </main>
  );
}


function ProjectGrid({ items }: { items: PortfolioContent["projects"] }) {
  if (!items.length) return null;
  return (
        <div className="project-grid">
          {items.map((project) => {
            const paid = project.title === "Noga Paid Growth" && project.link === "/work/noga";
            const image = project.image || (paid ? "/work/noga/meta-campaigns.webp" : project.title === "Noga Home Store" ? "/work/noga/store-overview.webp" : "");
            return (
            <article className="project-card" key={project.title}>
              <div className={`project-thumb tone-${project.tone} ${image ? "has-image" : ""}`} style={image ? { backgroundImage: `linear-gradient(180deg, rgba(0,0,0,.08), rgba(0,0,0,.68)), url(${image})` } : undefined}><span>{project.category}</span><div className="thumb-title">{project.short}</div></div>
              <div className="project-info"><div><h3>{project.title}</h3><p>{project.description}</p></div>{project.link ? <a href={paid ? "/work/noga#noga-messaging" : project.link} target={project.link.startsWith("/") ? undefined : "_blank"} rel="noreferrer" aria-label={`Open ${project.title}`}>↗</a> : <span className="coming">Coming soon</span>}</div>
            </article>
          );})}
        </div>
  );
}
