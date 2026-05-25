import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.23.8/mod.ts";

const requestSchema = z.object({
  latitude: z.number(),
  longitude: z.number(),
  radiusKm: z.number().positive().max(50).default(5),
  listingType: z.enum(["pg", "flat", "hostel", "room"]).optional(),
  genderPreference: z.enum(["male", "female", "any"]).optional(),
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
    const { latitude, longitude, radiusKm, listingType, genderPreference } = parsed;
    const radiusMeters = radiusKm * 1000;

    let query = supabaseAdmin
      .from("listings")
      .select(`*`, { count: "exact" })
      .eq("is_active", true)
      .filter("geo_location", "st_dwithin", `POINT(${longitude} ${latitude})::geography, ${radiusMeters}`)
      .order("created_at", { ascending: false });

    if (listingType) query = query.eq("listing_type", listingType);
    if (genderPreference) query = query.eq("gender_preference", genderPreference);

    const { data, error, count } = await query;

    if (error) {
      return new Response(JSON.stringify({ error: error.message }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(
      JSON.stringify({
        data: data ?? [],
        total: count ?? 0,
      }),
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
