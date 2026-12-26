"use client";

import { useEffect } from "react";
import { getMusicMutedSnapshot } from "./BackgroundMusic";

export function ButtonSounds() {
  useEffect(() => {
    let ctx: AudioContext | null = null;

    const getContext = () => {
      if (ctx) return ctx;
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
      return ctx;
    };

    const playClick = () => {
      if (getMusicMutedSnapshot()) return;
      const audioCtx = getContext();
      if (!audioCtx) return;
      if (audioCtx.state === "suspended") {
        void audioCtx.resume().catch(() => {});
      }

      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(780, now + 0.05);

      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.07);
    };

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;
      const clickable = target.closest('button, a, [role="button"]');
      if (!clickable) return;
      if (
        clickable.hasAttribute("disabled") ||
        clickable.getAttribute("aria-disabled") === "true"
      ) {
        return;
      }
      playClick();
    };

    document.addEventListener("pointerdown", onPointerDown, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      if (ctx) {
        void ctx.close().catch(() => {});
      }
    };
  }, []);

  return null;
}
