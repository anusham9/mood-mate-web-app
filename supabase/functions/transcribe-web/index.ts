// supabase/functions/transcribe-web/index.ts
import 'jsr:@supabase/functions-js/edge-runtime.d.ts';

// allow your dev origin; use "*" if you don't need cookies
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};

Deno.serve(async (req: Request) => {
  // 1) Preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { voice_asset_id } = await req.json();
    if (!voice_asset_id) {
      return new Response(
        JSON.stringify({ error: 'voice_asset_id required' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // --- your existing logic here ---
    // create supabase client with service role
    const { createClient } = await import('jsr:@supabase/supabase-js');
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    // fetch settings, signed URL, call Whisper, upsert transcription, maybe delete audio...
    // const result = { transcription_id: "...", text: "..." }

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e?.message ?? String(e) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
