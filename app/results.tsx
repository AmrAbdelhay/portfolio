"use client";

import Link from "next/link";
import { useState } from "react";
import { useTranslation } from "./language";
import { Count } from "./interaction";
import type { PortfolioContent } from "./cms/content";

export default function Results({ studies, rsWorks }: { studies: PortfolioContent["caseStudies"]; rsWorks: PortfolioContent["rsWorks"] }) {
  const t = useTranslation();
  const brands = studies.filter(study => study.slug === "noga" || study.slug === "rs");
  const [selected, select] = useState(brands[0]?.slug);
  const study = brands.find(item => item.slug === selected) ?? brands[0];
  if (!study) return null;
  const noga = study.slug === "noga";
  const revenue = study.metrics.find(metric => metric.label === "Sales revenue");
  const rsSales = study.metrics.find(metric => metric.label === "Reported sales achieved");
  const reelMetrics = rsWorks.filter(work => work.views && work.role && (work.badge === "Organic" || work.badge === "Organic + Paid")).slice(0, 2).map(work => ({ value: work.views, label: `Reel views · ${work.badge}` }));
  const reelAmounts = reelMetrics.map(metric => {
    const match = metric.value.match(/^~?([\d,.]+)([KM])?$/);
    if (!match) return 0;
    return Number(match[1].replaceAll(",", "")) * (match[2] === "M" ? 1000000 : match[2] === "K" ? 1000 : 1);
  });
  const largestReel = Math.max(...reelAmounts);
  const metrics = noga
    ? [...(revenue ? [{ value: revenue.value, label: "Estimated total brand sales" }] : []), { value: "~EGP 50K", label: "Estimated ad spend" }, ...(revenue?.value === "EGP 600K" ? [{ value: "~12×", label: "Total sales / ad spend" }] : [])]
    : [...(rsSales ? [rsSales] : []), ...reelMetrics];
  return <div className="result-dashboard" style={{ "--result-accent": study.accent } as React.CSSProperties}>
    <div className="result-toolbar">
      <div className="result-switch" data-active={brands.indexOf(study)} data-count={brands.length} role="group" aria-label={t("Selected case studies")}>{brands.map(brand => <button key={brand.slug} type="button" aria-pressed={study.slug === brand.slug} onClick={() => select(brand.slug)}>{brand.name}</button>)}</div>
      <Link className="result-link" href={`/work/${study.slug}`}>{t("View case study ↗")}</Link>
    </div>
    <div className="result-panel" key={study.slug}>
      <h3>{t(noga ? "From Alexandria to nationwide distribution" : "Paid media, content & creative performance")}</h3>
      <p className="result-role">{t(noga ? "Founder · Brand building, creative, advertising, sales and distribution." : "Media buying for financial accountant and tax workshops, social content and video production.")}</p>
      <div className={noga || rsSales ? "result-metrics" : "result-metrics rs-marketing-metrics"}>{metrics.map(metric => <article key={metric.label}><Count value={metric.value} /><span>{t(metric.label)}</span></article>)}</div>
      {noga && revenue?.value === "EGP 600K" && <div className="sales-comparison"><div><span>{t("Total sales")}</span><i style={{"--bar-width":"100%"} as React.CSSProperties} /></div><div><span>{t("Ad spend")}</span><i style={{"--bar-width":"8.3333%"} as React.CSSProperties} /></div></div>}
      {!noga && reelAmounts.length === 2 && reelAmounts.every(amount => amount > 0) && <div className="sales-comparison reel-comparison" aria-hidden="true">{reelMetrics.map((metric, index) => <div key={metric.label}><span>{t(metric.label)}</span><i style={{"--bar-width": `${reelAmounts[index] / largestReel * 100}%`} as React.CSSProperties} /></div>)}</div>}
      <p>{t(noga ? "Estimated total sales and advertising spend, across the business." : "Reported sales achieved and selected reel views. Organic and paid reach shown as reported.")}</p>
    </div>
  </div>;
}
