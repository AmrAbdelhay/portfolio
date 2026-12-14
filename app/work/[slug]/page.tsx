import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { publishedContent } from "../../cms/server";

import RSPortfolio, { DesignGallery } from "../../rs-portfolio";
import RSGallery from "../../rs-gallery";
import BrandSocials from "../../brand-socials";
import { CreativeTest, OrderJourney, BrandJourney } from "../../noga-story";

export const dynamic = "force-dynamic";
function NogaScreens({ id, title, images }: { id: string; title: string; images: { image: string; label: string }[] }) {
  const screens = images.filter(item => item.image);
  if (!screens.length) return null;
  return <section className="shell noga-screens" id={id}>
    <h2>{title}</h2>
    <div>{screens.map(({ image, label }, index) => (
      <figure key={image + index}>
        <a href={image} target="_blank" rel="noreferrer">
          <img src={image} alt={label || title + " " + (index + 1)} loading="lazy" />
        </a>
        {label && <figcaption dir="auto">{label}</figcaption>}
      </figure>
    ))}</div>
  </section>;
}

const nogaFeedback = {
  title: "Customer feedback",
  description: "",
  role: "",
  url: "",
  images: Array.from({ length: 10 }, (_, index) => ({
    image: `/work/noga/feedback/review-${String(index + 1).padStart(2, "0")}.jpg`,
    label: `Noga Home customer feedback ${index + 1}`,
  })),
};
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const { caseStudies } = await publishedContent();
  const study = caseStudies.find((item) => item.slug === slug);
  return { title: study ? `${study.name} — Amr Ahmed Abdelhay` : "Portfolio", description: study?.summary };
}

