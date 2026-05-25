"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { isOnboardingDone } from "@/components/auth/OnboardingForm";
import { Eye, EyeOff, LogIn } from "lucide-react";

export function LoginForm({ onToggle }: { onToggle: () => void }) {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError("Email and password are required");
      return;
    }
    if (!email.includes("@")) {
      setError("Please enter a valid email address");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await login(email.trim(), password);
      router.push(isOnboardingDone() ? "/" : "/onboarding");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {error ? (
        <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
          {error}
        </div>
      ) : null}

      <div>
        <label htmlFor="login-email" className="text-sm font-bold text-secondary">
          Email
        </label>
        <input
          id="login-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="mt-1.5 block w-full rounded-2xl border border-line bg-surface px-4 py-3 text-sm font-semibold text-secondary outline-none transition focus:border-primary/50"
          maxLength={320}
          autoComplete="email"
        />
      </div>

      <div>
        <label htmlFor="login-password" className="text-sm font-bold text-secondary">
          Password
        </label>
        <div className="relative mt-1.5">
          <input
            id="login-password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            className="block w-full rounded-2xl border border-line bg-surface px-4 py-3 pr-12 text-sm font-semibold text-secondary outline-none transition focus:border-primary/50"
            maxLength={128}
            autoComplete="current-password"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary/50 hover:text-secondary"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-3.5 font-bold text-white transition hover:bg-[#e85f2d] disabled:opacity-60"
      >
        {loading ? "Signing in..." : "Sign in"}
        {!loading && <LogIn className="h-5 w-5" />}
      </button>

      <p className="text-center text-sm font-semibold text-secondary/60">
        Don&apos;t have an account?{" "}
        <button type="button" onClick={onToggle} className="text-primary hover:underline">
          Create one
        </button>
      </p>
    </form>
  );
}
