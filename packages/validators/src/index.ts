/**
 * NestMate shared Zod validators.
 * Shared between frontend and backend via @nestmate/validators package.
 *
 * @module @nestmate/validators
 */

import { z } from "zod";

/* ─────────────────────────── User ───────────────────────────────────── */

export const userTypeSchema = z.enum(["tenant", "landlord"]);

export const occupationSchema = z.enum(["student", "working_professional"]);

export const genderSchema = z.enum(["male", "female", "other"]);

export const profileSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  phone: z.string().optional(),
  avatarUrl: z.string().url().optional(),
  userType: userTypeSchema,
  preferredCity: z.string().optional(),
  occupation: occupationSchema.optional(),
  collegeOrCompany: z.string().optional(),
  gender: genderSchema.optional(),
});

export const registerSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  userType: userTypeSchema,
});

export type ProfileInput = z.infer<typeof profileSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;

/* ─────────────────────────── Listing ────────────────────────────────── */

export const listingTypeSchema = z.enum(["pg", "flat", "hostel", "room"]);

export const roomTypeSchema = z.enum(["single", "double", "triple", "dormitory"]);

export const furnishingSchema = z.enum(["fully_furnished", "semi_furnished", "unfurnished"]);

export const genderPreferenceSchema = z.enum(["male", "female", "any"]);

export const createListingSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().max(5000).optional(),
  listingType: listingTypeSchema,
  genderPreference: genderPreferenceSchema.default("any"),
  address: z.string().min(5, "Address is required"),
  locality: z.string().min(2, "Locality is required"),
  city: z.string().min(2),
  state: z.string().min(2),
  pincode: z.string().regex(/^[0-9]{6}$/, "Pincode must be 6 digits").optional(),
  rentMonthly: z.coerce.number().positive("Rent must be positive"),
  securityDeposit: z.coerce.number().positive().optional(),
  isNegotiable: z.boolean().default(false),
  totalCapacity: z.coerce.number().positive().optional(),
  availableRooms: z.coerce.number().int().positive().default(1),
  roomType: roomTypeSchema.optional(),
  furnishing: furnishingSchema.optional(),
  floorNumber: z.coerce.number().int().nonnegative().optional(),
  totalFloors: z.coerce.number().int().positive().optional(),
  amenities: z.array(z.string()).default([]),
  images: z.array(z.string().url()).default([]),
  thumbnailUrl: z.string().url().optional(),
  isFeatured: z.boolean().default(false),
  latitude: z.string().optional(),
  longitude: z.string().optional(),
});

export type CreateListingInput = z.infer<typeof createListingSchema>;

/* ─────────────────────────── Search ─────────────────────────────────── */

export const searchSchema = z.object({
  query: z.string().max(200).optional(),
  city: z.string().optional(),
  listingType: listingTypeSchema.optional(),
  genderPreference: genderPreferenceSchema.optional(),
  minRent: z.coerce.number().positive().optional(),
  maxRent: z.coerce.number().positive().optional(),
  roomType: roomTypeSchema.optional(),
  amenities: z.array(z.string()).optional(),
  latitude: z.string().optional(),
  longitude: z.string().optional(),
  radiusKm: z.coerce.number().positive().max(50).default(5),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(50).default(12),
  sortBy: z.enum(["newest", "price_asc", "price_desc", "distance"]).default("newest"),
});

export type SearchInput = z.infer<typeof searchSchema>;

/* ─────────────────────────── Geo ────────────────────────────────────── */

export const geoDetectSchema = z.object({
  latitude: z.string(),
  longitude: z.string(),
});

export type GeoDetectInput = z.infer<typeof geoDetectSchema>;

/* ─────────────────────────── Chat ───────────────────────────────────── */

export const chatMessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().min(1, "Message cannot be empty").max(1000, "Message is too long"),
});

export const chatRequestSchema = z.object({
  messages: z.array(chatMessageSchema).min(1).max(20),
  city: z.string().max(80).optional(),
  userType: userTypeSchema.optional(),
});

export type ChatMessage = z.infer<typeof chatMessageSchema>;
export type ChatRequestInput = z.infer<typeof chatRequestSchema>;

/* ─────────────────────────── Saved Listing ──────────────────────────── */

export const saveListingSchema = z.object({
  listingId: z.string().uuid(),
});

export const contactRequestSchema = z.object({
  listingId: z.string().uuid(),
  message: z.string().max(2000).optional(),
});

export type SaveListingInput = z.infer<typeof saveListingSchema>;
export type ContactRequestInput = z.infer<typeof contactRequestSchema>;

/* ─────────────────────────── Review ─────────────────────────────────── */

export const reviewSchema = z.object({
  listingId: z.string().uuid(),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().max(2000).optional(),
});

export type ReviewInput = z.infer<typeof reviewSchema>;

/* ────────────────── AI Intent Parsing ───────────────────────────────── */

export const aiIntentSchema = z.object({
  listingType: listingTypeSchema.nullable(),
  genderPreference: genderPreferenceSchema.nullable(),
  city: z.string().nullable(),
  locality: z.string().nullable(),
  maxRent: z.coerce.number().positive().nullable(),
  minRent: z.coerce.number().positive().nullable(),
  amenities: z.array(z.string()),
  roomType: roomTypeSchema.nullable(),
  furnishing: furnishingSchema.nullable(),
  nearLandmark: z.string().nullable(),
});

export type AIIntentInput = z.infer<typeof aiIntentSchema>;
