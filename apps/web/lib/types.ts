export type City = {
  id: number;
  name: string;
  slug: string;
  state: string;
  latitude: number;
  longitude: number;
  listingCount: number;
};

export type Listing = {
  id: string;
  title: string;
  listingType: "pg" | "flat" | "hostel" | "room";
  genderPreference: "male" | "female" | "any";
  locality: string;
  city: string;
  rentMonthly: number;
  roomType: "single" | "double" | "triple" | "dormitory";
  amenities: string[];
  isVerified: boolean;
  // Detail fields
  description: string;
  aiSummary: string;
  images: string[];
  securityDeposit: number;
  furnishing: "fully_furnished" | "semi_furnished" | "unfurnished";
  availableRooms: number;
  totalCapacity: number;
  floorNumber: number;
  totalFloors: number;
  state: string;
  latitude: number;
  longitude: number;
  isFeatured: boolean;
  viewsCount: number;
  address?: string;
  pincode?: string;
  isNegotiable?: boolean;
};

export type Testimonial = {
  name: string;
  context: string;
  quote: string;
};

export type ListingFilters = {
  listingTypes: Listing["listingType"][];
  genderPreferences: Listing["genderPreference"][];
  city: string | null;
  minRent: number | null;
  maxRent: number | null;
  roomTypes: Listing["roomType"][];
  furnishing: Listing["furnishing"][] | null;
  amenities: string[];
};
