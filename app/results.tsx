"use client";

import Link from "next/link";
import { useState } from "react";
import { useTranslation } from "./language";
import { Count } from "./interaction";
import { blendedRoasNote, nogaPerformance, rsPerformance } from "./performance";
import type { PortfolioContent } from "./cms/content";

export default function Results({ studies }: { studies: PortfolioContent["caseStudies"] }) {
  const t = useTranslation();
  const brands = studies.filter(study => study.slug === "noga" || study.slug === "rs");
  const [selected, select] = useState(brands[0]?.slug);
  const study = brands.find(item => item.slug === selected) ?? brands[0];
  if (!study) return null;
  const noga = study.slug === "noga";
  const { metrics, salesValue, spendValue, hasRoas } = noga
    ? nogaPerformance(study.metrics)
    : rsPerformance(study.metrics);
  return <div className="result-dashboard" style={{ "--result-accent": study.accent } as React.CSSProperties}>
    <div className="result-toolbar">
      <div className="result-switch" data-active={brands.indexOf(study)} data-count={brands.length} role="group" aria-label={t("Selected case studies")}>{brands.map(brand => <button key={brand.slug} type="button" aria-pressed={study.slug === brand.slug} onClick={() => select(brand.slug)}>{brand.name}</button>)}</div>
      <Link prefetch className="result-link" href={`/work/${study.slug}`}>{t("View case study ↗")}</Link>
    </div>
    <div className="result-panel" key={study.slug}>
      <h3>{t(noga ? "From Alexandria to nationwide distribution" : "Media buying & campaign performance")}</h3>
      <p className="result-role">{t(noga ? "Founder · Brand building, creative, advertising, sales and distribution." : "Media buying for financial accountant and tax workshops, social content and video production.")}</p>
      <div className="result-metrics">{metrics.map(metric => <article key={metric.label}><Count value={metric.value} /><span>{t(metric.label)}</span></article>)}</div>
      {hasRoas && <div className="sales-comparison" aria-hidden="true">{[{label:"Revenue",value:salesValue},{label:"Ad Spend",value:spendValue}].map(metric => <div key={metric.label}><span>{t(metric.label)}</span><i style={{"--bar-width": `${metric.value / Math.max(salesValue, spendValue) * 100}%`} as React.CSSProperties} /></div>)}</div>}
      {hasRoas && <p>{t(blendedRoasNote)}</p>}
    </div>
  </div>;
}
