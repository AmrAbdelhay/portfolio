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
  sound: false,
  music: false,
  toggleSound: () => {},
  toggleMusic: () => {},
});

export function PortfolioInteractions({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [sound, setSound] = useState(false);
  const [music, setMusic] = useState(false);
  const context = useRef<AudioContext | null>(null);
  const track = useRef<HTMLAudioElement | null>(null);
  const musicRequested = useRef(false);
  const playbackAttempt = useRef(0);
  const soundRequested = useRef(false);

  useEffect(() => {
    soundRequested.current = localStorage.getItem("portfolio-sound") === "on";
    setSound(soundRequested.current);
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
      gain.gain.exponentialRampToValueAtTime(.035, now + .008);
      gain.gain.exponentialRampToValueAtTime(.001, now + .13);
      gain.connect(audio.destination);
      [740, 1110].forEach((frequency, i) => {
        const tone = audio.createOscillator();
        tone.type = "sine";
        tone.frequency.setValueAtTime(frequency, now);
        tone.frequency.exponentialRampToValueAtTime(frequency * .8, now + .1);
        const level = audio.createGain();
        level.gain.value = i ? .24 : 1;
        tone.connect(level).connect(gain);
        tone.start(now);
        tone.stop(now + .14);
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

  function toggleMusic() {
    if (soundRequested.current) playClick();
    if (musicRequested.current) {
      musicRequested.current = false;
      playbackAttempt.current++;
      setMusic(false);
      track.current?.pause();
      return;
    }
    const player = track.current;
    if (!player) return;
    if (!player.getAttribute("src")) player.src = "/portfolio-ambient.wav";
    player.loop = true;
    player.volume = .55;
    musicRequested.current = true;
    setMusic(true);
    if (document.hidden || Array.from(document.querySelectorAll<HTMLVideoElement>("main video")).some(video => !video.paused && !video.ended)) return;
    startMusic(player);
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
    const click = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const control = event.target.closest<HTMLElement>("main a, main button, main summary");
      if (!control || control.closest("[disabled]")) return;
      if (!control.closest(".audio-controls") && soundRequested.current) playClick();
      if (!motion.matches && typeof control.animate === "function" && control.matches(".button, .case-work-link, .result-switch button, .sound-toggle, .music-toggle, .brand-shortcuts a, .rs-gallery-controls button, .language-switch, .nav-cta")) {
        control.animate(
          [{ scale: "1" }, { scale: ".94", offset: .25 }, { scale: "1.035", offset: .68 }, { scale: "1" }],
          { duration: 420, easing: "cubic-bezier(.2,.7,.25,1)" },
        );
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
      document.removeEventListener("click", click, true);
      document.removeEventListener("visibilitychange", updateMusic);
      document.removeEventListener("play", videoChange, true);
      document.removeEventListener("pause", videoChange, true);
      document.removeEventListener("ended", videoChange, true);
    };
  }, [pathname]);

  return <AudioControls.Provider value={{ sound, music, toggleSound, toggleMusic }}>{children}<audio ref={track} preload="none" aria-hidden="true" hidden /></AudioControls.Provider>;
}

export function InteractionSound() {
  const t = useTranslation();
  const { sound, music, toggleSound, toggleMusic } = useContext(AudioControls);
  return <div className="audio-controls" role="group" aria-label={t("Audio controls")}>
    <button className="sound-toggle" type="button" aria-pressed={sound} onClick={toggleSound}>
      <span className="audio-icon" aria-hidden="true">{sound ? "◖))" : "◖×"}</span><span>{t(sound ? "Sound on" : "Sound off")}</span>
    </button>
    <button className="music-toggle" type="button" aria-pressed={music} onClick={toggleMusic}>
      <span className="music-waves" aria-hidden="true"><i /><i /><i /></span><span>{t(music ? "Music on" : "Music off")}</span>
    </button>
  </div>;
}
