# Phase 4 — Auth & Dashboard UI Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build login/register pages, onboarding flow, user dashboard, and landlord listing creation form — all using mock auth (localStorage) that's structured to swap to Supabase Auth in Phase 5.

**Architecture:** Auth state is managed by a React context (`AuthProvider`) that stores user sessions in localStorage with the same shape as a Supabase session, making the Phase 5 swap trivial. All pages consume `useAuth()` context. Forms use native `<form>` + Zod validation (consistent with `AISearchBar`), not `react-hook-form` (avoids adding deps). Mock data extends `lib/mockData.ts` with sample user profiles and saved listings. Navbar conditionally shows auth state. Onboarding is a single-page flow shown after first login. Dashboard shows saved listings (from mock data) and placeholder contact requests. Landlord creation form is a multi-section page using `createListingSchema` from `@nestmate/validators`.

**Tech Stack:** Next.js 14 App Router, React Context, Zod (`@nestmate/validators`), localStorage mock auth, existing React Query setup, existing Tailwind design tokens.

---

### Task 1: Create AuthContext (mock auth with localStorage)

**Files:**
- Create: `apps/web/lib/auth.ts`
- Create: `apps/web/components/providers/AuthProvider.tsx`
- Create: `apps/web/hooks/useAuth.ts`

**Context:** The project has no auth system yet. We need a context that stores the current user, provides login/register/logout functions, and persists sessions in localStorage. The data shape must mirror what Supabase Auth will provide (`user.id`, `user.email`, `user.user_metadata`), so the switch in Phase 5 only changes the provider. The mock "database" of users lives in localStorage.

**Step 1: Create `apps/web/lib/auth.ts` — Auth types and helpers**

```typescript
export type AuthUser = {
  id: string;
  email: string;
  fullName: string;
  userType: "tenant" | "landlord";
  avatarUrl?: string | null;
};

export type AuthSession = {
  user: AuthUser;
  expiresAt: number;
};

const SESSION_KEY = "nestmate_session";

export function getSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const session: AuthSession = JSON.parse(raw);
    if (Date.now() > session.expiresAt) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export function setSession(user: AuthUser): void {
  const session: AuthSession = {
    user,
    expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearSession(): void {
  localStorage.removeItem(SESSION_KEY);
}

const USERS_KEY = "nestmate_users";

export function getStoredUsers(): Record<string, { email: string; password: string; fullName: string; userType: "tenant" | "landlord" }> {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) ?? "{}");
  } catch {
    return {};
  }
}

function saveUsers(users: Record<string, { email: string; password: string; fullName: string; userType: "tenant" | "landlord" }>): void {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function registerUser(email: string, password: string, fullName: string, userType: "tenant" | "landlord"): AuthUser {
  const users = getStoredUsers();
  if (users[email]) {
    throw new Error("An account with this email already exists");
  }
  users[email] = { email, password, fullName, userType };
  saveUsers(users);
  const user: AuthUser = {
    id: `user_${crypto.randomUUID().slice(0, 8)}`,
    email,
    fullName,
    userType,
  };
  setSession(user);
  return user;
}

export function loginUser(email: string, password: string): AuthUser {
  const users = getStoredUsers();
  const stored = users[email];
  if (!stored || stored.password !== password) {
    throw new Error("Invalid email or password");
  }
  const user: AuthUser = {
    id: `user_${crypto.randomUUID().slice(0, 8)}`,
    email,
    fullName: stored.fullName,
    userType: stored.userType,
  };
  setSession(user);
  return user;
}
```

**Step 2: Create `apps/web/components/providers/AuthProvider.tsx`**

```tsx
"use client";

import { createContext, useCallback, useEffect, useState, type ReactNode } from "react";
import type { AuthUser } from "@/lib/auth";
import { getSession, setSession, clearSession, loginUser as login, registerUser as register } from "@/lib/auth";

type AuthContextValue = {
  user: AuthUser | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  register: (email: string, password: string, fullName: string, userType: "tenant" | "landlord") => Promise<AuthUser>;
  logout: () => void;
  updateUser: (updates: Partial<AuthUser>) => void;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const session = getSession();
    if (session) setUser(session.user);
    setIsLoading(false);
  }, []);

  const loginFn = useCallback(async (email: string, password: string): Promise<AuthUser> => {
    const u = login(email, password);
    setUser(u);
    return u;
  }, []);

  const registerFn = useCallback(async (
    email: string,
    password: string,
    fullName: string,
    userType: "tenant" | "landlord",
  ): Promise<AuthUser> => {
    const u = register(email, password, fullName, userType);
    setUser(u);
    return u;
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setUser(null);
  }, []);

  const updateUser = useCallback((updates: Partial<AuthUser>) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, ...updates };
      setSession(updated);
      return updated;
    });
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, login: loginFn, register: registerFn, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}
```

**Step 3: Create `apps/web/hooks/useAuth.ts`**

```typescript
"use client";

import { useContext } from "react";
import { AuthContext } from "@/components/providers/AuthProvider";

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
```

**Step 4: Wire AuthProvider into root layout**

Modify: `apps/web/app/layout.tsx` — wrap `AuthProvider` inside `Providers`:

```tsx
// Add import:
import { AuthProvider } from "@/components/providers/AuthProvider";

// Wrap children:
<Providers>
  <AuthProvider>
    <Navbar />
    <main>{children}</main>
    <Footer />
    <NestMateChat />
  </AuthProvider>
</Providers>
```

**Step 5: Run build to verify**

Run: `cd apps/web && npx next build 2>&1 | tail -20`
Expected: Build succeeds, no type errors.

**Step 6: Commit**

```bash
git add apps/web/lib/auth.ts apps/web/components/providers/AuthProvider.tsx apps/web/hooks/useAuth.ts apps/web/app/layout.tsx
git commit -m "feat: add AuthContext with mock localStorage auth"
```

