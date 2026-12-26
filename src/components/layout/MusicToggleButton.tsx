"use client";

import { useSyncExternalStore } from "react";
import {
  BG_MUSIC_TOGGLE_EVENT,
  getMusicMutedSnapshot,
  subscribeMusicMuted,
} from "./BackgroundMusic";

export function MusicToggleButton() {
  const muted = useSyncExternalStore(
    subscribeMusicMuted,
    getMusicMutedSnapshot,
    () => false
  );

  const handleClick = () => {
    window.dispatchEvent(new Event(BG_MUSIC_TOGGLE_EVENT));
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={muted ? "Unmute background music" : "Mute background music"}
      aria-pressed={muted}
      title={muted ? "Unmute music" : "Mute music"}
      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 transition-colors cursor-pointer"
    >
      {muted ? (
        <svg viewBox="0 0 24 24" className="h-4 w-4 text-slate-400" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
          <path d="M11 5L6 9H2v6h4l5 4V5z" strokeLinejoin="round" />
          <path d="M22 9l-6 6M16 9l6 6" strokeLinecap="round" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="h-4 w-4 text-emerald-500" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
          <path d="M11 5L6 9H2v6h4l5 4V5z" strokeLinejoin="round" />
          <path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a9.5 9.5 0 0 1 0 14" strokeLinecap="round" />
        </svg>
      )}
      <span className="hidden sm:inline">{muted ? "Muted" : "Music"}</span>
    </button>
  );
}
