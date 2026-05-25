"use client";

import { useEffect, useState } from "react";
import { LoginForm } from "@/components/auth/LoginForm";
import { RegisterForm } from "@/components/auth/RegisterForm";

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);

  useEffect(() => {
    document.title = isRegister ? "Create account | NestMate" : "Sign in | NestMate";
  }, [isRegister]);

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