---

### Task 2: Build Login page with Register toggle

**Files:**
- Modify: `apps/web/app/login/page.tsx`
- Create: `apps/web/components/auth/LoginForm.tsx`
- Create: `apps/web/components/auth/RegisterForm.tsx`

**Context:** The existing login page is a placeholder that says "Supabase Auth UI will be implemented after..." We need a real login/register page that:
- Shows a login form by default, with a "Create account" toggle
- Uses Zod validation (`registerSchema` from `@nestmate/validators`)
- On success, redirects to `/` (or to onboarding if first login)
- Shows error messages inline
- Follows existing design tokens (rounded-2xl, border-line, surface, primary, etc.)

**Step 1: Create `apps/web/components/auth/LoginForm.tsx`**

```tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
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
    setError(null);
    setLoading(true);
    try {
      await login(email.trim(), password);
      router.push("/");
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
```

**Step 2: Create `apps/web/components/auth/RegisterForm.tsx`**

```tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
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
      router.push("/");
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
```

**Step 3: Rewrite `apps/web/app/login/page.tsx`**

```tsx
"use client";

import { useState } from "react";
import { LoginForm } from "@/components/auth/LoginForm";
import { RegisterForm } from "@/components/auth/RegisterForm";

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);

  return (
    <div className="mx-auto max-w-lg px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-[20px] border border-line bg-white p-8 shadow-soft">
        <p className="text-sm font-bold uppercase tracking-wide text-primary">Account</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-secondary">
          {isRegister ? "Create your account" : "Sign in to NestMate"}
        </h1>
        <p className="mt-3 text-secondary/65">
          {isRegister
            ? "Join thousands of students and professionals finding their home."
            : "Welcome back! Sign in to manage your listings and saved searches."}
        </p>

        <div className="mt-8">
          {isRegister ? (
            <RegisterForm onToggle={() => setIsRegister(false)} />
          ) : (
            <LoginForm onToggle={() => setIsRegister(true)} />
          )}
        </div>
      </div>
    </div>
  );
}
```

**Step 4: Run build to verify**

Run: `cd apps/web && npx next build 2>&1 | tail -20`
Expected: Build succeeds, no type errors.

**Step 5: Commit**

```bash
git add apps/web/components/auth/ apps/web/app/login/page.tsx
git commit -m "feat: add login and register forms with Zod validation"
```

---

### Task 3: Update Navbar for auth-aware UI

**Files:**
- Modify: `apps/web/components/layout/Navbar.tsx`

**Context:** The navbar currently shows "Sign in" unconditionally. After login, it should show the user's name and a dropdown/modal with logout. The mobile nav should swap the "Profile" icon for user initials when logged in.

**Step 1: Modify `apps/web/components/layout/Navbar.tsx`**

Add import and use `useAuth`:

```tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Home, List, Search, UserRound, LogOut, LayoutDashboard } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useState } from "react";

const navItems = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Listings" },
  { href: "/search", label: "AI Search" },
  { href: "/dashboard", label: "Dashboard" },
];

const mobileItems = (isLoggedIn: boolean) => {
  const items = [
    { href: "/", label: "Home", icon: Home },
    { href: "/search", label: "Search", icon: Search },
    { href: "/listings", label: "Listings", icon: List },
    { href: "/dashboard", label: "Saved", icon: Heart },
  ];
  if (isLoggedIn) {
    items.push({ href: "/dashboard", label: "Profile", icon: UserRound });
  } else {
    items.push({ href: "/login", label: "Profile", icon: UserRound });
  }
  return items;
};

export function Navbar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [showMenu, setShowMenu] = useState(false);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
        <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8" aria-label="Primary">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary font-display text-lg font-bold text-white">
              N
            </span>
            <span>
              <span className="block font-display text-xl font-bold text-secondary">NestMate</span>
              <span className="block text-xs font-semibold text-secondary/55">Your home, away from home</span>
            </span>
          </Link>
          <div className="hidden items-center gap-7 md:flex">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm font-bold transition hover:text-secondary ${
                  isActive(item.href) ? "text-secondary" : "text-secondary/70"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
          <div className="hidden md:block">
            {user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowMenu(!showMenu)}
                  className="flex min-h-11 items-center gap-2 rounded-full bg-surface px-4 text-sm font-bold text-secondary transition hover:bg-line"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                    {user.fullName.charAt(0).toUpperCase()}
                  </span>
                  {user.fullName.split(" ")[0]}
                </button>
                {showMenu && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
                    <div className="absolute right-0 z-20 mt-2 w-48 rounded-2xl border border-line bg-white py-2 shadow-soft">
                      <Link
                        href="/dashboard"
                        className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-secondary/80 hover:bg-surface"
                        onClick={() => setShowMenu(false)}
                      >
                        <LayoutDashboard className="h-4 w-4" />
                        Dashboard
                      </Link>
                      <hr className="mx-3 my-1 border-line" />
                      <button
                        type="button"
                        onClick={() => { logout(); setShowMenu(false); }}
                        className="flex w-full items-center gap-2 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-surface"
                      >
                        <LogOut className="h-4 w-4" />
                        Sign out
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className="inline-flex min-h-11 items-center rounded-full bg-secondary px-5 text-sm font-bold text-white shadow-soft transition hover:bg-accent"
              >
                Sign in
              </Link>
            )}
          </div>
        </nav>
      </header>
      <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-white md:hidden" aria-label="Mobile">
        <div className="grid grid-cols-5">
          {mobileItems(!!user).map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-bold transition ${
                isActive(item.href) ? "text-primary" : "text-secondary/70"
              }`}
            >
              <item.icon className="h-5 w-5" aria-hidden="true" />
              {item.label}
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}
```

**Step 2: Run build to verify**

Run: `cd apps/web && npx next build 2>&1 | tail -20`
Expected: Build succeeds, no type errors.

**Step 3: Commit**

```bash
git add apps/web/components/layout/Navbar.tsx
git commit -m "feat: update Navbar with auth-aware UI and user menu"
```

---

### Task 4: Build Onboarding flow

**Files:**
- Create: `apps/web/app/onboarding/page.tsx`
- Create: `apps/web/components/auth/OnboardingForm.tsx`

**Context:** After first login/register, the user should complete their profile (occupation, college/company, gender, preferred city). This data is stored in localStorage and used to personalize the experience. The onboarding should redirect to `/` after completion. Use a flag in localStorage to track whether onboarding is done (`nestmate_onboarded`).

**Step 1: Create `apps/web/components/auth/OnboardingForm.tsx`**

```tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { majorCities } from "@/lib/mockData";
import { ArrowRight, Sparkles } from "lucide-react";

