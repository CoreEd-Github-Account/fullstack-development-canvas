import { TopBar } from "@/components/layout/TopBar";
import { ProgressView } from "@/components/game/ProgressView";

export default function ProgressPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <TopBar title="Progress" />
      <ProgressView />
    </div>
  );
}
