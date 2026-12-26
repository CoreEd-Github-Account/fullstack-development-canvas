"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ThreeBackdrop } from "@/components/canvas/ThreeBackdrop";
import { MascotBuddy, type MascotEmotion } from "@/components/game/MascotBuddy";

export const AUTH_CHANGE_EVENT = "systemcraft-auth-change";

interface AuthFormProps {
  mode: "login" | "signup";
}

export function AuthForm({ mode }: AuthFormProps) {
  const isSignup = mode === "signup";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const emotion: MascotEmotion = success
    ? "correct"
    : error
      ? "error"
      : "idle";

  const message = success
    ? isSignup
      ? "Account created! Taking you to SystemCraft…"
      : "Welcome back! Taking you to SystemCraft…"
    : error
      ? error
      : isSignup
        ? "Create your account to save your progress."
        : "Welcome back! Log in to continue learning.";

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const endpoint = isSignup ? "/api/auth/signup" : "/api/auth/login";
      const payload = isSignup
        ? { name, email, password }
        : { email, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Something went wrong. Please try again.");
        setLoading(false);
        return;
      }

      setSuccess(true);
      window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
      const params = new URLSearchParams(window.location.search);
      const nextParam = params.get("next");
      const safeNext =
        nextParam &&
        nextParam.startsWith("/") &&
        !nextParam.startsWith("//") &&
        !nextParam.startsWith("/login") &&
        !nextParam.startsWith("/signup")
          ? nextParam
          : "/learn";
      window.setTimeout(() => {
        // Full navigation ensures proxy.ts and Server Components receive the
        // new HttpOnly session cookie instead of hitting a stale prefetched redirect.
        window.location.assign(safeNext);
      }, 450);
    } catch {
      setError("Network error. Please check your connection and try again.");
      setLoading(false);
    }
  };

  return (
    <main className="relative flex-1 canvas-grid flex items-center justify-center p-6 overflow-x-hidden">
      <ThreeBackdrop />

      <div className="relative z-10 w-full max-w-4xl flex flex-col lg:flex-row items-center justify-center gap-8">
        <div className="w-full max-w-md rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white/90 dark:bg-slate-900/88 p-7 sm:p-9 shadow-[0_16px_48px_-16px_rgba(15,23,42,0.28)] backdrop-blur-lg">
          <span className="inline-flex items-center rounded-full bg-slate-100 dark:bg-slate-800 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
            SystemCraft Account
          </span>
          <h1 className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {isSignup ? "Create your account" : "Welcome back"}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            {isSignup
              ? "Sign up to start building and saving full-stack systems."
              : "Log in with your email and password to continue."}
          </p>

          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
            {isSignup ? (
              <div>
                <label
                  htmlFor="auth-name"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                >
                  Full name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={80}
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950/70 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            ) : null}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300"
              >
                Email
              </label>
              <input
                id="auth-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950/70 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300"
              >
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                required
                minLength={isSignup ? 6 : 1}
                autoComplete={isSignup ? "new-password" : "current-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isSignup ? "At least 6 characters" : "Enter your password"}
                className="mt-1.5 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950/70 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            {error ? (
              <div
                role="alert"
                className="rounded-xl border border-rose-300 dark:border-rose-800/80 bg-rose-50 dark:bg-rose-950/40 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-200"
              >
                {error}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={loading || success}
              className="mt-1 w-full rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-500 disabled:opacity-60 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              {loading
                ? isSignup
                  ? "Creating account…"
                  : "Logging in…"
                : isSignup
                  ? "Sign up"
                  : "Log in"}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-slate-600 dark:text-slate-400">
            {isSignup ? (
              <>
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  Log in
                </Link>
              </>
            ) : (
              <>
                New to SystemCraft?{" "}
                <Link
                  href="/signup"
                  className="font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  Create an account
                </Link>
              </>
            )}
          </p>
        </div>

        <div className="shrink-0 flex justify-center">
          <MascotBuddy
            emotion={emotion}
            message={message}
            width={220}
            height={220}
            layout="stacked"
          />
        </div>
      </div>
    </main>
  );
}
