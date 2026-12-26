"use client";

import { useEffect } from "react";
import { getMusicMutedSnapshot } from "./BackgroundMusic";

export function ButtonSounds() {
  useEffect(() => {
    let ctx: AudioContext | null = null;
    let lastHoverTime = 0;
    let lastHoveredEl: Element | null = null;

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

    const resumeIfNeeded = (audioCtx: AudioContext) => {
      if (audioCtx.state === "suspended") {
        void audioCtx.resume().catch(() => {});
      }
    };

    const playClick = () => {
      if (getMusicMutedSnapshot()) return;
      const audioCtx = getContext();
      if (!audioCtx) return;
      resumeIfNeeded(audioCtx);

      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(820, now + 0.055);

      gain.gain.setValueAtTime(0.38, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.08);
    };

    const playWhoop = () => {
      if (getMusicMutedSnapshot()) return;
      const audioCtx = getContext();
      if (!audioCtx || audioCtx.state !== "running") return;

      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      // Playful soft upward "whoop" sweep on card hover
      osc.type = "sine";
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.exponentialRampToValueAtTime(580, now + 0.095);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.115);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.12);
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

    const onPointerOver = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const target = event.target as HTMLElement | null;
      if (!target) return;
      const card = target.closest(".card-3d, [data-palette-block], [data-choice-option]");
      if (!card || card === lastHoveredEl) {
        if (!card) lastHoveredEl = null;
        return;
      }
      if (
        card.hasAttribute("disabled") ||
        card.getAttribute("aria-disabled") === "true"
      ) {
        return;
      }
      const now = Date.now();
      if (now - lastHoverTime < 110) return;
      lastHoverTime = now;
      lastHoveredEl = card;
      playWhoop();
    };

    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("pointerover", onPointerOver, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("pointerover", onPointerOver, true);
      if (ctx) {
        void ctx.close().catch(() => {});
      }
    };
  }, []);

  return null;
}
