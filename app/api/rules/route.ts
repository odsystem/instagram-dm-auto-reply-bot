import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import type { MatchType } from '@/types';

/**
 * GET: List rules for the current user (ordered by priority desc).
 * POST: Create a new rule.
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
    .from('rules')
    .select('*')
    .eq('user_id', user.id)
    .order('priority', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const { keyword, match_type, reply_text, priority } = body as {
    keyword: string;
    match_type: MatchType;
    reply_text: string;
    priority?: number;
  };

  if (!keyword?.trim() || !reply_text?.trim()) {
    return NextResponse.json(
      { error: 'keyword and reply_text are required' },
      { status: 400 }
    );
  }

  const matchType = match_type ?? 'contains';
  if (!['contains', 'exact', 'default'].includes(matchType)) {
    return NextResponse.json({ error: 'Invalid match_type' }, { status: 400 });
  }

  const { data, error } = await supabase
    .from('rules')
    .insert({
      user_id: user.id,
      keyword: keyword.trim(),
      match_type: matchType,
      reply_text: reply_text.trim(),
      priority: typeof priority === 'number' ? priority : 0,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json(data);
}
