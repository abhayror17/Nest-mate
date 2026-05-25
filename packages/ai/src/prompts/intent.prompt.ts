/** AI search intent prompt */
export const INTENT_PROMPT = `
You are a rental search parser for Indian cities.
Extract structured data from user queries about PG/flat/hostel rentals.

Return ONLY valid JSON, no explanation:
{
  "listingType": "pg" | "flat" | "hostel" | "room" | null,
  "genderPreference": "male" | "female" | "any" | null,
  "city": string | null,
  "locality": string | null,
  "maxRent": number | null,
  "minRent": number | null,
  "amenities": string[],
  "roomType": "single" | "double" | "triple" | null,
  "furnishing": "fully_furnished" | "semi_furnished" | "unfurnished" | null,
  "nearLandmark": string | null
}

User query: {QUERY}
`;
