import { isArabic } from "../../locale";
import { translator } from "../../translations";
import { LanguageSwitch } from "../../language";
import { Count } from "../../interaction";
import { blendedRoasNote, nogaPerformance, rsPerformance } from "../../performance";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { publishedContent } from "../../cms/server";

import RSPortfolio, { DesignGallery } from "../../rs-portfolio";
import RSGallery from "../../rs-gallery";
import BrandSocials from "../../brand-socials";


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
  const { projects, caseStudies, details, aleemDesigns, nogaMetaScreens, nogaAdminScreens, nogaDesigns, rsWorks, rsDesigns, rsCampaigns, rsContent, brandPlatforms } = await publishedContent();
  if (!Object.hasOwn(details, slug) || !caseStudies.some(item => item.slug === slug)) notFound();
  const detail = details[slug as keyof typeof details];
  const study = caseStudies.find((item) => item.slug === slug)!;
  const t = translator(await isArabic());
  const noga = study.template === "noga";
  const operations = projects.find(project => project.title === "RS Operations" && project.status === "live");
  const rsResults = rsPerformance(study.metrics);
  const nogaResults = nogaPerformance(study.metrics);
  return <main className={noga ? "detail-page noga-brief" : "detail-page"} style={{ "--detail-accent": study.accent } as React.CSSProperties}>
    <nav className="nav shell" aria-label="Case study navigation"><Link className="brand-mark" href="/" aria-label="Portfolio home">AA</Link><Link prefetch className="detail-back" href="/#work">{t("← All case studies")}</Link><LanguageSwitch /></nav>
    {noga ? <>
      <header className="detail-hero shell" id="noga-journey">
        <div className="detail-overline">{t(study.market)} · {t(study.period)}</div>
        <div className="detail-hero-row">
          <div>
            <h1>{study.name}</h1>
            <p>{t("I founded Noga Home, launched distribution in Alexandria and expanded across Egypt. I manage brand creative, paid media, pricing and direct customer sales.")}</p>
            <BrandSocials slug={slug} name={study.name} platforms={brandPlatforms} />
          </div>
          <img src={study.image} alt={study.name + " logo"} />
        </div>
      </header>
      <section className="detail-metrics shell" id="noga-messaging" aria-label="Selected results">
        {nogaResults.metrics.map(metric => <div key={metric.label}><Count value={metric.value} /><span>{t(metric.label)}</span></div>)}
        <div><Count value="600–700" /><span>{t("Orders (est.)")}</span></div>
        <div><Count value="4,623" /><span>{t("Messaging Conversations Started")}</span></div>
        <div><Count value="EGP 3.87" /><span>{t("Cost per Messaging Conversation")}</span></div>
        <p>{nogaResults.hasRoas && <>{t(blendedRoasNote)} </>}{t("Messaging results from 26 Meta campaigns · 17 Aug 2025 to 10 Nov 2026.")} <a href="#noga-meta">{t("View ad screenshots ↓")}</a></p>
      </section>
    </> : <>
    <header className="detail-hero shell"><div className="detail-overline">CASE STUDY / {t(study.market)} / {t(study.period)}</div><div className="detail-hero-row"><div><h1>{study.name}<span>{t(detail.headline)}</span></h1><p>{t(detail.intro)}</p><BrandSocials slug={slug} name={study.name} platforms={brandPlatforms} /></div><img src={study.image} alt={`${study.name} logo`} /></div><div className="detail-tags">{study.tags.map(tag => <span key={tag}>{tag}</span>)}</div></header>
      {study.template !== "rs" && !!study.metrics.length && <section className="detail-metrics shell" aria-label="Selected results">{study.metrics.map(metric => <div key={metric.label}><strong>{metric.value}</strong><span>{t(metric.label)}</span></div>)}</section>}
    </>}
    {study.template === "rs" && <>{rsResults.metrics.length > 0 && <section className="detail-metrics shell" aria-label={t("Media buying results")}>{rsResults.metrics.map(metric => <div key={metric.label}><Count value={metric.value} /><span>{t(metric.label)}</span></div>)}{rsResults.hasRoas && <p>{t(blendedRoasNote)}</p>}</section>}<nav className="rs-section-nav shell" aria-label="RS work categories">{!!rsDesigns.length && <a href="#rs-designs">{t("Designs")}</a>}{!!rsWorks.length && <a href="#rs-creative">{t("Videos")}</a>}<a href="#rs-campaigns">{t("Campaign results")}</a>{!!rsContent.length && <a href="#rs-content">{t("Content writing")}</a>}{operations && <a href="#rs-operations">{operations.title}</a>}</nav>
      <div className="shell"><div className="reel-results">
        {rsWorks.filter(work => work.views && work.badge && work.role && work.url).slice(0,2).map(work =>
          <a key={work.id} href={work.url} target="_blank" rel="noreferrer">
            <Count value={work.views} /><small>{t(`Reel views · ${work.badge}`)}</small>
            <span>{work.title} ↗</span>
            <small>{t("My role ·")} {t(work.role)}</small>
            <small>{t(work.note)}</small>
          </a>)}
      </div></div>
      {operations && <section className="rs-section shell" id="rs-operations">
        <h2>{operations.title}</h2>
        <p className="rs-section-intro">{t(operations.description)}</p>
        <a className="button primary" href="/work/rs-operations/demo.html">{t("Try RS Operations ↗")}</a>
      </section>}
      <RSPortfolio designs={rsDesigns} campaigns={rsCampaigns} content={rsContent} />{!!rsWorks.length && <RSGallery works={rsWorks} />}</>}
    {!noga && <section className="detail-chapters shell"><div className="section-label"><span>01</span> {t("My work at")} {study.name}</div><div className="detail-chapter-list">{detail.chapters.filter(chapter => study.template !== "rs" || !/^(Sales|Operations) ·/.test(chapter.title)).map(chapter => <article key={chapter.number}><span className="chapter-number">{chapter.number}</span><div><h2>{t(chapter.title)}</h2><p>{t(chapter.text)}</p><small>{t(chapter.evidence)}</small></div></article>)}</div></section>}
    {study.template === "rs" && <details className="rs-history shell"><summary>{t("Earlier experience · Sales & operations")}</summary><div className="detail-chapter-list">{detail.chapters.filter(chapter => /^(Sales|Operations) ·/.test(chapter.title)).map(chapter => <article key={chapter.number}><div><h2>{t(chapter.title)}</h2><p>{t(chapter.text)}</p><small>{t(chapter.evidence)}</small></div></article>)}</div></details>}
    {study.template === "aleem" && <section className="shell copy-samples">
      <h2>{t("Writing for Saudi learners")}</h2>
      <p>{t("I used questions about everyday business decisions to introduce financial concepts in Arabic.")}</p>
      {aleemDesigns.filter(item => /design-0[35]\.webp$/.test(item.image)).map(item =>
        <a key={item.image} href={item.image} dir="rtl" lang="ar">{item.label}</a>)}
    </section>}
    {study.template === "aleem" && <DesignGallery brand="Aleem" designs={aleemDesigns.map(design => ({ title: design.label, description: "Arabic educational design crafted for Aleem’s audience and learning goals.", role: "Social design / visual communication", url: design.image, images: [{ image: design.image, label: design.label }] }))} />}
    {study.template === "noga" && <DesignGallery brand="Noga" designs={nogaDesigns} />}
    {study.template === "noga" && <RSGallery brand="Noga Home" works={[
      { id: "noga-video", title: "Noga Home video ad", description: "Video advertising creative for Noga Home.", badge: "AD", video: "/work/noga/noga-video-ad.mp4", poster: "/work/noga/noga-video-ad.jpg", url: "https://www.facebook.com/share/r/1CTa1EyVDV/" },
      { id: "noga-short-video", title: "Noga Home short-form video", description: "Short-form video creative for Noga Home.", video: "/work/noga/noga-short-video.mp4", poster: "/work/noga/noga-short-video.jpg" },
    ]} />}
    {noga && <>
      <div id="noga-testing">
        <NogaScreens id="noga-meta" title="Meta Ads Manager" images={nogaMetaScreens.map(item => ({ ...item, label: t(item.label) }))} />
      </div>
      <section className="detail-website shell">
        <div><h2>{t("Noga Home store")}</h2><p>{t("I designed and built the storefront and admin dashboard. Development is ongoing.")}</p></div>
        <a className="button primary" href="https://noga-home-store.nogahome.workers.dev/" target="_blank" rel="noreferrer">{t("Visit Noga Home ↗")}</a>
      </section>
      <details className="noga-more">
        <summary className="shell">{t("Customer feedback")}</summary>
        <DesignGallery brand="Noga" designs={[nogaFeedback]} feedbackPost="https://www.facebook.com/share/p/1CFnu8tQ7u/" />
      </details>
      {!!nogaAdminScreens.length && <details className="noga-more">
        <summary className="shell">{t("Store dashboard screenshots")}</summary>
        <NogaScreens id="noga-admin" title={t("Store admin dashboard")} images={nogaAdminScreens.map(item => ({ ...item, label: t(item.label) }))} />
      </details>}
    </>}
    <footer className="detail-footer shell"><Link prefetch href="/#work">{t("← Back to all work")}</Link><Link href="/#contact">{t("Contact Amr")}</Link><a href="/Amr-Abdelhay-CV.pdf?v=marketing-metrics" download="Amr-Abdelhay-CV-Updated.pdf">{t("Download CV ↓")}</a></footer>
  </main>;
}
