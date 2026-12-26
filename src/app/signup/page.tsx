import { TopBar } from "@/components/layout/TopBar";
import { AuthForm } from "@/components/auth/AuthForm";

export default function SignupPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <TopBar title="Sign up" />
      <AuthForm mode="signup" />
    </div>
  );
}
