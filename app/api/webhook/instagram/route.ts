import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { verifyWebhook, sendMessage } from '@/services/instagram';
import type { MatchType } from '@/types';

/**
 * Instagram (Messenger) webhook endpoint.
 * GET: verification (Meta sends hub.mode=subscribe, hub.verify_token, hub.challenge).
 * POST: receive messages; find user by page_id, match rules, send auto-reply.
 */
export async function GET(request: NextRequest) {
  const mode = request.nextUrl.searchParams.get('hub.mode');
  const token = request.nextUrl.searchParams.get('hub.verify_token');
  const challenge = request.nextUrl.searchParams.get('hub.challenge');
  const verifyToken = process.env.META_WEBHOOK_VERIFY_TOKEN;

  if (!verifyToken) {
    return NextResponse.json({ error: 'Verify token not configured' }, { status: 500 });
  }

  const result = verifyWebhook(mode ?? '', token ?? '', verifyToken, challenge ?? '');
  if (result !== null) {
    return new NextResponse(result, {
      status: 200,
      headers: { 'Content-Type': 'text/plain' },
    });
  }

  return NextResponse.json({ error: 'Verification failed' }, { status: 403 });
}

/**
 * Webhook payload from Meta:
 * { object: 'instagram', entry: [ { id: page_id, messaging: [ { sender: { id }, recipient: { id }, message: { mid, text } } ] } ] }
 */
export async function POST(request: NextRequest) {
  const body = await request.json();

  if (body.object !== 'instagram') {
    return NextResponse.json({ error: 'Invalid object' }, { status: 400 });
  }

  const entries = body.entry as Array<{
    id: string;
    messaging?: Array<{
      sender: { id: string };
      recipient: { id: string };
      message?: { mid: string; text?: string };
      postback?: { payload: string };
    }>;
  }>;

  const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  for (const entry of entries) {
    const pageId = entry.id;
    const messaging = entry.messaging || [];

    const accountRes = await supabaseAdmin
      .from('instagram_accounts')
      .select('user_id, access_token, ig_account_id, bot_enabled')
      .eq('page_id', pageId)
      .single();

    if (accountRes.error || !accountRes.data) {
      continue;
    }

    const { user_id, access_token, ig_account_id: igAccountId, bot_enabled } = accountRes.data;
    if (!bot_enabled) {
      continue;
    }

    const rulesRes = await supabaseAdmin
      .from('rules')
      .select('id, keyword, match_type, reply_text, priority')
      .eq('user_id', user_id)
      .order('priority', { ascending: false });

    const rules = (rulesRes.data || []) as Array<{
      id: string;
      keyword: string;
      match_type: MatchType;
      reply_text: string;
      priority: number;
    }>;

    for (const event of messaging) {
      const senderId = event.sender?.id;
      const messageText = event.message?.text?.trim() ?? '';

      if (!senderId) continue;

      const inserted = await supabaseAdmin.from('messages').insert({
        user_id: user_id,
        sender_id: senderId,
        message_text: messageText,
        replied: false,
      }).select('id').single();

      let replyText: string | null = null;
      const normalizedInput = messageText.toLowerCase();

      for (const rule of rules) {
        const keyword = rule.keyword.toLowerCase();
        const match =
          rule.match_type === 'default'
            ? true
            : rule.match_type === 'exact'
            ? normalizedInput === keyword
            : normalizedInput.includes(keyword);
        if (match) {
          replyText = rule.reply_text;
          break;
        }
      }

      if (replyText) {
        try {
          await sendMessage(igAccountId, access_token, senderId, replyText);
          await supabaseAdmin
            .from('messages')
            .update({ replied: true })
            .eq('id', inserted.data?.id);
        } catch (err) {
          console.error('Send auto-reply failed:', err);
        }
      }
    }
  }

  return NextResponse.json({ ok: true }, { status: 200 });
}
