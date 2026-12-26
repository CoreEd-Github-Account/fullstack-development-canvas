import { TopBar } from "@/components/layout/TopBar";
import { LeaderboardView } from "@/components/game/LeaderboardView";

export default function LeaderboardPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <TopBar title="Leaderboard" />
      <LeaderboardView />
    </div>
  );
}