const ONBOARDED_KEY = "nestmate_onboarded";

export function completeOnboarding(): void {
  localStorage.setItem(ONBOARDED_KEY, "true");
}

export function isOnboardingDone(): boolean {
  if (typeof window === "undefined") return true;
  return localStorage.getItem(ONBOARDED_KEY) === "true";
}

type OnboardingData = {
  occupation: "student" | "working_professional" | "";
  collegeOrCompany: string;
  gender: "male" | "female" | "other" | "";
  preferredCity: string;
};

export function OnboardingForm() {
  const router = useRouter();
  const { updateUser } = useAuth();
  const [step, setStep] = useState(0);
  const [data, setData] = useState<OnboardingData>({
    occupation: "",
    collegeOrCompany: "",
    gender: "",
    preferredCity: "",
  });
  const [saving, setSaving] = useState(false);

  const steps = [
    {
      title: "What brings you here?",
      description: "Tell us a bit about yourself so we can tailor your experience.",
      content: (
        <div className="flex flex-col gap-3">
          {[
            { value: "student", label: "I'm a student" },
            { value: "working_professional", label: "I'm a working professional" },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setData({ ...data, occupation: opt.value as "student" | "working_professional" })}
              className={`rounded-2xl border px-5 py-4 text-left font-bold transition ${
                data.occupation === opt.value
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-line bg-surface text-secondary hover:border-primary/30"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      ),
    },
    {
      title: "Where are you based?",
      description: "Select your preferred city to discover listings nearby.",
      content: (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {majorCities.map((city) => (
            <button
              key={city.id}
              type="button"
              onClick={() => setData({ ...data, preferredCity: city.name })}
              className={`rounded-2xl border px-4 py-3 text-center text-sm font-bold transition ${
                data.preferredCity === city.name
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-line bg-surface text-secondary hover:border-primary/30"
              }`}
            >
              {city.name}
            </button>
          ))}
        </div>
      ),
    },
    {
      title: "Almost done!",
      description: "A few more details to complete your profile.",
      content: (
        <div className="space-y-4">
          <div>
            <label htmlFor="onboard-college" className="text-sm font-bold text-secondary">
              College / Company
            </label>
            <input
              id="onboard-college"
              type="text"
              value={data.collegeOrCompany}
              onChange={(e) => setData({ ...data, collegeOrCompany: e.target.value })}
              placeholder="e.g. Christ University, Infosys"
              className="mt-1.5 block w-full rounded-2xl border border-line bg-surface px-4 py-3 text-sm font-semibold text-secondary outline-none transition focus:border-primary/50"
              maxLength={100}
            />
          </div>
          <fieldset>
            <legend className="text-sm font-bold text-secondary">Gender</legend>
            <div className="mt-2 flex gap-3">
              {(["male", "female", "other"] as const).map((g) => (
                <label
                  key={g}
                  className={`flex flex-1 cursor-pointer items-center justify-center rounded-2xl border px-4 py-3 text-sm font-bold transition ${
                    data.gender === g
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-line bg-surface text-secondary/60 hover:border-primary/30"
                  }`}
                >
                  <input
                    type="radio"
                    name="gender"
                    value={g}
                    checked={data.gender === g}
                    onChange={() => setData({ ...data, gender: g })}
                    className="sr-only"
                  />
                  {g.charAt(0).toUpperCase() + g.slice(1)}
                </label>
              ))}
            </div>
          </fieldset>
        </div>
      ),
    },
  ];

  async function handleFinish() {
    setSaving(true);
    updateUser({
      fullName: "", // Preserve existing; updateUser merges
      avatarUrl: null,
    });
    // Store onboarding data in localStorage for mock
    localStorage.setItem("nestmate_onboarding", JSON.stringify(data));
    completeOnboarding();
    router.push("/");
  }

  const current = steps[step];
  const canProceed =
    (step === 0 && data.occupation) ||
    (step === 1 && data.preferredCity) ||
    (step === 2 && data.gender);

  return (
    <div className="mx-auto max-w-lg px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-[20px] border border-line bg-white p-8 shadow-soft">
        {/* Step indicator */}
        <div className="flex items-center gap-2">
          {steps.map((_, i) => (
            <div
              key={i}
              className={`h-2 flex-1 rounded-full transition ${
                i <= step ? "bg-primary" : "bg-surface"
              }`}
            />
          ))}
        </div>

        <div className="mt-6 flex items-start gap-3">
          <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
          <div>
            <h1 className="font-display text-2xl font-bold text-secondary">{current.title}</h1>
            <p className="mt-1 text-secondary/65">{current.description}</p>
          </div>
        </div>

        <div className="mt-8">{current.content}</div>

        <div className="mt-8 flex justify-between">
          {step > 0 ? (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="rounded-2xl border border-line px-6 py-3 text-sm font-bold text-secondary transition hover:bg-surface"
            >
              Back
            </button>
          ) : (
            <div />
          )}
          {step < steps.length - 1 ? (
            <button
              type="button"
              disabled={!canProceed}
              onClick={() => setStep(step + 1)}
              className="inline-flex items-center gap-2 rounded-2xl bg-primary px-6 py-3 font-bold text-white transition hover:bg-[#e85f2d] disabled:opacity-60"
            >
              Continue
              <ArrowRight className="h-5 w-5" />
            </button>
          ) : (
            <button
              type="button"
              disabled={!canProceed || saving}
              onClick={handleFinish}
              className="inline-flex items-center gap-2 rounded-2xl bg-primary px-6 py-3 font-bold text-white transition hover:bg-[#e85f2d] disabled:opacity-60"
            >
              {saving ? "Saving..." : "Get started"}
              {!saving && <ArrowRight className="h-5 w-5" />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
```

**Step 2: Create `apps/web/app/onboarding/page.tsx`**

```tsx
import { OnboardingForm } from "@/components/auth/OnboardingForm";

export const metadata = {
  title: "Set up your profile",
};

export default function OnboardingPage() {
  return <OnboardingForm />;
}
```

**Step 3: Add onboarding redirect after login**

Modify `apps/web/components/auth/LoginForm.tsx` — after successful login, check if onboarding is done:

```tsx
// Replace router.push("/") with:
import { isOnboardingDone } from "@/components/auth/OnboardingForm";
// ...
const user = await login(email.trim(), password);
router.push(isOnboardingDone() ? "/" : "/onboarding");
```

Same modification in `apps/web/components/auth/RegisterForm.tsx`.

**Step 4: Run build to verify**

Run: `cd apps/web && npx next build 2>&1 | tail -20`
Expected: Build succeeds, no type errors.

**Step 5: Commit**

```bash
git add apps/web/app/onboarding/page.tsx apps/web/components/auth/OnboardingForm.tsx apps/web/components/auth/LoginForm.tsx apps/web/components/auth/RegisterForm.tsx
git commit -m "feat: add onboarding flow after first login"
```

---

### Task 5: Build Dashboard page

**Files:**
- Create: `apps/web/app/dashboard/page.tsx` (rewrite placeholder)
- Create: `apps/web/components/dashboard/DashboardTabs.tsx`
- Create: `apps/web/components/dashboard/SavedListingsTab.tsx`
- Create: `apps/web/components/dashboard/ContactRequestsTab.tsx`

**Context:** The dashboard shows:
- A tabbed interface: "Saved Listings" / "Contact Requests" / "My Listings" (landlord only)
- Saved listings: show from mock data with a "saved" subset
- Contact requests: placeholder with sample data
- My Listings: show listings owned by the current user (for landlords)
- Guard: redirect to `/login` if not authenticated

**Step 1: Create `apps/web/components/dashboard/SavedListingsTab.tsx`**

```tsx
"use client";

import { sampleListings } from "@/lib/mockData";
import { ListingCard } from "@/components/listings/ListingCard";
import { Heart } from "lucide-react";

const SAVED_IDS_KEY = "nestmate_saved";

export function getSavedIds(): string[] {
  try {
    return JSON.parse(localStorage.getItem(SAVED_IDS_KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function toggleSaved(id: string): boolean {
  const ids = getSavedIds();
  const idx = ids.indexOf(id);
  if (idx >= 0) {
    ids.splice(idx, 1);
    localStorage.setItem(SAVED_IDS_KEY, JSON.stringify(ids));
    return false;
  }
  ids.push(id);
  localStorage.setItem(SAVED_IDS_KEY, JSON.stringify(ids));
  return true;
}

export function SavedListingsTab() {
  const savedIds = getSavedIds();
  const saved = sampleListings.filter((l) => savedIds.includes(l.id));

  if (saved.length === 0) {
    return (
      <div className="rounded-[20px] border border-dashed border-line bg-white p-8 text-center">
        <Heart className="mx-auto h-10 w-10 text-primary/40" aria-hidden="true" />
        <p className="mt-3 font-display text-xl font-bold text-secondary">No saved listings yet</p>
        <p className="mt-2 text-secondary/65">Tap the heart icon on any listing to save it here.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
      {saved.map((listing) => (
        <ListingCard key={listing.id} listing={listing} />
      ))}
    </div>
  );
}
```

**Step 2: Create `apps/web/components/dashboard/ContactRequestsTab.tsx`**

```tsx
"use client";

import { MessageSquareText } from "lucide-react";

const SAMPLE_REQUESTS = [
  { id: "req-1", listingTitle: "Koramangala Comfort PG", status: "pending", date: "2026-05-24" },
  { id: "req-2", listingTitle: "Hinjewadi Tech Stay", status: "responded", date: "2026-05-22" },
] as const;

export function ContactRequestsTab() {
  if (SAMPLE_REQUESTS.length === 0) {
    return (
      <div className="rounded-[20px] border border-dashed border-line bg-white p-8 text-center">
        <MessageSquareText className="mx-auto h-10 w-10 text-primary/40" aria-hidden="true" />
        <p className="mt-3 font-display text-xl font-bold text-secondary">No requests yet</p>
        <p className="mt-2 text-secondary/65">Contact landlords from listing pages to track requests here.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {SAMPLE_REQUESTS.map((req) => (
        <div key={req.id} className="flex items-center justify-between rounded-2xl border border-line bg-white px-5 py-4">
          <div>
            <p className="font-bold text-secondary">{req.listingTitle}</p>
            <p className="mt-0.5 text-sm text-secondary/60">{req.date}</p>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold ${
              req.status === "pending"
                ? "bg-yellow-100 text-yellow-700"
                : "bg-green-100 text-green-700"
            }`}
          >
            {req.status.charAt(0).toUpperCase() + req.status.slice(1)}
          </span>
        </div>
      ))}
    </div>
  );
}
```

**Step 3: Create `apps/web/components/dashboard/DashboardTabs.tsx`**

```tsx
"use client";

