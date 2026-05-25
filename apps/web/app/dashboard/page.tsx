"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { DashboardTabs } from "@/components/dashboard/DashboardTabs";
import { useEffect } from "react";

export default function DashboardPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login");
    }
  }, [user, isLoading, router]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-8 w-48 animate-pulse rounded bg-surface" />
        <div className="mt-8 h-64 animate-pulse rounded-[20px] bg-surface" />
      </div>
    );
  }

  if (!user) {
    return null;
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
