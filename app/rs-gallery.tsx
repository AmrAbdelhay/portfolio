"use client";
import { useTranslation } from "./language";
import { useEffect, useRef, useState } from "react";
import { rsWorks } from "./cms/rs-data";
type VideoWork = Pick<(typeof rsWorks)[number], "id" | "title" | "description" | "video"> &
 Partial<Omit<(typeof rsWorks)[number], "id" | "title" | "description" | "video" | "badge">> &
 { badge?: (typeof rsWorks)[number]["badge"] | "AD" };

export default function RSGallery({ works = rsWorks, brand = "RS" }: { works?: VideoWork[]; brand?: "RS" | "Noga Home" }) {
  const t = useTranslation();
 const rail = useRef<HTMLDivElement>(null);
 const [paused,setPaused] = useState(false);
 const [playing,setPlaying] = useState(false);
 const [hovered,setHovered] = useState(false);
 const [focused,setFocused] = useState(false);
 const [reduced,setReduced] = useState(true);
 useEffect(() => { const q=window.matchMedia("(prefers-reduced-motion: reduce)"); const update=()=>setReduced(q.matches); update(); q.addEventListener("change",update); return ()=>q.removeEventListener("change",update); },[]);
 useEffect(() => {
  if(paused || playing || hovered || focused || reduced) return;
  const timer=window.setInterval(()=>{ const n=rail.current; if(!n || document.hidden || n.scrollWidth<=n.clientWidth+2)return; n.scrollTo({left:n.scrollLeft>=n.scrollWidth-n.clientWidth-8?0:n.scrollLeft+n.clientWidth*.85,behavior:"smooth"}); },5500);
  return ()=>window.clearInterval(timer);
 },[paused,playing,hovered,focused,reduced]);
 function move(direction:number){setPaused(true);rail.current?.scrollBy({left:direction*rail.current.clientWidth*.85,behavior:reduced?"auto":"smooth"});}
 return <section className="rs-gallery shell" id={brand === "RS" ? "rs-creative" : "noga-creative"} aria-label={`${brand} video and creative gallery`}>
  <div className="section-label"><span>02</span> {t("Selected creative /")} {brand}</div>
  <div className="rs-gallery-heading"><div><h2>{t("Stories in motion.")}</h2><p>{t(brand === "RS" ? "Workshop moments. Real experiences. Visible engagement." : "Video ads and short-form creative for Noga Home.")}</p></div><div className="rs-gallery-controls"><button onClick={()=>move(-1)} aria-label="Previous work">←</button><button onClick={()=>setPaused(!paused)} aria-pressed={paused}>{t(paused?"Resume slides":"Pause slides")}</button><button onClick={()=>move(1)} aria-label="Next work">→</button></div></div>
  <div className="rs-rail" ref={rail} onMouseEnter={()=>setHovered(true)} onMouseLeave={()=>setHovered(false)} onFocusCapture={()=>setFocused(true)} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget))setFocused(false);}} onTouchStart={()=>setPaused(true)}>
    {works.map(work=>{
     const counts=[["Views",work.views],["Likes",work.likes],["Comments",work.comments],["Shares",work.shares]].filter(([,value])=>value);
     return <article className="rs-work" key={work.id} id={brand === "Noga Home" ? work.id : undefined}>
      <div className="rs-video-wrap"><video controls playsInline preload="none" poster={work.poster || undefined} aria-label={work.title} onPlay={e=>{rail.current?.querySelectorAll("video").forEach(v=>{if(v!==e.currentTarget)v.pause();});setPlaying(true);}} onPause={()=>setPlaying(Array.from(rail.current?.querySelectorAll("video")??[]).some(v=>!v.paused))} onEnded={()=>setPlaying(false)}><source src={work.video}/>Your browser does not support video.</video>{work.badge && <span className={`rs-performance ${work.badge==="Organic"?"organic":""}`}>{work.badge}</span>}</div>
      <div className="rs-work-copy"><div className="rs-work-intro"><h3 dir="auto">{t(work.title)}</h3><p dir="auto">{t(work.description)}</p>{work.role&&<div className="rs-role"><span>{t("My contribution")}</span><p dir="auto">{t(work.role)}</p></div>}</div>{!!counts.length && <dl className="rs-counts">{counts.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}{work.note&&<p className="rs-count-note">{t(work.note)}</p>}{work.url && <a href={work.url} target="_blank" rel="noreferrer">{t("View original post ↗")}</a>}</div>
     </article>;
    })}
  </div><p className="rs-gallery-hint">{t("Swipe or use the arrows to explore · Select a video to play")}</p>
 </section>;
}
