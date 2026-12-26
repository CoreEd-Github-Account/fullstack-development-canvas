"use client";

import { useEffect, useState } from "react";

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

function useTypewriter(text: string, speedMs = 20) {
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
      if (i >= text.length) {
        window.clearInterval(intervalId);
      }
    }, speedMs);

    return () => {
      window.clearTimeout(resetId);
      window.clearInterval(intervalId);
    };
  }, [speedMs, text]);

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
}

export function MascotBuddy({
  emotion,
  message,
  width = 180,
  layout = "stacked",
  typewriter = true,
}: MascotBuddyProps) {
  const [hop, setHop] = useState(0);
  const cfg = EMOTION_MAP[emotion];
  const text = message ?? cfg.defaultMessage;
  const typed = useTypewriter(text, 20);
  const shownText = typewriter ? typed.displayed : text;
  const showCursor = typewriter && typed.isTyping;

  const avatar = (
    <button
      type="button"
      onClick={() => setHop((n) => n + 1)}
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
        className="h-full w-full object-contain object-center select-none brightness-[1.12] saturate-[1.25] contrast-[1.06]"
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
