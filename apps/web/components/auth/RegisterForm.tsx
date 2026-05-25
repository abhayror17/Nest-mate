"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { isOnboardingDone } from "@/components/auth/OnboardingForm";
import { Eye, EyeOff, UserPlus } from "lucide-react";
import { registerSchema } from "@nestmate/validators";

export function RegisterForm({ onToggle }: { onToggle: () => void }) {
  const router = useRouter();
  const { register } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [userType, setUserType] = useState<"tenant" | "landlord">("tenant");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = registerSchema.safeParse({ email, password, fullName, userType });
    if (!parsed.success) {
      const first = parsed.error.errors[0];
      setError(first?.message ?? "Invalid input");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await register(email, password, fullName, userType);
      router.push(isOnboardingDone() ? "/" : "/onboarding");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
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
        <label htmlFor="reg-name" className="text-sm font-bold text-secondary">
          Full name
        </label>
        <input
          id="reg-name"
          type="text"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Ananya Sharma"
          className="mt-1.5 block w-full rounded-2xl border border-line bg-surface px-4 py-3 text-sm font-semibold text-secondary outline-none transition focus:border-primary/50"
          maxLength={100}
          autoComplete="name"
        />
      </div>

      <div>
        <label htmlFor="reg-email" className="text-sm font-bold text-secondary">
          Email
        </label>
        <input
          id="reg-email"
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
        <label htmlFor="reg-password" className="text-sm font-bold text-secondary">
          Password
        </label>
        <div className="relative mt-1.5">
          <input
            id="reg-password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 8 characters"
            className="block w-full rounded-2xl border border-line bg-surface px-4 py-3 pr-12 text-sm font-semibold text-secondary outline-none transition focus:border-primary/50"
            maxLength={128}
            autoComplete="new-password"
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

      <fieldset>
        <legend className="text-sm font-bold text-secondary">I am a</legend>
        <div className="mt-2 flex gap-3">
          {(["tenant", "landlord"] as const).map((type) => (
            <label
              key={type}
              className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-sm font-bold transition ${
                userType === type
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-line bg-surface text-secondary/60 hover:border-primary/30"
              }`}
            >
              <input
                type="radio"
                name="userType"
                value={type}
                checked={userType === type}
                onChange={() => setUserType(type)}
                className="sr-only"
              />
              {type === "tenant" ? "Looking for a place" : "Listing a property"}
            </label>
          ))}
        </div>
      </fieldset>

      <button
        type="submit"
        disabled={loading}
        className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-3.5 font-bold text-white transition hover:bg-[#e85f2d] disabled:opacity-60"
      >
        {loading ? "Creating account..." : "Create account"}
        {!loading && <UserPlus className="h-5 w-5" />}
      </button>

      <p className="text-center text-sm font-semibold text-secondary/60">
        Already have an account?{" "}
        <button type="button" onClick={onToggle} className="text-primary hover:underline">
          Sign in
        </button>
      </p>
    </form>
  );
}
