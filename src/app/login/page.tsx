import { TopBar } from "@/components/layout/TopBar";
import { AuthForm } from "@/components/auth/AuthForm";

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <TopBar title="Log in" />
      <AuthForm mode="login" />
    </div>
  );
}