import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { SavedListingsTab } from "./SavedListingsTab";
import { ContactRequestsTab } from "./ContactRequestsTab";
import { Heart, MessageSquareText, Building2 } from "lucide-react";
import { sampleListings } from "@/lib/mockData";
import { ListingCard } from "@/components/listings/ListingCard";

const TABS = [
  { id: "saved", label: "Saved Listings", icon: Heart },
  { id: "requests", label: "Contact Requests", icon: MessageSquareText },
  { id: "mylistings", label: "My Listings", icon: Building2 },
] as const;

export function DashboardTabs() {
  const { user } = useAuth();
  const [active, setActive] = useState<string>("saved");

  const myListings = sampleListings.slice(0, 2); // Mock: first 2 listings are "mine"

  return (
    <div>
      {/* Tab bar */}
      <div className="flex gap-1 rounded-2xl bg-surface p-1">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isLandlordTab = tab.id === "mylistings";
          if (isLandlordTab && user?.userType !== "landlord") return null;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActive(tab.id)}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition ${
                active === tab.id
                  ? "bg-white text-secondary shadow-sm"
                  : "text-secondary/60 hover:text-secondary"
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab content */}
      <div className="mt-6">
        {active === "saved" && <SavedListingsTab />}
        {active === "requests" && <ContactRequestsTab />}
        {active === "mylistings" && (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {myListings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
```

**Step 4: Rewrite `apps/web/app/dashboard/page.tsx`**

```tsx
"use client";

import { redirect } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { DashboardTabs } from "@/components/dashboard/DashboardTabs";

export default function DashboardPage() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-8 w-48 animate-pulse rounded bg-surface" />
        <div className="mt-8 h-64 animate-pulse rounded-[20px] bg-surface" />
      </div>
    );
  }

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-primary">Dashboard</p>
          <h1 className="mt-2 font-display text-3xl font-bold text-secondary">
            Welcome back, {user.fullName.split(" ")[0]}
          </h1>
          <p className="mt-2 text-secondary/65">
            {user.userType === "landlord" ? "Manage your listings and inquiries." : "Track your saved listings and requests."}
          </p>
        </div>
      </div>
      <div className="mt-8">
        <DashboardTabs />
      </div>
    </div>
  );
}
```

**Step 5: Run build to verify**

Run: `cd apps/web && npx next build 2>&1 | tail -20`
Expected: Build succeeds, no type errors.

**Step 6: Commit**

```bash
git add apps/web/app/dashboard/page.tsx apps/web/components/dashboard/
git commit -m "feat: add dashboard with saved listings, contact requests, and my listings tabs"
```

---

### Task 6: Build Landlord listing creation form

**Files:**
- Create: `apps/web/app/listings/new/page.tsx`
- Create: `apps/web/components/listings/CreateListingForm.tsx`

**Context:** Landlords need a form to create new listings. The form should:
- Match `createListingSchema` from `@nestmate/validators`
- Be a single-page form with labeled sections
- Store new listing in localStorage (mock)
- Redirect to the new listing detail page on success
- Guard: redirect to `/login` if not authenticated; only accessible for `landlord` userType
- Follow existing design tokens

**Step 1: Create `apps/web/components/listings/CreateListingForm.tsx`**

```tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { createListingSchema } from "@nestmate/validators";
import { sampleListings, majorCities } from "@/lib/mockData";
import { Plus, Check } from "lucide-react";
import type { Listing } from "@/lib/types";

