"use client";
import { Count } from "./interaction";
import { blendedRoasNote, rsPerformance } from "./performance";
import { useTranslation } from "./language";
import { useEffect, useRef, useState } from "react";
import type { PortfolioContent } from "./cms/content";
import { rsDesignReach } from "./cms/rs-designs";

type Picture = { image: string; label: string };
function Pictures({ images, title }: { images: Picture[]; title: string }) {
  const pictures = images.filter(item => item.image);
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  if (!pictures.length) return null;
  return <><div className="rs-picture-grid">{pictures.map((item, i) => <button key={i} aria-label={`View ${item.label || title}, image ${i + 1}`} onClick={() => { setIndex(i); dialog.current?.showModal(); }}><img src={item.image} alt={item.label || title} loading="lazy" /></button>)}</div>
    <dialog className="rs-lightbox" ref={dialog} aria-label={title} onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }} onKeyDown={e => { if (e.key === "ArrowRight") setIndex((index + 1) % pictures.length); if (e.key === "ArrowLeft") setIndex((index - 1 + pictures.length) % pictures.length); }}>
      <button className="rs-close" onClick={() => dialog.current?.close()} autoFocus aria-label="Close image">Close ×</button>
      <img src={pictures[index].image} alt={pictures[index].label || title} />
      <div className="rs-lightbox-controls"><button disabled={pictures.length < 2} onClick={() => setIndex((index - 1 + pictures.length) % pictures.length)} aria-label="Previous image">←</button><span>{index + 1} / {pictures.length}</span><button disabled={pictures.length < 2} onClick={() => setIndex((index + 1) % pictures.length)} aria-label="Next image">→</button></div>
      <p dir="auto">{pictures[index].label || title}</p>
    </dialog></>;
}
export function DesignGallery({ brand, designs, feedbackPost }: { brand: string; designs: PortfolioContent["rsDesigns"]; feedbackPost?: string }) {
  const t = useTranslation();
  const pictures = designs.flatMap(work => work.images.map(image => ({ image: image.image, label: image.label || work.title, url: work.url || image.image, designTool: work.designTool, reach: work.reach }))).filter(image => image.image);
  const rail = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const held = useRef(false);
  const pauseUntil = useRef(0);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);
  useEffect(() => {
    const node = rail.current;
    if (!node) return;
    const wheel = (event: WheelEvent) => {
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      const amount = delta * (event.deltaMode === 1 ? 24 : event.deltaMode === 2 ? node.clientWidth : 1);
      const next = Math.max(0, Math.min(node.scrollWidth - node.clientWidth, node.scrollLeft + amount));
      pauseUntil.current = performance.now() + 2500;
      if (next !== node.scrollLeft) { event.preventDefault(); node.scrollLeft = next; }
    };
    node.addEventListener("wheel", wheel, { passive: false });
    let frame = 0, previous = 0, remainder = 0;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const tick = (now: number) => {
      const elapsed = previous ? Math.min(now - previous, 50) : 0;
      previous = now;
      if (!paused && !reduced.matches && !document.hidden && !held.current && !drag.current && now > pauseUntil.current) {
        const end = node.scrollWidth - node.clientWidth;
        remainder += elapsed * .025;
        const step = Math.floor(remainder);
        remainder -= step;
        if (end > 0 && step > 0) node.scrollLeft = node.scrollLeft >= end - 1 ? 0 : node.scrollLeft + step;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); node.removeEventListener("wheel", wheel); };
  }, [pictures.length, paused]);
  if (!pictures.length) return null;
  const slug = brand.toLowerCase();
  const heading = feedbackPost ? "Customer feedback" : brand === "Aleem" ? "Designs for learning in action." : brand === "Noga" ? "Selected creative for Noga Home." : "Designs with a purpose.";
  const intro = feedbackPost ? "Messages shared by Noga Home customers. Select a card to read it in full." : brand === "Aleem" ? "Arabic social designs for courses and business education. Select a design to see it in full." : brand === "Noga" ? "Product and campaign visuals for Noga Home. Select a design to see it in full." : "Content written and visuals designed by me. Select a design to view its original Facebook post.";
  const galleryLabel = feedbackPost ? "Noga Home customer feedback" : `${brand} design gallery`;
  return <section className="creative-gallery shell" id={feedbackPost ? "noga-feedback" : slug === "aleem" ? "aleem-gallery" : `${slug}-designs`}>
    <div className="creative-gallery-heading"><div><span className="creative-gallery-eyebrow">{feedbackPost ? "NOGA HOME" : `${brand.toUpperCase()} · SELECTED CREATIVE`}</span><h2>{t(heading)}</h2><p>{t(intro)}</p>
      {feedbackPost && <div className="feedback-actions"><a className="button primary" href={feedbackPost} target="_blank" rel="noreferrer">{t("View feedback post on Facebook ↗")}</a><button className="button" type="button" onClick={() => setPaused(value => !value)}>{t(paused ? "Resume scrolling" : "Pause scrolling")}</button></div>}
    </div><span className="creative-gallery-count">01 — {String(pictures.length).padStart(2, "0")}</span></div>
    <div className="creative-gallery-window" ref={rail} tabIndex={0} aria-label={galleryLabel} onMouseEnter={() => { held.current = true; }} onMouseLeave={() => { held.current = false; }} onFocusCapture={() => { held.current = true; }} onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) held.current = false; }} onPointerDown={event => { if (event.pointerType !== "mouse" || event.button !== 0) return; drag.current = { x: event.clientX, left: event.currentTarget.scrollLeft, moved: false }; suppressClick.current = false; }} onPointerMove={event => { const start = drag.current; if (!start) return; if (Math.abs(event.clientX - start.x) > 5) { start.moved = true; suppressClick.current = true; event.currentTarget.setPointerCapture(event.pointerId); event.currentTarget.scrollLeft = start.left - (event.clientX - start.x); } }} onPointerUp={() => { drag.current = null; pauseUntil.current = performance.now() + 2500; }} onPointerCancel={() => { drag.current = null; }} onClickCapture={event => { if (suppressClick.current) { event.preventDefault(); event.stopPropagation(); suppressClick.current = false; } }} onDragStart={event => event.preventDefault()}>
      <div className="creative-gallery-track">
        {pictures.map((picture, index) => {
          const reach = picture.reach || (brand === "RS" ? rsDesignReach[picture.url] : undefined);
          return <div className="creative-design-item" key={`${picture.image}-${index}`}><a className="creative-design" href={picture.url} target="_blank" rel="noreferrer" aria-label={feedbackPost ? picture.label : `View ${brand} design: ${picture.label}${reach ? ` (${reach})` : ""}`}><img src={picture.image} alt={picture.label} loading="lazy" draggable={false} />{reach && <span className={`creative-reach ${reach === "Organic" ? "organic" : ""}`}>{reach}</span>}<span aria-hidden="true">↗</span></a>{picture.designTool && <p className="creative-design-tool">Designed in {picture.designTool}</p>}</div>;
        })}
      </div>
    </div>
    <p className="creative-gallery-tip">{t("Auto-scroll · Hover to pause · Drag or use your mouse wheel to browse")}</p>
  </section>;
}

