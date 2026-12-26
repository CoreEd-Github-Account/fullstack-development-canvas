"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { BG_MUSIC_START_EVENT } from "@/components/layout/BackgroundMusic";

const LANG_STORAGE_KEY = "systemcraft-lang";
const CACHE_NAME = "systemcraft-intro-cache";
const CACHE_TTL_MS = 2 * 60 * 1000; // 2 minutes

type IntroLanguage = "en" | "ur";

const VIDEO_SRC: Record<IntroLanguage, string> = {
  en: "/intro-en.mp4",
  ur: "/intro-ur.mp4",
};

export function IntroSplash({ redirectTo }: { redirectTo?: string } = {}) {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const blobUrlsRef = useRef<Partial<Record<IntroLanguage, string>>>({});
  const cleanupTimerRef = useRef<number | null>(null);

  const [phase, setPhase] = useState<"hidden" | "language" | "playing" | "fading">("language");
  const [language, setLanguage] = useState<IntroLanguage>("en");
  const [muted, setMuted] = useState(false);
  const [buffering, setBuffering] = useState(true);
  const [readyMap, setReadyMap] = useState<Record<IntroLanguage, boolean>>({
    en: false,
    ur: false,
  });
  const [activeSrc, setActiveSrc] = useState<string>(VIDEO_SRC.en);

  useEffect(() => {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced && redirectTo) {
      router.replace(redirectTo);
    }
  }, [redirectTo, router]);

  // Pre-fetch both videos into browser Cache API + RAM Blob URLs while on language selector,
  // then automatically evict and revoke them after 2 minutes.
  useEffect(() => {
    if (phase === "hidden") return;
    if (cleanupTimerRef.current !== null) return;

    let cancelled = false;
    const controllers: AbortController[] = [];

    const clearCachedVideos = async () => {
      for (const lang of ["en", "ur"] as IntroLanguage[]) {
        const url = blobUrlsRef.current[lang];
        if (url) {
          URL.revokeObjectURL(url);
          delete blobUrlsRef.current[lang];
        }
      }
      if ("caches" in window) {
        try {
          await window.caches.delete(CACHE_NAME);
        } catch {
          // Ignore cache cleanup errors.
        }
      }
    };

    const preloadOne = async (lang: IntroLanguage) => {
      const remoteUrl = VIDEO_SRC[lang];
      const controller = new AbortController();
      controllers.push(controller);

      try {
        let blob: Blob | null = null;
        if ("caches" in window) {
          const cache = await window.caches.open(CACHE_NAME);
          const cached = await cache.match(remoteUrl);
          if (cached) {
            blob = await cached.blob();
          } else {
            const response = await fetch(remoteUrl, { signal: controller.signal });
            if (response.ok) {
              await cache.put(remoteUrl, response.clone());
              blob = await response.blob();
            }
          }
        } else {
          const response = await fetch(remoteUrl, { signal: controller.signal });
          if (response.ok) {
            blob = await response.blob();
          }
        }

        if (blob && !cancelled) {
          const blobUrl = URL.createObjectURL(blob);
          blobUrlsRef.current[lang] = blobUrl;
          setReadyMap((prev) => ({ ...prev, [lang]: true }));
        }
      } catch {
        // Fallback: native <video> streaming from Vercel Blob URL still works.
      }
    };

    void Promise.all([preloadOne("en"), preloadOne("ur")]);

    // Remove both videos from cache and memory after 2 minutes.
    cleanupTimerRef.current = window.setTimeout(() => {
      void clearCachedVideos();
      cleanupTimerRef.current = null;
    }, CACHE_TTL_MS);

    return () => {
      cancelled = true;
      controllers.forEach((c) => c.abort());
    };
  }, [phase]);

  // Stop video playback & revoke object URLs on unmount.
  useEffect(() => {
    const video = videoRef.current;
    const blobUrls = blobUrlsRef.current;
    return () => {
      if (video) {
        video.pause();
        video.muted = true;
      }
      for (const lang of ["en", "ur"] as IntroLanguage[]) {
        const url = blobUrls[lang];
        if (url) {
          URL.revokeObjectURL(url);
          delete blobUrls[lang];
        }
      }
      if (cleanupTimerRef.current !== null) {
        window.clearTimeout(cleanupTimerRef.current);
        cleanupTimerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (phase !== "playing") return;
    const video = videoRef.current;
    if (!video) return;

    video.muted = false;
    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        video.muted = true;
        setMuted(true);
        void video.play().catch(() => {});
      });
    }
  }, [activeSrc, phase]);

  const dismiss = () => {
    const video = videoRef.current;
    if (video) {
      video.pause();
      video.muted = true;
      video.currentTime = 0;
    }
    window.dispatchEvent(new Event(BG_MUSIC_START_EVENT));
    setPhase("fading");
    window.setTimeout(() => {
      if (redirectTo) {
        router.push(redirectTo);
      } else {
        setPhase("hidden");
      }
    }, 380);
  };

  const selectLanguage = (lang: IntroLanguage) => {
    setLanguage(lang);
    const cachedBlobUrl = blobUrlsRef.current[lang];
    setActiveSrc(cachedBlobUrl ?? VIDEO_SRC[lang]);
    setBuffering(!cachedBlobUrl);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage errors.
    }
    // User click unlocks browser audio so the TV video plays with sound immediately.
    setMuted(false);
    setPhase("playing");
  };

  const toggleSound = () => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !muted;
    video.muted = nextMuted;
    setMuted(nextMuted);
    if (!nextMuted && video.paused) {
      void video.play().catch(() => {});
    }
  };

  useEffect(() => {
    if (phase !== "playing" && phase !== "language") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [phase]);

  if (phase === "hidden") return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0b111b] px-4 py-6 transition-opacity duration-500 ${
        phase === "fading" ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
      role="dialog"
      aria-label={
        phase === "language"
          ? "Choose introduction language"
          : "SystemCraft introduction video"
      }
    >
      {/* Subtle ambient backlight glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,rgba(14,165,233,0.22),rgba(99,102,241,0.12)_35%,transparent_65%)]"
      />

      {phase === "language" ? (
        <div className="relative z-10 w-full max-w-md rounded-3xl border border-slate-700/80 bg-slate-900/90 p-8 text-center shadow-[0_30px_90px_-20px_rgba(14,165,233,0.3)] backdrop-blur-xl">
          <div className="text-xs font-semibold uppercase tracking-[0.22em] text-sky-400">
            SystemCraft
          </div>
          <h1 className="mt-3 text-2xl font-bold text-white">
            Choose your language
          </h1>
          <p className="mt-1 text-base text-slate-300" dir="rtl">
            اپنی زبان منتخب کریں
          </p>

          <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => selectLanguage("en")}
              className="card-3d flex flex-col items-center justify-center gap-1 rounded-2xl border-2 border-indigo-300/80 bg-gradient-to-br from-[#6366f1] to-[#4f46e5] px-5 py-4 text-base font-bold text-white shadow-[0_6px_0_0_#3730a3] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-400 cursor-pointer"
            >
              <span>English</span>
              <span className="text-[10px] font-medium opacity-85">
                {readyMap.en ? "Ready" : "Caching…"}
              </span>
            </button>
            <button
              type="button"
              onClick={() => selectLanguage("ur")}
              dir="rtl"
              className="card-3d flex flex-col items-center justify-center gap-1 rounded-2xl border-2 border-emerald-300/80 bg-gradient-to-br from-[#10b981] to-[#059669] px-5 py-4 text-lg font-bold text-white shadow-[0_6px_0_0_#047857] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-400 cursor-pointer"
            >
              <span>اردو (Urdu)</span>
              <span className="text-[10px] font-medium opacity-85" dir="ltr">
                {readyMap.ur ? "Ready" : "Caching…"}
              </span>
            </button>
          </div>
        </div>
      ) : (
        <div className="relative z-10 flex w-full max-w-4xl flex-col items-center">
          {/* Bezel */}
          <div className="w-full rounded-[2rem] border-4 border-slate-700/90 bg-gradient-to-b from-slate-800 via-slate-900 to-slate-950 p-3.5 sm:p-5 shadow-[0_30px_90px_-20px_rgba(14,165,233,0.35),0_12px_32px_rgba(0,0,0,0.65)]">
            {/* Screen */}
            <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-[#051a33] ring-1 ring-white/10">
              {buffering ? (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[#051a33]/85 text-slate-200">
                  <span className="h-8 w-8 animate-spin rounded-full border-2 border-sky-400 border-t-transparent" />
                  <span className="text-xs font-medium tracking-wide">
                    Loading video…
                  </span>
                </div>
              ) : null}
              <video
                ref={videoRef}
                key={activeSrc}
                src={activeSrc}
                preload="auto"
                autoPlay
                muted={muted}
                playsInline
                onLoadedData={() => setBuffering(false)}
                onCanPlay={() => setBuffering(false)}
                onPlaying={() => setBuffering(false)}
                onWaiting={() => setBuffering(true)}
                onEnded={dismiss}
                onError={dismiss}
                className="h-full w-full object-contain"
              />
            </div>

            {/* Bottom TV chin */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-400">
                SystemCraft TV · {language === "ur" ? "اردو" : "English"}
              </span>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setBuffering(true);
                    setPhase("language");
                  }}
                  className="rounded-full border border-slate-600/80 bg-slate-800/80 px-3 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-700 cursor-pointer"
                >
                  Change language
                </button>
                <button
                  type="button"
                  onClick={toggleSound}
                  className="rounded-full border border-slate-600 bg-slate-800/90 px-3 py-1 text-[11px] font-semibold text-slate-100 hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 transition-colors cursor-pointer"
                >
                  {muted ? "Unmute" : "Sound on"}
                </button>
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]"
                />
              </div>
            </div>
          </div>

          {/* TV stand */}
          <div aria-hidden="true" className="h-5 w-24 bg-gradient-to-b from-slate-800 to-slate-900" />
          <div
            aria-hidden="true"
            className="h-2.5 w-56 rounded-full bg-gradient-to-b from-slate-700 to-slate-900 shadow-[0_8px_20px_rgba(0,0,0,0.6)]"
          />

          <button
            type="button"
            onClick={dismiss}
            className="mt-6 rounded-full border border-slate-600/80 bg-slate-800/85 px-6 py-2 text-sm font-semibold text-slate-100 backdrop-blur hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 transition-colors cursor-pointer"
          >
            Skip intro &rarr;
          </button>
        </div>
      )}
    </div>
  );
}
