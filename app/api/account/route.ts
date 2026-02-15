import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

/**
 * GET: Return current user's Instagram account (no access_token in response).
 * PATCH: Toggle bot_enabled.
 */
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { data, error } = await supabase
    .from('instagram_accounts')
    .select('id, user_id, page_id, ig_account_id, username, bot_enabled, created_at')
    .eq('user_id', user.id)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json(data);
}

export async function PATCH(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const botEnabled = body.bot_enabled;
  if (typeof botEnabled !== 'boolean') {
    return NextResponse.json({ error: 'bot_enabled must be boolean' }, { status: 400 });
  }

  const { data, error } = await supabase
    .from('instagram_accounts')
    .update({ bot_enabled: botEnabled, updated_at: new Date().toISOString() })
    .eq('user_id', user.id)
    .select('id, user_id, page_id, ig_account_id, username, bot_enabled, created_at')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json(data);
}
