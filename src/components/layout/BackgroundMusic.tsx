"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

export const BG_MUSIC_START_EVENT = "systemcraft-start-bg-music";
export const BG_MUSIC_TOGGLE_EVENT = "systemcraft-toggle-bg-music";
export const BG_MUSIC_VOLUME_EVENT = "systemcraft-bg-music-volume";
export const MUSIC_MUTED_KEY = "systemcraft-music-muted";
export const MUSIC_VOLUME_KEY = "systemcraft-music-volume-v2";
export const MUSIC_MUTED_CHANGE_EVENT = "systemcraft-music-muted-change";
export const MUSIC_VOLUME_CHANGE_EVENT = "systemcraft-music-volume-change";
export const DEFAULT_MUSIC_VOLUME = 0.2;
/** Scales the 0–100% slider to a subtle background level (0–0.2 actual gain). */
const MUSIC_OUTPUT_GAIN = 0.2;

function toAudioVolume(sliderVolume: number): number {
  return Math.max(0, Math.min(1, sliderVolume)) * MUSIC_OUTPUT_GAIN;
}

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

export function subscribeMusicVolume(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const onStorage = (event: StorageEvent) => {
    if (!event.key || event.key === MUSIC_VOLUME_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(MUSIC_VOLUME_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(MUSIC_VOLUME_CHANGE_EVENT, callback);
  };
}

export function getMusicVolumeSnapshot(): number {
  try {
    const raw = window.localStorage.getItem(MUSIC_VOLUME_KEY);
    if (raw === null) return DEFAULT_MUSIC_VOLUME;
    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) return DEFAULT_MUSIC_VOLUME;
    return Math.max(0, Math.min(1, parsed));
  } catch {
    return DEFAULT_MUSIC_VOLUME;
  }
}

export function setStoredMusicVolume(volume: number): void {
  const clamped = Math.max(0, Math.min(1, volume));
  try {
    window.localStorage.setItem(MUSIC_VOLUME_KEY, String(clamped));
  } catch {
    // Ignore storage errors.
  }
  window.dispatchEvent(new Event(MUSIC_VOLUME_CHANGE_EVENT));
  window.dispatchEvent(
    new CustomEvent(BG_MUSIC_VOLUME_EVENT, { detail: { volume: clamped } })
  );
}

export function BackgroundMusic() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [, setStarted] = useState(false);
  const muted = useSyncExternalStore(
    subscribeMusicMuted,
    getMusicMutedSnapshot,
    () => false
  );
  const volume = useSyncExternalStore(
    subscribeMusicVolume,
    getMusicVolumeSnapshot,
    () => DEFAULT_MUSIC_VOLUME
  );

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = toAudioVolume(volume);
    audio.muted = muted;
  }, [muted, volume]);

  useEffect(() => {
    const handleStart = () => {
      const audio = audioRef.current;
      if (!audio) return;
      audio.volume = toAudioVolume(getMusicVolumeSnapshot());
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
      audio.volume = toAudioVolume(getMusicVolumeSnapshot());
      if (!next) {
        setStarted(true);
        void audio.play().catch(() => {});
      }
    };

    const handleVolume = (event: Event) => {
      const audio = audioRef.current;
      if (!audio) return;
      const custom = event as CustomEvent<{ volume: number }>;
      if (typeof custom.detail?.volume === "number") {
        audio.volume = toAudioVolume(custom.detail.volume);
        if (custom.detail.volume > 0 && getMusicMutedSnapshot()) {
          try {
            window.localStorage.setItem(MUSIC_MUTED_KEY, "0");
          } catch {
            // Ignore storage errors.
          }
          window.dispatchEvent(new Event(MUSIC_MUTED_CHANGE_EVENT));
          audio.muted = false;
          if (audio.paused) {
            void audio.play().catch(() => {});
          }
        }
      }
    };

    window.addEventListener(BG_MUSIC_START_EVENT, handleStart);
    window.addEventListener(BG_MUSIC_TOGGLE_EVENT, handleToggle);
    window.addEventListener(BG_MUSIC_VOLUME_EVENT, handleVolume);
    return () => {
      window.removeEventListener(BG_MUSIC_START_EVENT, handleStart);
      window.removeEventListener(BG_MUSIC_TOGGLE_EVENT, handleToggle);
      window.removeEventListener(BG_MUSIC_VOLUME_EVENT, handleVolume);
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