export default async function CasePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { caseStudies, details, aleemDesigns, nogaMetaScreens, nogaAdminScreens, nogaDesigns, rsWorks, rsDesigns, rsCampaigns, rsContent, brandPlatforms } = await publishedContent();
  if (!Object.hasOwn(details, slug) || !caseStudies.some(item => item.slug === slug)) notFound();
  const detail = details[slug as keyof typeof details];
  const study = caseStudies.find((item) => item.slug === slug)!;
  return <main className="detail-page" style={{ "--detail-accent": study.accent } as React.CSSProperties}>
    <nav className="nav shell" aria-label="Case study navigation"><Link className="brand-mark" href="/" aria-label="Portfolio home">AA</Link><Link className="detail-back" href="/#work">← All case studies</Link></nav>
    <header className="detail-hero shell"><div className="detail-overline">CASE STUDY / {study.market} / {study.period}</div><div className="detail-hero-row"><div><h1>{study.name}<span>{detail.headline}</span></h1><p>{detail.intro}</p><BrandSocials slug={slug} name={study.name} platforms={brandPlatforms} /></div><img src={study.image} alt={`${study.name} logo`} /></div><div className="detail-tags">{study.tags.map(tag => <span key={tag}>{tag}</span>)}</div></header>
    {study.template !== "rs" && !!study.metrics.length && <section className="detail-metrics shell" aria-label="Selected results">{study.metrics.map(metric => <div key={metric.label}><strong>{metric.value}</strong><span>{metric.label}</span></div>)}{study.template === "noga" && <p>Messaging contacts are summed across 38 campaigns and may include repeat contacts. I personally closed about 95% of Noga Home’s sales. Total spending was approximately EGP 50,000. These figures are my estimates, separate from the Meta campaign report below.</p>}</section>}
    {study.template === "noga" && <BrandJourney logo={study.image} />}
    {study.template === "noga" && <section className="noga-messaging shell" id="noga-messaging" aria-labelledby="noga-messaging-title">
      <span className="creative-gallery-eyebrow">META ADS · PAID MEDIA</span>
      <h2 id="noga-messaging-title">Messaging campaign results</h2>
      <div className="detail-metrics">
        <div><strong>4,623</strong><span>Messaging conversations started</span></div>
        <div><strong>EGP 3.87</strong><span>Average cost per conversation started</span></div>
        <div><strong>EGP 17,871.48</strong><span>Messaging campaign spend</span></div>
        <p>Source: Meta Ads Manager export covering 17 Aug 2025 to 10 Nov 2026. Totals are for the 26 campaigns that reported messaging conversations started as their result.</p>
      </div>
    </section>}
    {study.template === "noga" && <>
      <CreativeTest />
      <NogaScreens id="noga-meta" title="Meta campaign overview and ad results" images={nogaMetaScreens} />
      <OrderJourney />
    </>}
    {study.template === "rs" && <><nav className="rs-section-nav shell" aria-label="RS work categories">{!!rsDesigns.length && <a href="#rs-designs">Designs</a>}{!!rsWorks.length && <a href="#rs-creative">Videos</a>}{!!rsCampaigns.length && <a href="#rs-campaigns">Campaign results</a>}{!!rsContent.length && <a href="#rs-content">Content writing</a>}</nav>
      <div className="shell"><div className="reel-results">
        {rsWorks.filter(work => work.views && work.badge && work.role && work.url).slice(0,2).map(work =>
          <a key={work.id} href={work.url} target="_blank" rel="noreferrer">
            <strong>{work.views} views · {work.badge}</strong>
            <span>{work.title} ↗</span>
            <small>My role · {work.role}</small>
            <small>{work.note}</small>
          </a>)}
      </div></div>
      <RSPortfolio designs={rsDesigns} campaigns={rsCampaigns} content={rsContent} />{!!rsWorks.length && <RSGallery works={rsWorks} />}</>}
    <section className="detail-chapters shell"><div className="section-label"><span>01</span> My work at {study.name}</div><div className="detail-chapter-list">{detail.chapters.filter(chapter => study.template !== "rs" || !/^(Sales|Operations) ·/.test(chapter.title)).map(chapter => <article key={chapter.number}><span className="chapter-number">{chapter.number}</span><div><h2>{chapter.title}</h2><p>{chapter.text}</p><small>{chapter.evidence}</small></div></article>)}</div></section>
    {study.template === "rs" && <details className="rs-history shell"><summary>Earlier experience · Sales & operations</summary><div className="detail-chapter-list">{detail.chapters.filter(chapter => /^(Sales|Operations) ·/.test(chapter.title)).map(chapter => <article key={chapter.number}><div><h2>{chapter.title}</h2><p>{chapter.text}</p><small>{chapter.evidence}</small></div></article>)}</div>{!!study.metrics.length && <div className="detail-metrics" aria-label="Earlier sales role results">{study.metrics.map((metric, i) => <div key={i}><strong>{metric.value}</strong><span>{metric.label}</span></div>)}<p>Earlier sales role · Approximate results from the initial three-month period, separate from marketing campaign performance.</p></div>}</details>}
    {study.template === "aleem" && <section className="shell copy-samples">
      <h2>Writing for Saudi learners</h2>
      <p>I used questions about everyday business decisions to introduce financial concepts in Arabic.</p>
      {aleemDesigns.filter(item => /design-0[35]\.webp$/.test(item.image)).map(item =>
        <a key={item.image} href={item.image} dir="rtl" lang="ar">{item.label}</a>)}
    </section>}
    {study.template === "aleem" && <DesignGallery brand="Aleem" designs={aleemDesigns.map(design => ({ title: design.label, description: "Arabic educational design crafted for Aleem’s audience and learning goals.", role: "Social design / visual communication", url: design.image, images: [{ image: design.image, label: design.label }] }))} />}
    {study.template === "noga" && <DesignGallery brand="Noga" designs={nogaDesigns} />}
    {study.template === "noga" && <RSGallery brand="Noga Home" works={[
      { id: "noga-video", title: "Noga Home video ad", description: "Video advertising creative for Noga Home.", badge: "AD", video: "/work/noga/noga-video-ad.mp4", poster: "/work/noga/noga-video-ad.jpg", url: "https://www.facebook.com/share/r/1CTa1EyVDV/" },
      { id: "noga-short-video", title: "Noga Home short-form video", description: "Short-form video creative for Noga Home.", video: "/work/noga/noga-short-video.mp4", poster: "/work/noga/noga-short-video.jpg" },
    ]} />}
    {study.template === "noga" && <DesignGallery brand="Noga" designs={[nogaFeedback]} feedbackPost="https://www.facebook.com/share/p/1CFnu8tQ7u/" />}
    {study.template === "noga" && <section className="detail-website shell"><div><span className="section-label"><span>02</span> Website</span><h2>The storefront is part of the story.</h2><p>I designed and developed the Noga Home storefront and its admin dashboard. The website is still under development.</p></div><a className="button primary" href="https://noga-home-store.nogahome.workers.dev/" target="_blank" rel="noreferrer">Visit Noga Home ↗</a></section>}
    {study.template === "noga" && <NogaScreens id="noga-admin" title="Store admin dashboard" images={nogaAdminScreens} />}
    <footer className="detail-footer shell"><Link href="/#work">← Back to all work</Link><span>Amr Ahmed Abdelhay · 2026</span></footer>
  </main>;
}
