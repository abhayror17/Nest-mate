import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { CreateListingForm } from "@/components/listings/CreateListingForm";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "List your property",
};

export default function CreateListingPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/listings"
        className="inline-flex items-center gap-2 text-sm font-bold text-secondary/70 hover:text-secondary"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to listings
      </Link>
      <h1 className="mt-4 font-display text-3xl font-bold text-secondary">
        List your property
      </h1>
      <p className="mt-2 text-secondary/70">
        Fill in the details below to list your PG, flat, hostel, or room on NestMate.
      </p>
      <div className="mt-8">
        <CreateListingForm />
      </div>
    </div>
  );
}
