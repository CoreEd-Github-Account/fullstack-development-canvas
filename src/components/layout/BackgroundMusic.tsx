"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

export const BG_MUSIC_START_EVENT = "systemcraft-start-bg-music";
export const BG_MUSIC_TOGGLE_EVENT = "systemcraft-toggle-bg-music";
export const MUSIC_MUTED_KEY = "systemcraft-music-muted";
export const MUSIC_MUTED_CHANGE_EVENT = "systemcraft-music-muted-change";

export function subscribeMusicMuted(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const onStorage = (event: StorageEvent) => {
    if (!event.key || event.key === MUSIC_MUTED_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(MUSIC_MUTED_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(MUSIC_MUTED_CHANGE_EVENT, callback);
  };
}

export function getMusicMutedSnapshot(): boolean {
  try {
    return window.localStorage.getItem(MUSIC_MUTED_KEY) === "1";
  } catch {
    return false;
  }
}

export function BackgroundMusic() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [, setStarted] = useState(false);
  const muted = useSyncExternalStore(
    subscribeMusicMuted,
    getMusicMutedSnapshot,
    () => false
  );

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.24;
    audio.muted = muted;
  }, [muted]);

  useEffect(() => {
    const handleStart = () => {
      const audio = audioRef.current;
      if (!audio) return;
      audio.volume = 0.24;
      setStarted(true);
      const isMuted = getMusicMutedSnapshot();
      audio.muted = isMuted;
      if (!isMuted && audio.paused) {
        void audio.play().catch(() => {});
      }
    };

    const handleToggle = () => {
      const audio = audioRef.current;
      if (!audio) return;
      const next = !getMusicMutedSnapshot();
      try {
        window.localStorage.setItem(MUSIC_MUTED_KEY, next ? "1" : "0");
      } catch {
        // Ignore storage errors.
      }
      window.dispatchEvent(new Event(MUSIC_MUTED_CHANGE_EVENT));
      audio.muted = next;
      audio.volume = 0.24;
      if (!next) {
        setStarted(true);
        void audio.play().catch(() => {});
      }
    };

    window.addEventListener(BG_MUSIC_START_EVENT, handleStart);
    window.addEventListener(BG_MUSIC_TOGGLE_EVENT, handleToggle);
    return () => {
      window.removeEventListener(BG_MUSIC_START_EVENT, handleStart);
      window.removeEventListener(BG_MUSIC_TOGGLE_EVENT, handleToggle);
    };
  }, []);

  return (
    <audio
      ref={audioRef}
      src="/bg-music.mp3"
      preload="none"
      loop
      aria-hidden="true"
    />
  );
}
