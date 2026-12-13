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
      return Response.json({ error: 'Missing Authorization header' }, { status: 401, headers: corsHeaders });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const { event_id, ticket_quantity } = await req.json();
    if (!event_id || !Number.isInteger(ticket_quantity) || ticket_quantity < 1 || ticket_quantity > 10) {
      return Response.json(
        { error: 'Valid event_id and ticket_quantity (1–10) are required.' },
        { status: 400, headers: corsHeaders }
      );
    }

    const { data, error } = await supabase.rpc('create_booking_atomic', {
      p_event_id: event_id,
      p_ticket_quantity: ticket_quantity,
    });

    if (error) {
      return Response.json({ error: error.message }, { status: 400, headers: corsHeaders });
    }

    return Response.json({ success: true, booking: data }, { status: 201, headers: corsHeaders });
  } catch (err) {
    return Response.json({ error: err.message || 'Server error' }, { status: 500, headers: corsHeaders });
  }
});
