"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AUTH_CHANGE_EVENT } from "@/components/auth/AuthForm";

interface AuthUser {
  id: string;
  name: string;
  email: string;
}

export function AuthNavButton() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    const loadUser = async () => {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        const data = (await res.json()) as { user: AuthUser | null };
        if (active) {
          setUser(data.user);
          setLoaded(true);
        }
      } catch {
        if (active) setLoaded(true);
      }
    };

    void loadUser();
    const onAuthChange = () => {
      void loadUser();
    };
    window.addEventListener(AUTH_CHANGE_EVENT, onAuthChange);
    return () => {
      active = false;
      window.removeEventListener(AUTH_CHANGE_EVENT, onAuthChange);
    };
  }, []);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
    router.refresh();
  };

  if (!loaded) {
    return null;
  }

  if (user) {
    return (
      <div className="flex items-center gap-2">
        <span
          title={user.email}
          className="hidden md:inline max-w-[140px] truncate rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/70 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300"
        >
          {user.name}
        </span>
        <button
          type="button"
          onClick={handleLogout}
          className="rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          Log out
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1.5">
      <Link
        href="/login"
        className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
      >
        Log in
      </Link>
      <Link
        href="/signup"
        className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 transition-colors"
      >
        Sign up
      </Link>
    </div>
  );
}
