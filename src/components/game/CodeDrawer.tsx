"use client";

import { useEffect, useState } from "react";
import { codeToHtml } from "shiki";
import type { BlockKind } from "@/engine/types";
import { getSnippetForBlock } from "@/content/snippets";
import { MascotBuddy } from "./MascotBuddy";

interface CodeDrawerProps {
  open: boolean;
  blockKind: BlockKind | null;
  stack: string;
  onClose: () => void;
}

export function CodeDrawer({ open, blockKind, stack, onClose }: CodeDrawerProps) {
  const [highlightedHtml, setHighlightedHtml] = useState<string>("");

  const lookup = blockKind ? getSnippetForBlock(stack, blockKind) : null;
  const snippet = lookup?.snippet ?? null;

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, open]);

  useEffect(() => {
    let cancelled = false;
    if (!open || !snippet) {
      return;
    }

    codeToHtml(snippet.code, {
      lang: snippet.language,
      theme: "github-dark",
    })
      .then((html) => {
        if (!cancelled) setHighlightedHtml(html);
      })
      .catch(() => {
        if (!cancelled) setHighlightedHtml("");
      });

    return () => {
      cancelled = true;
    };
  }, [open, snippet]);

  if (!open || !blockKind || !lookup) return null;

  const title = snippet?.title ?? lookup.fallbackTitle ?? blockKind;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={`Code viewer: ${title}`}
    >
      <button
        type="button"
        aria-label="Close code viewer backdrop"
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/40 backdrop-blur-[1px] cursor-default"
      />

      <aside className="relative z-10 h-full w-full max-w-lg bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden">
        <header className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              {snippet ? `View code · ${stack}` : "Block overview"}
            </div>
            <h2 className="mt-0.5 text-lg font-semibold text-slate-900 dark:text-slate-100 truncate">
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close code viewer"
            className="rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer"
          >
            Esc
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-5">
          {snippet ? (
            <>
              <div className="rounded-xl overflow-hidden border border-slate-800 bg-[#24292e] text-xs sm:text-[13px] leading-relaxed">
                {highlightedHtml ? (
                  <div
                    className="[&>pre]:!m-0 [&>pre]:!p-4 [&>pre]:overflow-x-auto"
                    dangerouslySetInnerHTML={{ __html: highlightedHtml }}
                  />
                ) : (
                  <pre className="m-0 p-4 overflow-x-auto text-slate-100 font-mono">
                    <code>{snippet.code}</code>
                  </pre>
                )}
              </div>

              <div className="flex flex-col gap-3 text-sm leading-relaxed">
                <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    What it does
                  </h3>
                  <p className="mt-1 text-slate-800 dark:text-slate-200">
                    {snippet.whatItDoes}
                  </p>
                </section>

                <section className="rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/60 dark:bg-emerald-950/30 p-3.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                    Why it matters
                  </h3>
                  <p className="mt-1 text-emerald-950 dark:text-emerald-100">
                    {snippet.whyItMatters}
                  </p>
                </section>

                <section className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50/60 dark:bg-rose-950/30 p-3.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-rose-700 dark:text-rose-400">
                    What would break without it
                  </h3>
                  <p className="mt-1 text-rose-950 dark:text-rose-100">
                    {snippet.whatBreaksWithoutIt}
                  </p>
                </section>
              </div>

              <MascotBuddy
                emotion="hint"
                message="Teaching example: real production apps also need input validation, error handling, and rate limiting."
                width={74}
                height={82}
                layout="inline"
                typewriter={false}
              />
            </>
          ) : (
            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {lookup.fallbackSummary}
            </p>
          )}
        </div>
      </aside>
    </div>
  );
}
