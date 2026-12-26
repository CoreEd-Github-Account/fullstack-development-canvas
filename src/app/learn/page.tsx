import { TopBar } from "@/components/layout/TopBar";
import { HomePicker } from "@/components/game/HomePicker";

export default function LearnPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <TopBar />
      <HomePicker />
    </div>
  );
}
