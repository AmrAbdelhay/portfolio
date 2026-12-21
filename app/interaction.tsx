"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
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
        const progress = Math.min(1, (now - start) / 1100);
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

const AudioControls = createContext({
  sound: true,
  music: false,
  musicReady: true,
  toggleSound: () => {},
  toggleMusic: () => {},
});

export function PortfolioInteractions({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [sound, setSound] = useState(true);
  const [music, setMusic] = useState(false);
  const [musicReady, setMusicReady] = useState(true);
  const context = useRef<AudioContext | null>(null);
  const track = useRef<HTMLAudioElement | null>(null);
  const musicRequested = useRef(false);
  const playbackAttempt = useRef(0);
  const soundRequested = useRef(true);
  const musicAutoStart = useRef(true);

  useEffect(() => {
    soundRequested.current = localStorage.getItem("portfolio-sound") !== "off";
    musicAutoStart.current = localStorage.getItem("portfolio-music") !== "off";
    setSound(soundRequested.current);
    setMusicReady(musicAutoStart.current);
    return () => {
      track.current?.pause();
      void context.current?.close().catch(() => {});
      context.current = null;
    };
  }, []);

  function playClick() {
    try {
      const audio = context.current ?? (context.current = new AudioContext());
      if (audio.state === "suspended") void audio.resume().catch(() => {});
      const now = audio.currentTime;
      const gain = audio.createGain();
      gain.gain.setValueAtTime(.001, now);
      gain.gain.exponentialRampToValueAtTime(.15, now + .006);
      gain.gain.exponentialRampToValueAtTime(.001, now + .19);
      gain.connect(audio.destination);
      [680, 1020].forEach((frequency, i) => {
        const tone = audio.createOscillator();
        tone.type = "sine";
        tone.frequency.setValueAtTime(frequency, now);
        tone.frequency.exponentialRampToValueAtTime(frequency * .8, now + .1);
        const level = audio.createGain();
        level.gain.value = i ? .24 : 1;
        tone.connect(level).connect(gain);
        tone.start(now);
        tone.stop(now + .2);
        tone.onended = () => { tone.disconnect(); level.disconnect(); if (i) gain.disconnect(); };
      });
    } catch { /* Browsers may restrict audio playback. */ }
  }

  function toggleSound() {
    const next = !soundRequested.current;
    soundRequested.current = next;
    setSound(next);
    localStorage.setItem("portfolio-sound", next ? "on" : "off");
    if (next) playClick();
  }

  function startMusic(player: HTMLAudioElement) {
    const attempt = ++playbackAttempt.current;
    void player.play().catch(() => {
      if (attempt !== playbackAttempt.current || !musicRequested.current) return;
      musicRequested.current = false;
      setMusic(false);
    });
  }

  function enableMusic() {
    const player = track.current;
    if (!player) return;
    if (!player.getAttribute("src")) player.src = "/portfolio-ambient.wav?v=2";
    player.loop = true;
    player.volume = .65;
    musicAutoStart.current = false;
    musicRequested.current = true;
    setMusicReady(false);
    setMusic(true);
    localStorage.setItem("portfolio-music", "on");
    if (document.hidden || Array.from(document.querySelectorAll<HTMLVideoElement>("main video")).some(video => !video.paused && !video.ended)) return;
    startMusic(player);
  }

  function toggleMusic() {
    if (soundRequested.current) playClick();
    if (musicRequested.current) {
      musicRequested.current = false;
      musicAutoStart.current = false;
      playbackAttempt.current++;
      setMusic(false);
      setMusicReady(false);
      localStorage.setItem("portfolio-music", "off");
      track.current?.pause();
    } else {
      enableMusic();
    }
  }

  useEffect(() => {
    if (pathname.startsWith("/admin")) {
      musicRequested.current = false;
      playbackAttempt.current++;
      setMusic(false);
      track.current?.pause();
      return;
    }
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const revealTargets = document.querySelectorAll<HTMLElement>("main .section-head, main .result-dashboard, main .case-visual, main .case-copy, main .project-card, main .timeline article, main .about-copy, main .stack-panel, main .detail-hero-row, main .detail-metrics > div, main .reel-results > a, main .reel-results > article, main .workshop-feature, main .rs-portfolio-card, main .creative-gallery-heading, main .creative-design-item, main .rs-gallery-heading, main .rs-work, main .detail-chapter-list article, main .noga-screens figure, main .detail-website, main .footer h2");
    const revealAnimations = new Set<Animation>();
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        if (motion.matches || typeof entry.target.animate !== "function") continue;
        const delay = entry.target.matches(".case-copy, .stack-panel") ? 105 : 0;
        const animation = entry.target.animate([
          { opacity: .06, translate: "0 64px", scale: ".96" },
          { opacity: 1, translate: "0 0", scale: "1" },
        ], { duration: 950, delay, easing: "cubic-bezier(.16,1,.3,1)", fill: "backwards" });
        revealAnimations.add(animation);
        animation.onfinish = animation.oncancel = () => revealAnimations.delete(animation);
      }
    }, { threshold: .04, rootMargin: "0px 0px -7% 0px" });
    revealTargets.forEach(target => observer.observe(target));
    let scrollFrame = 0;
    const updateScrollProgress = () => {
      if (scrollFrame) return;
      scrollFrame = requestAnimationFrame(() => {
        const distance = document.documentElement.scrollHeight - innerHeight;
        const progress = distance > 0 ? Math.min(1, Math.max(0, scrollY / distance)) : 0;
        document.documentElement.style.setProperty("--page-progress", String(progress));
        scrollFrame = 0;
      });
    };
    window.addEventListener("scroll", updateScrollProgress, { passive: true });
    window.addEventListener("resize", updateScrollProgress);
    updateScrollProgress();
    const click = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const control = event.target.closest<HTMLElement>("main a, main button, main summary, .audio-controls button");
      if (!control || control.closest("[disabled]")) return;
      if (!control.closest(".audio-controls")) {
        if (soundRequested.current) playClick();
        if (musicAutoStart.current && !musicRequested.current) enableMusic();
      }
      if (!motion.matches && typeof control.animate === "function") {
        control.animate(
          [{ scale: "1" }, { scale: ".90", offset: .22 }, { scale: "1.065", offset: .65 }, { scale: "1" }],
          { duration: 540, easing: "cubic-bezier(.2,.7,.25,1)" },
        );
        if (control.matches(".button, .case-work-link, .result-switch button, .audio-controls button, .brand-shortcuts a, .rs-gallery-controls button, .language-switch, .nav-cta, .result-link")) {
          const bounds = control.getBoundingClientRect();
          const ring = document.createElement("span");
          ring.className = "button-ripple";
          ring.style.left = `${event.detail ? event.clientX - bounds.left : bounds.width / 2}px`;
          ring.style.top = `${event.detail ? event.clientY - bounds.top : bounds.height / 2}px`;
          ring.style.width = ring.style.height = `${Math.max(bounds.width, bounds.height) * 2}px`;
          control.appendChild(ring);
          const pulse = ring.animate([{ transform: "translate(-50%, -50%) scale(0)", opacity: .65 }, { transform: "translate(-50%, -50%) scale(1)", opacity: 0 }], { duration: 650, easing: "cubic-bezier(.16,1,.3,1)" });
          pulse.onfinish = pulse.oncancel = () => ring.remove();
        }
      }
    };
    const updateMusic = () => {
      const player = track.current;
      if (!player || !musicRequested.current) return;
      const videoPlaying = Array.from(document.querySelectorAll<HTMLVideoElement>("main video")).some(video => !video.paused && !video.ended);
      if (document.hidden || videoPlaying) {
        playbackAttempt.current++;
        player.pause();
      } else if (player.paused) startMusic(player);
    };
    const videoChange = (event: Event) => {
      if (event.target instanceof HTMLVideoElement) updateMusic();
    };
    document.addEventListener("click", click, true);
    document.addEventListener("visibilitychange", updateMusic);
    document.addEventListener("play", videoChange, true);
    document.addEventListener("pause", videoChange, true);
    document.addEventListener("ended", videoChange, true);
    updateMusic();
    return () => {
      observer.disconnect();
      revealAnimations.forEach(animation => animation.cancel());
      window.removeEventListener("scroll", updateScrollProgress);
      window.removeEventListener("resize", updateScrollProgress);
      cancelAnimationFrame(scrollFrame);
      document.documentElement.style.removeProperty("--page-progress");
      document.removeEventListener("click", click, true);
      document.removeEventListener("visibilitychange", updateMusic);
      document.removeEventListener("play", videoChange, true);
      document.removeEventListener("pause", videoChange, true);
      document.removeEventListener("ended", videoChange, true);
    };
  }, [pathname]);

  return <AudioControls.Provider value={{ sound, music, musicReady, toggleSound, toggleMusic }}>{children}{!pathname.startsWith("/admin") && <InteractionSound />}<audio ref={track} preload="none" aria-hidden="true" hidden /></AudioControls.Provider>;
}

export function InteractionSound() {
  const t = useTranslation();
  const { sound, music, musicReady, toggleSound, toggleMusic } = useContext(AudioControls);
  return <div className="audio-controls" role="group" aria-label={t("Audio controls")}>
    <button className="sound-toggle" type="button" aria-pressed={sound} onClick={toggleSound}>
      <span className="audio-icon" aria-hidden="true">{sound ? "◖))" : "◖×"}</span><span>{t(sound ? "Sound on" : "Sound off")}</span>
    </button>
    <button className="music-toggle" type="button" aria-pressed={music} onClick={toggleMusic}>
      <span className="music-waves" aria-hidden="true"><i /><i /><i /></span><span>{t(music ? "Music on" : musicReady ? "Play music" : "Music off")}</span>
    </button>
  </div>;
}
