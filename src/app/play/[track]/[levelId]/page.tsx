import { Suspense } from "react";
import { TopBar } from "@/components/layout/TopBar";
import { CanvasWorkspace } from "@/components/canvas/CanvasWorkspace";

function PlayShell({ title }: { title?: string }) {
  return (
    <div className="h-screen flex flex-col overflow-hidden">
      <TopBar title={title} />
      <div className="flex-1 flex items-center justify-center text-sm text-slate-500">
        Loading level…
      </div>
    </div>
  );
}

async function PlayContent({
  params,
  searchParams,
}: PageProps<"/play/[track]/[levelId]">) {
  const { track, levelId } = await params;
  const resolvedSearchParams = await searchParams;
  const stackParam = resolvedSearchParams.stack;
  const stack = Array.isArray(stackParam) ? stackParam[0] : stackParam;
  const title = `${track} / ${levelId}${stack ? ` (${stack})` : ""}`;

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      <TopBar title={title} />
      <CanvasWorkspace
        key={`${track}/${levelId}`}
        track={track}
        levelId={levelId}
        stack={stack ?? "express"}
      />
    </div>
  );
}

export default function PlayPage(props: PageProps<"/play/[track]/[levelId]">) {
  return (
    <Suspense fallback={<PlayShell />}>
      <PlayContent {...props} />
    </Suspense>
  );
}
