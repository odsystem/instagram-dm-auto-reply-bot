import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import type { MatchType } from '@/types';

/**
 * PATCH: Update a rule (must belong to current user).
 * DELETE: Delete a rule.
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const updates: {
    keyword?: string;
    match_type?: MatchType;
    reply_text?: string;
    priority?: number;
    updated_at: string;
  } = { updated_at: new Date().toISOString() };
  if (body.keyword !== undefined) updates.keyword = body.keyword.trim();
  if (body.match_type !== undefined) {
    if (!['contains', 'exact', 'default'].includes(body.match_type)) {
      return NextResponse.json({ error: 'Invalid match_type' }, { status: 400 });
    }
    updates.match_type = body.match_type;
  }
  if (body.reply_text !== undefined) updates.reply_text = body.reply_text.trim();
  if (typeof body.priority === 'number') updates.priority = body.priority;

  const { data, error } = await supabase
    .from('rules')
    .update(updates)
    .eq('id', id)
    .eq('user_id', user.id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: error.code === 'PGRST116' ? 404 : 500 });
  }
  return NextResponse.json(data);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { error } = await supabase
    .from('rules')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: error.code === 'PGRST116' ? 404 : 500 });
  }
  return NextResponse.json({ success: true });
}
