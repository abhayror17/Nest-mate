import { NextRequest, NextResponse } from "next/server";
import { searchSchema } from "@nestmate/validators";
import { parseIntent, complete } from "@nestmate/ai";
import { sampleListings } from "@/lib/mockData";
import { checkRateLimit, getClientKey } from "@/lib/rateLimit";
import type { Listing } from "@/lib/types";
import type { AIIntentInput } from "@nestmate/validators";

function filterByIntent(listings: Listing[], intent: Partial<AIIntentInput>): Listing[] {
  return listings.filter((l) => {
    // listingType filter
    if (intent.listingType && l.listingType !== intent.listingType) return false;

    // genderPreference filter
    if (intent.genderPreference && intent.genderPreference !== "any") {
      if (l.genderPreference !== intent.genderPreference && l.genderPreference !== "any") return false;
    }

    // city filter
    if (intent.city) {
      const cityLower = intent.city.toLowerCase();
      if (!l.city.toLowerCase().includes(cityLower)) return false;
    }

    // locality filter
    if (intent.locality) {
      const locLower = intent.locality.toLowerCase();
      if (!l.locality.toLowerCase().includes(locLower)) return false;
    }

    // rent range
    if (intent.maxRent && l.rentMonthly > intent.maxRent) return false;
    if (intent.minRent && l.rentMonthly < intent.minRent) return false;

    // roomType
    if (intent.roomType && l.roomType !== intent.roomType) return false;

    // furnishing
    if (intent.furnishing && l.furnishing !== intent.furnishing) return false;

    // amenities (match at least one requested amenity)
    if (intent.amenities?.length) {
      const hasAny = intent.amenities.some(
        (a: string) => l.amenities.includes(a) || l.amenities.some((la) => la.toLowerCase().includes(a.toLowerCase()))
      );
      if (!hasAny) return false;
    }

    return true;
  });
}

export async function POST(request: NextRequest) {
  try {
    // Rate limit: max 10 requests / min per client
    const clientKey = getClientKey(request);
    const rateLimit = await checkRateLimit(`search:${clientKey}`);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: rateLimit.message },
        { status: rateLimit.status },
      );
    }

    const body = await request.json();
    const parsed = searchSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid search request", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const query = parsed.data.query ?? "";
    if (!query.trim()) {
      return NextResponse.json({ error: "Search query is required" }, { status: 400 });
    }

    // 1. Parse intent via Groq
    const intent = await parseIntent(query);

    // 2. Filter mock listings by intent
    const filtered = filterByIntent(sampleListings, intent);

    // 3. Generate AI explanation via Claude
    const resultCount = filtered.length;
    const explanationPrompt = `The user searched: "${query}". Found ${resultCount} result(s). Provide a 1-sentence friendly summary of what these results represent for a student or IT professional looking for housing in India.`;
    const aiExplanation = await complete(
      "You are a friendly rental assistant for NestMate, a platform for students and IT professionals in India.",
      explanationPrompt,
    );

    return NextResponse.json({
      query,
      parsedIntent: intent,
      aiExplanation,
      listings: filtered,
    });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error("AI search error:", error);
    return NextResponse.json(
      { error: "AI search failed. Please try again." },
      { status: 500 },
    );
  }
}
