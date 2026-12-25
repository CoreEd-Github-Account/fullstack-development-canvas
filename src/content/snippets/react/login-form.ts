import type { CodeSnippet } from "../types";

export const loginFormSnippet: CodeSnippet = {
  title: "React login form",
  language: "tsx",
  code: `import { useState, type FormEvent } from "react";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ email, password }),
    });
    setLoading(false);
    if (!res.ok) setError("Invalid email or password");
  }
}`,
  whatItDoes:
    "Keeps email, password, loading, and error in React state, then posts credentials with credentials: 'include'.",
  whyItMatters:
    "Users get clear feedback during login, and the server can store the session in a safe httpOnly cookie.",
  whatBreaksWithoutIt:
    "Forms double-submit, errors vanish silently, or tokens end up exposed in localStorage.",
};
