"use client";

import { useEffect, useState } from "react";
import { getMusicMutedSnapshot } from "@/components/layout/BackgroundMusic";

export type MascotEmotion =
  | "idle"
  | "correct"
  | "error"
  | "hint"
  | "overloaded"
  | "rejected"
  | "completed";

interface EmotionVisual {
  src: string;
  alt: string;
  anim: string;
  ringClass: string;
  defaultMessage: string;
}

const EMOTION_MAP: Record<MascotEmotion, EmotionVisual> = {
  idle: {
    src: "/mascot/idle.jpg",
    alt: "Fluffy pink mascot pointing upward smiling",
    anim: "mascot-float",
    ringClass: "border-slate-300/80 dark:border-slate-700",
    defaultMessage: "Let's build something clear and simple.",
  },
  correct: {
    src: "/mascot/happy.jpg",
    alt: "Fluffy pink mascot cheering with both arms raised",
    anim: "mascot-bounce",
    ringClass: "border-[#42ba99]",
    defaultMessage: "Nice work — that's the right move.",
  },
  error: {
    src: "/mascot/oops.jpg",
    alt: "Fluffy pink mascot looking surprised and worried",
    anim: "mascot-shake",
    ringClass: "border-[#d14d57]",
    defaultMessage: "Oops — check the note and try again.",
  },
  hint: {
    src: "/mascot/idle.jpg",
    alt: "Fluffy pink mascot pointing upward with a hint",
    anim: "mascot-float",
    ringClass: "border-[#d9a246]",
    defaultMessage: "Here's a helpful hint.",
  },
  overloaded: {
    src: "/mascot/oops.jpg",
    alt: "Fluffy pink mascot shocked by high traffic",
    anim: "mascot-shake",
    ringClass: "border-[#d14d57]",
    defaultMessage: "Traffic is too high. Add capacity!",
  },
  rejected: {
    src: "/mascot/oops.jpg",
    alt: "Fluffy pink mascot surprised that the request was blocked",
    anim: "mascot-shake",
    ringClass: "border-[#d14d57]",
    defaultMessage: "Blocked cleanly by your safeguard.",
  },
  completed: {
    src: "/mascot/happy.jpg",
    alt: "Fluffy pink mascot celebrating level completion",
    anim: "mascot-bounce",
    ringClass: "border-[#5271e8]",
    defaultMessage: "Level complete — well done!",
  },
};

let sharedTypeCtx: AudioContext | null = null;
let lastGiggleTime = 0;

function getSharedAudioCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!sharedTypeCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    sharedTypeCtx = new AudioCtx();
  }
  if (sharedTypeCtx.state === "suspended") {
    void sharedTypeCtx.resume().catch(() => {});
  }
  return sharedTypeCtx;
}

function playBabyGiggle() {
  if (typeof window === "undefined") return;
  if (getMusicMutedSnapshot()) return;

  const nowMs = Date.now();
  if (nowMs - lastGiggleTime < 650) return;
  lastGiggleTime = nowMs;

  try {
    const ctx = getSharedAudioCtx();
    if (!ctx || ctx.state !== "running") return;

    const base = ctx.currentTime;
    // Playful 5-syllable bubbly baby giggle ("hee-hee-hee-he-he!")
    const bursts = [
      { offset: 0.0, startHz: 620, peakHz: 940, dur: 0.095, vol: 0.24 },
      { offset: 0.11, startHz: 700, peakHz: 1080, dur: 0.09, vol: 0.26 },
      { offset: 0.215, startHz: 760, peakHz: 1180, dur: 0.085, vol: 0.25 },
      { offset: 0.315, startHz: 820, peakHz: 1240, dur: 0.075, vol: 0.2 },
      { offset: 0.405, startHz: 740, peakHz: 1040, dur: 0.085, vol: 0.16 },
    ];

    for (const b of bursts) {
      const t = base + b.offset;
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      // Warm vocal-like fundamental + soft harmonic overtone
      osc.type = "sine";
      osc.frequency.setValueAtTime(b.startHz, t);
      osc.frequency.exponentialRampToValueAtTime(b.peakHz, t + b.dur * 0.45);
      osc.frequency.exponentialRampToValueAtTime(b.startHz * 1.12, t + b.dur);

      overtone.type = "triangle";
      overtone.frequency.setValueAtTime(b.startHz * 2.02, t);
      overtone.frequency.exponentialRampToValueAtTime(b.peakHz * 1.98, t + b.dur * 0.45);
      overtone.frequency.exponentialRampToValueAtTime(b.startHz * 2.1, t + b.dur);

      filter.type = "bandpass";
      filter.frequency.setValueAtTime(b.peakHz * 1.25, t);
      filter.Q.setValueAtTime(1.8, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(b.vol, t + b.dur * 0.22);
      gain.gain.exponentialRampToValueAtTime(0.001, t + b.dur);

      const overtoneGain = ctx.createGain();
      overtoneGain.gain.setValueAtTime(0.22, t);

      osc.connect(filter);
      overtone.connect(overtoneGain);
      overtoneGain.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(t);
      overtone.start(t);
      osc.stop(t + b.dur + 0.01);
      overtone.stop(t + b.dur + 0.01);
    }
  } catch {
    // Ignore audio errors if blocked or unavailable.
  }
}

function playTypeTick(charIndex: number) {
  if (typeof window === "undefined") return;
  if (getMusicMutedSnapshot()) return;

  try {
    const ctx = getSharedAudioCtx();
    if (!ctx || ctx.state !== "running") return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    // Gentle alternating pitch for a soft, playful typewriter feel
    const pitch = 680 + (charIndex % 4) * 42;
    osc.type = "triangle";
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.72, now + 0.024);

    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.036);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.03);
  } catch {
    // Ignore audio errors if blocked or unavailable.
  }
}