export default function RSPortfolio({ metrics, designs, campaigns, content }: { metrics: PortfolioContent["caseStudies"][number]["metrics"]; designs: PortfolioContent["rsDesigns"]; campaigns: PortfolioContent["rsCampaigns"]; content: PortfolioContent["rsContent"] }) {
  const t = useTranslation();
  const results = rsPerformance(metrics);
  return <>
    <section className="rs-section shell" id="rs-campaigns">
      <span className="section-label">PAID MEDIA / RS</span>
      <h2>{t(results.metrics.length || campaigns.length ? "Campaigns & results." : "Paid campaigns")}</h2>
      <article className="workshop-feature">
        <h3>{t("Financial accountant & tax workshops")}</h3>
        <p>{t("I managed paid campaigns for RS accounting and tax workshops.")}</p>
        {results.metrics.length > 0 && (
          <dl className="workshop-metrics" aria-label={t("Media buying results")}>
            {results.metrics.map(metric => (
              <div key={metric.label}>
                <dt>{t(metric.label)}</dt>
                <dd><Count value={metric.value} /></dd>
              </div>
            ))}
          </dl>
        )}
        {results.hasRoas && <p className="workshop-note">{t(blendedRoasNote)}</p>}
      </article>
      <div className="rs-portfolio-grid">{campaigns.map((work, i) => <article className="rs-portfolio-card" key={i}><div className="rs-portfolio-copy"><h3 dir="auto">{t(work.title)}</h3><small>{work.period}</small><p dir="auto">{t(work.description)}</p>{work.objective && <p dir="auto">Objective / {work.objective}</p>}{work.role && <small dir="auto">My role / {work.role}</small>}<dl className="rs-result-grid">{work.metrics.filter(m => m.value).map((m, n) => <div key={n}><dt dir="auto">{m.label}</dt><dd dir="auto">{m.value}</dd></div>)}</dl>{work.note && <p dir="auto">{t(work.note)}</p>}</div><Pictures images={work.images} title={work.title} /></article>)}</div></section>
    <DesignGallery brand="RS" designs={designs} />
    {!!content.length && <section className="rs-section shell" id="rs-content"><span className="section-label">CONTENT / RS</span><h2>{t("The words behind the work.")}</h2><div className="rs-portfolio-grid">{content.map((work, i) => <article className="rs-portfolio-card" key={i}><div className="rs-portfolio-copy"><small dir="auto">{work.format}</small><h3 dir="auto">{t(work.title)}</h3><p dir="auto">{t(work.description)}</p>{work.role && <small dir="auto">My role / {work.role}</small>}{work.text && <div className="rs-written-content" dir="auto">{work.text}</div>}{work.url && <a href={work.url} target="_blank" rel="noreferrer">{t("View related work ↗")}</a>}</div><Pictures images={work.images} title={work.title} /></article>)}</div></section>}
  </>;
}
