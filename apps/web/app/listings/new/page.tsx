"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { CreateListingForm } from "@/components/listings/CreateListingForm";
import { useEffect } from "react";

export default function NewListingPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login");
    }
  }, [user, isLoading, router]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-8 w-48 animate-pulse rounded bg-surface" />
        <div className="mt-8 h-96 animate-pulse rounded-[20px] bg-surface" />
      </div>
    );
  }

  if (!user) {
    return null;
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
