// supabase/functions/post-entry/index.ts
/// <reference lib="dom" />
import { serve } from "https://deno.land/std/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// allow localhost (change to "*" or add more origins as needed)
const ALLOWED_ORIGIN = "http://localhost:8080";
const corsHeaders = {
  "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
  "Access-Control-Allow-Headers":
    "authorization, content-type, x-client-info, apikey",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

serve(async (req) => {
  // 1) CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    if (req.method !== "POST") {
      return new Response("Method Not Allowed", {
        status: 405,
        headers: corsHeaders,
      });
    }

    const sbUrl = Deno.env.get("SB_URL");
    const sbAnon = Deno.env.get("SB_ANON_KEY");
    if (!sbUrl || !sbAnon) {
      return new Response("Server misconfigured", {
        status: 500,
        headers: corsHeaders,
      });
    }

    const supabase = createClient(sbUrl, sbAnon, {
      global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
    });

    const { data: authData } = await supabase.auth.getUser();
    const user = authData?.user;
    if (!user) return new Response("Unauthorized", { status: 401, headers: corsHeaders });

    const body = await req.json().catch(() => ({}));
    const { mood_score, emoji = null, text_note = null, tags = [] } = body;

    if (typeof mood_score !== "number" || mood_score < 1 || mood_score > 5) {
      return new Response("mood_score must be 1..5", { status: 400, headers: corsHeaders });
    }

    const { data, error } = await supabase
      .from("entry")
      .insert({ user_id: user.id, mood_score, emoji, text_note, tags })
      .select("id, created_at, mood_score, emoji, text_note, tags")
      .single();

    if (error) {
      return new Response(JSON.stringify({ error: error.message }), {
        status: 400,
        headers: { ...corsHeaders, "content-type": "application/json" },
      });
    }

    return new Response(JSON.stringify(data), {
      headers: { ...corsHeaders, "content-type": "application/json" },
    });
  } catch (e) {
    return new Response(String(e), { status: 500, headers: corsHeaders });
  }
});
