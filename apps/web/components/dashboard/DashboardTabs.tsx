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

  const myListings = sampleListings.slice(0, 2);

  return (
    <div>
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