const AMENITY_OPTIONS = ["WiFi", "AC", "Meals", "Parking", "Gym", "Laundry", "Power backup", "Security"];
const ROOM_TYPES = [
  { value: "single", label: "Single" },
  { value: "double", label: "Double" },
  { value: "triple", label: "Triple" },
  { value: "dormitory", label: "Dormitory" },
] as const;
const FURNISHING_OPTIONS = [
  { value: "fully_furnished", label: "Fully Furnished" },
  { value: "semi_furnished", label: "Semi Furnished" },
  { value: "unfurnished", label: "Unfurnished" },
] as const;
const LISTING_TYPES = [
  { value: "pg", label: "PG" },
  { value: "flat", label: "Flat" },
  { value: "hostel", label: "Hostel" },
  { value: "room", label: "Room" },
] as const;

type FormState = {
  title: string;
  description: string;
  listingType: string;
  genderPreference: string;
  address: string;
  locality: string;
  city: string;
  state: string;
  pincode: string;
  rentMonthly: string;
  securityDeposit: string;
  isNegotiable: boolean;
  totalCapacity: string;
  availableRooms: string;
  roomType: string;
  furnishing: string;
  floorNumber: string;
  totalFloors: string;
  amenities: string[];
};

const INITIAL: FormState = {
  title: "",
  description: "",
  listingType: "pg",
  genderPreference: "any",
  address: "",
  locality: "",
  city: "",
  state: "",
  pincode: "",
  rentMonthly: "",
  securityDeposit: "",
  isNegotiable: false,
  totalCapacity: "",
  availableRooms: "1",
  roomType: "",
  furnishing: "",
  floorNumber: "",
  totalFloors: "",
  amenities: [],
};

