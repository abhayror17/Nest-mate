"use client";

import { MessageSquareText } from "lucide-react";

type ContactRequest = {
  id: string;
  listingTitle: string;
  status: "pending" | "responded";
  date: string;
};

const SAMPLE_REQUESTS: ContactRequest[] = [
  { id: "req-1", listingTitle: "Koramangala Comfort PG", status: "pending", date: "2026-05-24" },
  { id: "req-2", listingTitle: "Hinjewadi Tech Stay", status: "responded", date: "2026-05-22" },
];

export function ContactRequestsTab({ requests = SAMPLE_REQUESTS }: { requests?: ContactRequest[] }) {
  if (requests.length === 0) {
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
      {requests.map((req) => (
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
