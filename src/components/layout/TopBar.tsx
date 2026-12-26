import Link from "next/link";
import { MusicToggleButton } from "./MusicToggleButton";
import { AuthNavButton } from "./AuthNavButton";

interface TopBarProps {
  title?: string;
}

export function TopBar({ title }: TopBarProps) {
  return (
    <header className="relative z-50 h-14 shrink-0 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-950/90 backdrop-blur px-4 sm:px-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <Link
          href="/learn"
          className="flex items-center gap-2.5 font-semibold tracking-tight text-slate-900 dark:text-slate-100 hover:text-slate-600 dark:hover:text-slate-300 transition-colors whitespace-nowrap"
        >
          <span
            aria-hidden="true"
            className="h-7 w-7 rounded-lg bg-slate-700 dark:bg-slate-800 border border-slate-500/40 flex items-center justify-center text-slate-100 shadow-sm"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" strokeLinejoin="round" />
              <path d="M12 12l8-4.5M12 12v9M12 12L4 7.5" strokeLinejoin="round" />
            </svg>
          </span>
          <span>SystemCraft</span>
        </Link>
        {title ? (
          <>
            <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
              /
            </span>
            <span className="text-sm text-slate-600 dark:text-slate-400 truncate">
              {title}
            </span>
          </>
        ) : null}
      </div>
      <nav aria-label="Primary" className="flex items-center gap-2 text-sm">
        <Link
          href="/learn"
          className="rounded-lg px-3 py-1.5 font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          Home
        </Link>
        <Link
          href="/progress"
          className="rounded-lg px-3 py-1.5 font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          Progress
        </Link>
        <Link
          href="/leaderboard"
          className="rounded-lg px-3 py-1.5 font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          Leaderboard
        </Link>
        <MusicToggleButton />
        <AuthNavButton />
      </nav>
    </header>
  );
}
