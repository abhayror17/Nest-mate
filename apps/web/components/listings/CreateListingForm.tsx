"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createListingSchema } from "@nestmate/validators";
import { majorCities } from "@/lib/mockData";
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

    const vals = parsed.data;
    const cityMatch = majorCities.find((c) => c.name === vals.city);
    const newListing: Listing = {
      id: `listing-${Date.now()}`,
      title: vals.title,
      listingType: vals.listingType,
      genderPreference: vals.genderPreference,
      locality: vals.locality,
      city: vals.city,
      state: vals.state,
      rentMonthly: vals.rentMonthly,
      description: vals.description ?? "",
      isVerified: false,
      aiSummary: "Newly listed property on NestMate.",
      images: [],
      securityDeposit: vals.securityDeposit ?? 0,
      roomType: vals.roomType ?? "single",
      furnishing: vals.furnishing ?? "semi_furnished",
      availableRooms: vals.availableRooms,
      totalCapacity: vals.totalCapacity ?? 0,
      floorNumber: vals.floorNumber ?? 0,
      totalFloors: vals.totalFloors ?? 0,
      amenities: vals.amenities,
      latitude: cityMatch?.latitude ?? 12.9716,
      longitude: cityMatch?.longitude ?? 77.5946,
      address: vals.address ?? "",
      pincode: vals.pincode ?? "",
      isNegotiable: form.isNegotiable,
      isFeatured: false,
      viewsCount: 0,
    };

    try {
      const stored = JSON.parse(localStorage.getItem("nestmate_my_listings") ?? "[]");
      stored.push(newListing);
      localStorage.setItem("nestmate_my_listings", JSON.stringify(stored));
    } catch {
      setErrors(["Unable to save listing. Please try again."]);
      setSaving(false);
      return;
    }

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
