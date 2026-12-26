"use client";

interface ThinkingMascotVideoProps {
  label?: string;
  className?: string;
}

export function ThinkingMascotVideo({
  label,
  className = "",
}: ThinkingMascotVideoProps) {
  return (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      <video
        src="/mascot/thinking-walk.webm"
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        aria-label={label ?? "Mascot walking thoughtfully"}
        className="w-full max-w-xl aspect-video object-contain pointer-events-none select-none motion-reduce:hidden"
      />
      {label ? (
        <p className="mt-2 text-sm font-medium text-slate-600 dark:text-slate-300">
          {label}
        </p>
      ) : null}
    </div>
  );
}
