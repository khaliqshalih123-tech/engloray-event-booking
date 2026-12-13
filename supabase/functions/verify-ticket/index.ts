import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': Deno.env.get('ALLOWED_ORIGIN') || '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return Response.json({ error: 'Unauthorized' }, { status: 401, headers: corsHeaders });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const { code_or_token, mark_used = true } = await req.json();
    if (!code_or_token || typeof code_or_token !== 'string') {
      return Response.json({ error: 'Booking code or QR token required.' }, { status: 400, headers: corsHeaders });
    }

    const { data, error } = await supabase.rpc('verify_ticket_atomic', {
      p_code_or_token: code_or_token.trim(),
      p_mark_used: Boolean(mark_used),
    });

    if (error) {
      const status = error.message.includes('Unauthorized') ? 403 : 400;
      return Response.json({ error: error.message }, { status, headers: corsHeaders });
    }

    return Response.json({ success: true, result: data }, { status: 200, headers: corsHeaders });
  } catch (err) {
    return Response.json({ error: err.message || 'Server error' }, { status: 500, headers: corsHeaders });
  }
});
