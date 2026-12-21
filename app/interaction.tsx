"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslation } from "./language";

export function Count({ value }: { value: string }) {
  const ref = useRef<HTMLElement>(null);
  const [display, setDisplay] = useState(value);
  useEffect(() => {
    const match = value.match(/^(~?EGP |~?)([\d,.]+)(K|M|%|×)?$/);
    if (!match || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !ref.current) return;
    const target = Number(match[2].replaceAll(",", ""));
    const decimals = match[2].includes(".") ? match[2].split(".")[1].length : 0;
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const animate = (now: number) => {
        const progress = Math.min(1, (now - start) / 850);
        const number = target * (1 - Math.pow(1 - progress, 3));
        setDisplay(progress === 1 ? value : match[1] + number.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + (match[3] || ""));
        if (progress < 1) frame = requestAnimationFrame(animate);
      };
      frame = requestAnimationFrame(animate);
    });
    observer.observe(ref.current);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, [value]);
  return <strong ref={ref} dir="ltr" aria-label={value}>{display}</strong>;
}

export function InteractionSound() {
  const t = useTranslation();
  const [enabled, setEnabled] = useState(false);
  const context = useRef<AudioContext | null>(null);
  useEffect(() => {
    setEnabled(localStorage.getItem("portfolio-sound") === "on");
  }, []);
  function play() {
    try {
      const audio = context.current ?? (context.current = new AudioContext());
      void audio.resume();
      const tone = audio.createOscillator();
      const gain = audio.createGain();
      const now = audio.currentTime;
      tone.type = "sine";
      tone.frequency.setValueAtTime(680, now);
      tone.frequency.exponentialRampToValueAtTime(420, now + .075);
      gain.gain.setValueAtTime(.045, now);
      gain.gain.exponentialRampToValueAtTime(.001, now + .085);
      tone.connect(gain).connect(audio.destination);
      tone.start(now);
      tone.stop(now + .09);
    } catch { /* Audio may be unavailable on some devices. */ }
  }
  useEffect(() => {
    if (!enabled) return;
    const click = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest("main a, main button, main summary") && !event.target.closest(".sound-toggle")) play();
    };
    document.addEventListener("click", click);
    return () => document.removeEventListener("click", click);
  }, [enabled]);
  return <button className="sound-toggle" type="button" aria-pressed={enabled} onClick={() => {
    const next = !enabled;
    setEnabled(next);
    localStorage.setItem("portfolio-sound", next ? "on" : "off");
    if (next) play();
  }}>{enabled ? t("Sound on") : t("Sound off")}</button>;
}
