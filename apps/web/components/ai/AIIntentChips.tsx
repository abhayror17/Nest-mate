"use client";

import { X } from "lucide-react";
import type { AIIntent } from "@nestmate/ai";

type AIIntentChipsProps = {
  intent: AIIntent;
  onRemove?: (key: keyof AIIntent) => void;
};

const LABEL_MAP: Record<string, string> = {
  listingType: "Type",
  genderPreference: "Gender",
  city: "City",
  locality: "Locality",
  maxRent: "Max Rent",
  minRent: "Min Rent",
  roomType: "Room",
  furnishing: "Furnishing",
  nearLandmark: "Near",
};

function formatValue(key: string, value: unknown): string {
  if (value === null || value === undefined) return "";
  if (key === "maxRent") return `\u20B9${(value as number).toLocaleString("en-IN")}`;
  if (key === "minRent") return `\u20B9${(value as number).toLocaleString("en-IN")}`;
  if (key === "amenities" && Array.isArray(value)) return value.join(", ");
  if (typeof value === "string") {
    return value
      .replace(/_/g, " ")
      .replace(/\b\w/g, (c: string) => c.toUpperCase());
  }
  return String(value);
}

export function AIIntentChips({ intent, onRemove }: AIIntentChipsProps) {
  const chips = Object.entries(intent).filter(
    ([key, value]) =>
      value !== null &&
      value !== undefined &&
      !(Array.isArray(value) && value.length === 0) &&
      key !== "nearLandmark",
  );

  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2" role="list" aria-label="Parsed search filters">
      {chips.map(([key, value]) => {
        const label = LABEL_MAP[key] ?? key;
        const display = formatValue(key, value);
        if (!display) return null;

        return (
          <span
            key={key}
            className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1.5 text-sm font-semibold text-primary"
            role="listitem"
          >
            <span className="text-primary/70">{label}:</span>
            {display}
            {onRemove ? (
              <button
                type="button"
                onClick={() => onRemove(key as keyof AIIntent)}
                className="ml-0.5 rounded-full p-0.5 transition hover:bg-primary/20"
                aria-label={`Remove ${label} filter`}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </span>
        );
      })}
    </div>
  );
}