export function CreateListingForm() {
  const router = useRouter();
  const { user } = useAuth();
  const [form, setForm] = useState<FormState>(INITIAL);
  const [errors, setErrors] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function toggleAmenity(amenity: string) {
    setForm((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrors([]);

    const parsed = createListingSchema.safeParse({
      ...form,
      rentMonthly: form.rentMonthly ? Number(form.rentMonthly) : undefined,
      securityDeposit: form.securityDeposit ? Number(form.securityDeposit) : undefined,
      totalCapacity: form.totalCapacity ? Number(form.totalCapacity) : undefined,
      availableRooms: form.availableRooms ? Number(form.availableRooms) : 1,
      floorNumber: form.floorNumber ? Number(form.floorNumber) : undefined,
      totalFloors: form.totalFloors ? Number(form.totalFloors) : undefined,
    });

    if (!parsed.success) {
      setErrors(parsed.error.errors.map((e) => e.message));
      return;
    }

    setSaving(true);

    // Simulate API call — store in localStorage, add to mock listings
    const newListing: Listing = {
      id: `listing-${Date.now()}`,
      ...parsed.data,
      rentMonthly: parsed.data.rentMonthly,
      description: parsed.data.description ?? "",
      isVerified: false,
      aiSummary: "Newly listed property on NestMate.",
      images: [],
      securityDeposit: parsed.data.securityDeposit ?? 0,
      availableRooms: parsed.data.availableRooms,
      totalCapacity: parsed.data.totalCapacity ?? 0,
      floorNumber: parsed.data.floorNumber ?? 0,
      totalFloors: parsed.data.totalFloors ?? 0,
      latitude: 12.9716,
      longitude: 77.5946,
      isFeatured: false,
      viewsCount: 0,
    };

    // Store in localStorage
    const stored = JSON.parse(localStorage.getItem("nestmate_my_listings") ?? "[]");
    stored.push(newListing);
    localStorage.setItem("nestmate_my_listings", JSON.stringify(stored));

    setSaving(false);
    setSuccess(true);
    setTimeout(() => router.push(`/listings/${newListing.id}`), 1000);
  }

  if (success) {
    return (
      <div className="rounded-[20px] border border-success/20 bg-success/5 p-8 text-center">
        <Check className="mx-auto h-12 w-12 text-success" aria-hidden="true" />
        <p className="mt-4 font-display text-xl font-bold text-secondary">Listing created!</p>
        <p className="mt-2 text-secondary/65">Redirecting to your new listing...</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8" noValidate>
      {errors.length > 0 && (
        <div className="rounded-2xl bg-red-50 px-5 py-4">
          <p className="text-sm font-bold text-red-700">Please fix the following:</p>
          <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-red-600">
            {errors.map((err, i) => (
              <li key={i}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Basic info */}
      <section className="space-y-4">
        <h2 className="font-display text-lg font-bold text-secondary">Basic Information</h2>
        <div>
          <label htmlFor="cl-title" className="text-sm font-bold text-secondary">Title *</label>
          <input
            id="cl-title"
            type="text"
            value={form.title}
            onChange={(e) => update("title", e.target.value)}
            placeholder="e.g. Koramangala Comfort PG"
            className="mt-1.5 block w-full rounded-2xl border border-line bg-surface px-4 py-3 text-sm font-semibold text-secondary outline-none transition focus:border-primary/50"
            maxLength={200}
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="cl-type" className="text-sm font-bold text-secondary">Type *</label>
            <select
              id="cl-type"
              value={form.listingType}
              onChange={(e) => update("listingType", e.target.value)}
              className="mt-1.5 block w-full rounded-2xl border border-line bg-surface px-4 py-3 text-sm font-semibold text-secondary outline-none transition focus:border-primary/50"
            >
              {LISTING_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="cl-gender" className="text-sm font-bold text-secondary">Gender Preference</label>
            <select
              id="cl-gender"
              value={form.genderPreference}
              onChange={(e) => update("genderPreference", e.target.value)}
              className="mt-1.5 block w-full rounded-2xl border border-line bg-surface px-4 py-3 text-sm font-semibold text-secondary outline-none transition focus:border-primary/50"
            >
              <option value="any">Anyone</option>
              <option value="male">Male only</option>
              <option value="female">Female only</option>
            </select>
          </div>
        </div>
      </section>

      {/* Location */}
      <section className="space-y-4">
        <h2 className="font-display text-lg font-bold text-secondary">Location</h2>
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label htmlFor="cl-address" className="text-sm font-bold text-secondary">Address *</label>
            <input
              id="cl-address"
              type="text"
              value={form.address}
              onChange={(e) => update("address", e.target.value)}
              placeholder="Full address"
              className="mt-1.5 block w-full rounded-2xl border border-line bg-surface px-4 py-3 text-sm font-semibold text-secondary outline-none transition focus:border-primary/50"
              maxLength={500}
            />
          </div>
          <div>
            <label htmlFor="cl-locality" className="text-sm font-bold text-secondary">Locality *</label>
            <input
              id="cl-locality"
              type="text"
              value={form.locality}
              onChange={(e) => update("locality", e.target.value)}
              placeholder="e.g. Koramangala"
              className="mt-1.5 block w-full rounded-2xl border border-line bg-surface px-4 py-3 text-sm font-semibold text-secondary outline-none transition focus:border-primary/50"
            />
          </div>
          <div>
            <label htmlFor="cl-city" className="text-sm font-bold text-secondary">City *</label>
            <select
              id="cl-city"
              value={form.city}
              onChange={(e) => {
                const city = majorCities.find((c) => c.name === e.target.value);
                update("city", e.target.value);
                if (city) update("state", city.state);
              }}
              className="mt-1.5 block w-full rounded-2xl border border-line bg-surface px-4 py-3 text-sm font-semibold text-secondary outline-none transition focus:border-primary/50"
            >
              <option value="">Select city</option>
              {majorCities.map((c) => (
                <option key={c.id} value={c.name}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="cl-state" className="text-sm font-bold text-secondary">State</label>
            <input
              id="cl-state"
              type="text"
              value={form.state}
              readOnly
              className="mt-1.5 block w-full rounded-2xl border border-line bg-surface/50 px-4 py-3 text-sm font-semibold text-secondary/50 outline-none"
            />
          </div>
          <div>
            <label htmlFor="cl-pincode" className="text-sm font-bold text-secondary">Pincode</label>
            <input
              id="cl-pincode"
              type="text"
              value={form.pincode}
              onChange={(e) => update("pincode", e.target.value)}
              placeholder="560034"
              className="mt-1.5 block w-full rounded-2xl border border-line bg-surface px-4 py-3 text-sm font-semibold text-secondary outline-none transition focus:border-primary/50"
              maxLength={6}
            />
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="space-y-4">
        <h2 className="font-display text-lg font-bold text-secondary">Pricing & Availability</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="cl-rent" className="text-sm font-bold text-secondary">Monthly Rent (₹) *</label>
            <input
              id="cl-rent"
              type="number"
              value={form.rentMonthly}
              onChange={(e) => update("rentMonthly", e.target.value)}
              placeholder="8000"
              className="mt-1.5 block w-full rounded-2xl border border-line bg-surface px-4 py-3 text-sm font-semibold text-secondary outline-none transition focus:border-primary/50"
              min={0}
            />
          </div>
          <div>
            <label htmlFor="cl-deposit" className="text-sm font-bold text-secondary">Security Deposit (₹)</label>
            <input
              id="cl-deposit"
              type="number"
              value={form.securityDeposit}
              onChange={(e) => update("securityDeposit", e.target.value)}
              placeholder="10000"
              className="mt-1.5 block w-full rounded-2xl border border-line bg-surface px-4 py-3 text-sm font-semibold text-secondary outline-none transition focus:border-primary/50"
              min={0}
            />
          </div>
          <div>
            <label htmlFor="cl-total" className="text-sm font-bold text-secondary">Total Capacity</label>
            <input
              id="cl-total"
              type="number"
              value={form.totalCapacity}
              onChange={(e) => update("totalCapacity", e.target.value)}
              placeholder="10"
              className="mt-1.5 block w-full rounded-2xl border border-line bg-surface px-4 py-3 text-sm font-semibold text-secondary outline-none transition focus:border-primary/50"
              min={1}
            />
          </div>
          <div>
            <label htmlFor="cl-available" className="text-sm font-bold text-secondary">Available Rooms</label>
            <input
              id="cl-available"
              type="number"
              value={form.availableRooms}
              onChange={(e) => update("availableRooms", e.target.value)}
              placeholder="1"
              className="mt-1.5 block w-full rounded-2xl border border-line bg-surface px-4 py-3 text-sm font-semibold text-secondary outline-none transition focus:border-primary/50"
              min={1}
            />
          </div>
        </div>
        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={form.isNegotiable}
            onChange={(e) => update("isNegotiable", e.target.checked)}
            className="h-5 w-5 rounded-md border-line text-primary focus:ring-primary"
          />
          <span className="text-sm font-bold text-secondary">Rent is negotiable</span>
        </label>
      </section>

      {/* Room details */}
      <section className="space-y-4">
        <h2 className="font-display text-lg font-bold text-secondary">Room Details</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="cl-roomtype" className="text-sm font-bold text-secondary">Room Type</label>
            <select
              id="cl-roomtype"
              value={form.roomType}
              onChange={(e) => update("roomType", e.target.value)}
              className="mt-1.5 block w-full rounded-2xl border border-line bg-surface px-4 py-3 text-sm font-semibold text-secondary outline-none transition focus:border-primary/50"
            >
              <option value="">Select...</option>
              {ROOM_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="cl-furnishing" className="text-sm font-bold text-secondary">Furnishing</label>
            <select
              id="cl-furnishing"
              value={form.furnishing}
              onChange={(e) => update("furnishing", e.target.value)}
              className="mt-1.5 block w-full rounded-2xl border border-line bg-surface px-4 py-3 text-sm font-semibold text-secondary outline-none transition focus:border-primary/50"
            >
              <option value="">Select...</option>
              {FURNISHING_OPTIONS.map((f) => (
                <option key={f.value} value={f.value}>{f.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="cl-floor" className="text-sm font-bold text-secondary">Floor Number</label>
            <input
              id="cl-floor"
              type="number"
              value={form.floorNumber}
              onChange={(e) => update("floorNumber", e.target.value)}
              placeholder="2"
              className="mt-1.5 block w-full rounded-2xl border border-line bg-surface px-4 py-3 text-sm font-semibold text-secondary outline-none transition focus:border-primary/50"
              min={0}
            />
          </div>
          <div>
            <label htmlFor="cl-totalfloors" className="text-sm font-bold text-secondary">Total Floors</label>
            <input
              id="cl-totalfloors"
              type="number"
              value={form.totalFloors}
              onChange={(e) => update("totalFloors", e.target.value)}
              placeholder="4"
              className="mt-1.5 block w-full rounded-2xl border border-line bg-surface px-4 py-3 text-sm font-semibold text-secondary outline-none transition focus:border-primary/50"
              min={1}
            />
          </div>
        </div>
      </section>

      {/* Amenities */}
      <section className="space-y-4">
        <h2 className="font-display text-lg font-bold text-secondary">Amenities</h2>
        <div className="flex flex-wrap gap-2">
          {AMENITY_OPTIONS.map((amenity) => {
            const selected = form.amenities.includes(amenity);
            return (
              <button
                key={amenity}
                type="button"
                onClick={() => toggleAmenity(amenity)}
                className={`rounded-full border px-4 py-2 text-sm font-bold transition ${
                  selected
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-line bg-surface text-secondary/70 hover:border-primary/30"
                }`}
              >
                {selected && <Check className="mr-1 inline h-4 w-4" />}
                {amenity}
              </button>
            );
          })}
        </div>
        <div>
          <label htmlFor="cl-desc" className="text-sm font-bold text-secondary">Description</label>
          <textarea
            id="cl-desc"
            value={form.description}
            onChange={(e) => update("description", e.target.value)}
            placeholder="Describe the property, nearby landmarks, commute options..."
            className="mt-1.5 block w-full rounded-2xl border border-line bg-surface px-4 py-3 text-sm font-semibold text-secondary outline-none transition focus:border-primary/50"
            rows={4}
            maxLength={5000}
          />
        </div>
      </section>

      {/* Submit */}
      <button
        type="submit"
        disabled={saving}
        className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-4 font-bold text-white transition hover:bg-[#e85f2d] disabled:opacity-60"
      >
        {saving ? "Creating listing..." : "Create listing"}
        {!saving && <Plus className="h-5 w-5" />}
      </button>
    </form>
  );
}
```

**Step 2: Create `apps/web/app/listings/new/page.tsx`**

```tsx
"use client";

import { redirect } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { CreateListingForm } from "@/components/listings/CreateListingForm";

export default function NewListingPage() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-8 w-48 animate-pulse rounded bg-surface" />
        <div className="mt-8 h-96 animate-pulse rounded-[20px] bg-surface" />
      </div>
    );
  }

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <p className="text-sm font-bold uppercase tracking-wide text-primary">Listings</p>
      <h1 className="mt-2 font-display text-3xl font-bold text-secondary">Create a listing</h1>
      <p className="mt-3 text-secondary/65">
        Fill in the details below to list your property on NestMate.
      </p>
      <div className="mt-8 rounded-[20px] border border-line bg-white p-6 shadow-soft sm:p-8">
        <CreateListingForm />
      </div>
    </div>
  );
}
```

**Step 3: Run build to verify**

Run: `cd apps/web && npx next build 2>&1 | tail -20`
Expected: Build succeeds, no type errors.

**Step 4: Commit**

```bash
git add apps/web/app/listings/new/ apps/web/components/listings/CreateListingForm.tsx
git commit -m "feat: add landlord listing creation form with Zod validation"
```

---

### Task 7: Wire "Save" button on ListingCard

**Files:**
- Modify: `apps/web/components/listings/ListingCard.tsx`

**Context:** The heart/save button on ListingCard is currently a no-op. We need to wire it to localStorage (same `toggleSaved` function from the dashboard). The heart icon should be filled in red when saved, outline when not.

**Step 1: Modify `apps/web/components/listings/ListingCard.tsx`**

Add import and wire the save button:

```tsx
// Add to imports:
import { useState, useEffect } from "react";
import { getSavedIds, toggleSaved } from "@/components/dashboard/SavedListingsTab";

// Inside the component, add state:
const [isSaved, setIsSaved] = useState(false);

useEffect(() => {
  setIsSaved(getSavedIds().includes(listing.id));
}, [listing.id]);

// Replace the heart button:
<button
  type="button"
  onClick={() => setIsSaved(toggleSaved(listing.id))}
  aria-label={isSaved ? `Remove ${listing.title} from saved` : `Save ${listing.title}`}
  className="absolute right-3 top-3 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-soft transition hover:scale-105"
>
  <Heart
    className={`h-5 w-5 ${isSaved ? "fill-red-500 text-red-500" : "text-secondary"}`}
    aria-hidden="true"
  />
</button>
```

**Step 2: Run build to verify**

Run: `cd apps/web && npx next build 2>&1 | tail -20`
Expected: Build succeeds, no type errors.

**Step 3: Commit**

```bash
git add apps/web/components/listings/ListingCard.tsx
git commit -m "feat: wire save listing heart button to localStorage"
```

---

### Task 8: Full verification

**Step 1: Run typecheck across all packages**

Run: `cd apps/web && npx tsc --noEmit`
Expected: No type errors.

**Step 2: Run lint**

Run: `cd apps/web && npm run lint`
Expected: No warnings/errors (CI uses `--max-warnings 0`).

**Step 3: Run full Turbo build**

Run: `npm run build`
Expected: All 5 packages build successfully.

**Step 4: Manual smoke test checklist**

- [ ] Visit `/login` — see login form, toggle to register
- [ ] Create a "tenant" account — redirected to onboarding (or `/` if skipping)
- [ ] Complete onboarding — redirected to `/`
- [ ] Navbar shows user name, click opens dropdown with "Dashboard" and "Sign out"
- [ ] Visit `/dashboard` — see "Welcome back" with name, tabs functional
- [ ] Save a listing from listing card — heart fills red
- [ ] Visit `/dashboard` saved tab — saved listing appears
- [ ] Sign out — navbar shows "Sign in" again
- [ ] Create a "landlord" account — navbar shows user menu
- [ ] Visit `/listings/new` — see creation form
- [ ] Fill form, submit — see success, redirected to new listing page
- [ ] Mobile: bottom nav shows appropriate items based on auth state

**Step 5: Commit**

```bash
git add -A && git commit -m "chore: Phase 4 final verification and fixes"
```

---

## Post-Execution Notes

- All auth data is in localStorage. To wipe: `localStorage.clear()` in dev tools.
- Phase 5 will swap `lib/auth.ts` + `AuthProvider.tsx` to use real Supabase Auth while keeping the same `useAuth()` interface.
- The ListingCard save button imports from the dashboard component. If the import path causes issues, extract `getSavedIds` / `toggleSaved` to `lib/saved.ts`.
- Onboarding redirect is checked via `isOnboardingDone()` which reads localStorage. Phase 5 should replace this with a `profiles.onboarding_completed` DB column.
- Create listing stores to `localStorage.setItem("nestmate_my_listings")`. Phase 5 should POST to Supabase instead.