function useTypewriter(text: string, speedMs = 20, playSound = false) {
  const [state, setState] = useState<{ target: string; count: number }>({
    target: text,
    count: 0,
  });

  useEffect(() => {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      const id = window.setTimeout(
        () => setState({ target: text, count: text.length }),
        0
      );
      return () => window.clearTimeout(id);
    }

    let i = 0;
    const resetId = window.setTimeout(() => setState({ target: text, count: 0 }), 0);
    const intervalId = window.setInterval(() => {
      i += 1;
      setState({ target: text, count: i });
      const ch = text[i - 1];
      if (playSound && ch && ch !== " " && i % 2 === 1) {
        playTypeTick(i);
      }
      if (i >= text.length) {
        window.clearInterval(intervalId);
      }
    }, speedMs);

    return () => {
      window.clearTimeout(resetId);
      window.clearInterval(intervalId);
    };
  }, [playSound, speedMs, text]);

  const count = state.target === text ? state.count : 0;
  return {
    displayed: text.slice(0, count),
    isTyping: count < text.length,
  };
}

interface MascotBuddyProps {
  emotion: MascotEmotion;
  message?: string;
  width?: number;
  height?: number;
  layout?: "stacked" | "inline";
  typewriter?: boolean;
  hoverGiggle?: boolean;
}

export function MascotBuddy({
  emotion,
  message,
  width = 180,
  layout = "stacked",
  typewriter = true,
  hoverGiggle = false,
}: MascotBuddyProps) {
  const [hop, setHop] = useState(0);
  const cfg = EMOTION_MAP[emotion];
  const text = message ?? cfg.defaultMessage;
  const typed = useTypewriter(text, 20, typewriter);
  const shownText = typewriter ? typed.displayed : text;
  const showCursor = typewriter && typed.isTyping;

  const avatar = (
    <button
      type="button"
      onClick={() => setHop((n) => n + 1)}
      onPointerEnter={(event) => {
        if (hoverGiggle && event.pointerType !== "touch") {
          playBabyGiggle();
        }
      }}
      title="Click your guide!"
      className={`group shrink-0 overflow-hidden rounded-3xl border-2 bg-[#0f141c] shadow-[0_14px_30px_-10px_rgba(15,23,42,0.45)] transition-transform hover:scale-[1.03] active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 ${cfg.ringClass} ${
        hop > 0 ? "mascot-bounce" : cfg.anim
      }`}
      key={`${emotion}-${hop}`}
      style={{ width, height: width }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={cfg.src}
        alt={cfg.alt}
        className="h-full w-full object-cover object-center scale-[1.06] select-none brightness-[1.1] saturate-[1.2] contrast-[1.05]"
        draggable={false}
      />
    </button>
  );

  if (layout === "inline") {
    return (
      <div
        className="flex items-center gap-2.5"
        aria-live="polite"
        data-mascot-emotion={emotion}
      >
        {avatar}
        <p className="relative text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          {/* Reserve exact final width & height so nothing shifts while typing */}
          <span className="invisible select-none" aria-hidden="true">
            {text}
          </span>
          <span className="absolute inset-0">
            {shownText}
            {showCursor ? (
              <span className="ml-0.5 inline-block h-3 w-0.5 animate-pulse bg-slate-500 align-middle" />
            ) : null}
          </span>
        </p>
      </div>
    );
  }

  return (
    <div
      className="flex flex-col items-end sm:items-center gap-2.5"
      aria-live="polite"
      data-mascot-emotion={emotion}
    >
      <div className="relative w-[290px] sm:w-[320px] rounded-2xl border border-slate-300/90 dark:border-slate-600 bg-white/95 dark:bg-slate-900/95 px-4 py-3 text-center text-sm sm:text-[15px] font-medium leading-snug text-slate-800 dark:text-slate-100 shadow-lg backdrop-blur">
        {/* Reserve exact final height so the bubble and mascot never jump */}
        <div className="relative">
          <span className="invisible block select-none" aria-hidden="true">
            {text}
          </span>
          <span className="absolute inset-0 block">
            {shownText}
            {showCursor ? (
              <span
                aria-hidden="true"
                className="ml-0.5 inline-block h-4 w-0.5 animate-pulse bg-[#5271e8] align-middle"
              />
            ) : null}
          </span>
        </div>
        <span
          aria-hidden="true"
          className="absolute -bottom-2 right-12 sm:right-1/2 sm:translate-x-1/2 h-3.5 w-3.5 rotate-45 border-r border-b border-slate-300/90 dark:border-slate-600 bg-white/95 dark:bg-slate-900/95"
        />
      </div>
      {avatar}
    </div>
  );
}
