import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.23.8/mod.ts";

const requestSchema = z.object({
  query: z.string().optional(),
  city: z.string().optional(),
  listingType: z.enum(["pg", "flat", "hostel", "room"]).optional(),
  maxRent: z.number().positive().optional(),
  minRent: z.number().positive().optional(),
  amenities: z.array(z.string()).optional(),
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(50).default(12),
});

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const supabaseAdmin = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
  );

  try {
    const body = await req.json();
    const parsed = requestSchema.parse(body);
    const { query, city, listingType, maxRent, minRent, amenities, page, limit } = parsed;

    let dbQuery = supabaseAdmin
      .from("listings")
      .select("*", { count: "exact" })
      .eq("is_active", true)
      .range((page - 1) * limit, page * limit - 1)
      .order("created_at", { ascending: false });

    if (listingType) dbQuery = dbQuery.eq("listing_type", listingType);
    if (maxRent) dbQuery = dbQuery.lte("rent_monthly", maxRent);
    if (minRent) dbQuery = dbQuery.gte("rent_monthly", minRent);
    if (city) dbQuery = dbQuery.eq("city", city);
    if (amenities?.length) dbQuery = dbQuery.overlaps("amenities", amenities);

    const { data, error, count } = await dbQuery;

    if (error) {
      return new Response(JSON.stringify({ error: error.message }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(
      JSON.stringify({ data: data ?? [], total: count ?? 0 }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    if (err instanceof z.ZodError) {
      return new Response(JSON.stringify({ error: "invalid input", details: err.issues }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
