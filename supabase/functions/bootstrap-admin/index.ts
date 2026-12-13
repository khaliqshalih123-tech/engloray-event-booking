import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

/**
 * One-time trusted Admin Bootstrap Edge Function.
 * Never hardcodes credentials! Reads from Supabase Edge Function Secrets:
 *   - SUPABASE_URL
 *   - SUPABASE_SERVICE_ROLE_KEY
 *   - BOOTSTRAP_SECRET        (one-time bearer header token)
 *   - ADMIN_EMAIL             (actual admin email identity for Supabase Auth)
 *   - ADMIN_INITIAL_PASSWORD  (owner-supplied initial password)
 */
Deno.serve(async (req) => {
  if (req.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405 });
  }

  const bootstrapSecret = Deno.env.get('BOOTSTRAP_SECRET');
  const providedSecret = req.headers.get('x-bootstrap-secret');

  if (!bootstrapSecret || providedSecret !== bootstrapSecret) {
    return Response.json({ error: 'Forbidden: Invalid bootstrap secret' }, { status: 403 });
  }

  const adminEmail = Deno.env.get('ADMIN_EMAIL');
  const adminPassword = Deno.env.get('ADMIN_INITIAL_PASSWORD');
  if (!adminEmail || !adminPassword) {
    return Response.json(
      { error: 'ADMIN_EMAIL and ADMIN_INITIAL_PASSWORD secrets must be configured.' },
      { status: 400 }
    );
  }

  const supabaseAdmin = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  );

  // Check if admin username already exists
  const { data: existing } = await supabaseAdmin
    .from('profiles')
    .select('id')
    .eq('username', 'engloray@2026')
    .maybeSingle();

  if (existing) {
    return Response.json({ message: 'Admin account engloray@2026 already bootstrapped.' }, { status: 200 });
  }

  const { data: created, error: authError } = await supabaseAdmin.auth.admin.createUser({
    email: adminEmail,
    password: adminPassword,
    email_confirm: true,
    user_metadata: { full_name: 'ENGLORAY Admin' },
  });

  if (authError || !created.user) {
    return Response.json({ error: authError?.message || 'Failed to create auth user' }, { status: 400 });
  }

  const { error: profileError } = await supabaseAdmin
    .from('profiles')
    .update({
      username: 'engloray@2026',
      role: 'admin',
      must_change_password: true,
    })
    .eq('id', created.user.id);

  if (profileError) {
    return Response.json({ error: profileError.message }, { status: 500 });
  }

  return Response.json({
    success: true,
    message: 'Admin bootstrapped securely. Please rotate the initial password after first login and disable this function.',
    username: 'engloray@2026',
  });
});
