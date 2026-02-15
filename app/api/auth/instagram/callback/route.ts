import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import {
  exchangeCodeForToken,
  getPages,
  getInstagramAccountId,
} from '@/services/instagram';

/**
 * OAuth callback: exchange code for token, get page + IG account, store in DB.
 * Expects state to be the user's Supabase auth id (optional; we get user from session).
 */
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code');
  const errorParam = request.nextUrl.searchParams.get('error');

  if (errorParam) {
    return NextResponse.redirect(
      new URL(
        `/settings?error=${encodeURIComponent(errorParam + ': ' + request.nextUrl.searchParams.get('error_description') || '')}`,
        request.url
      )
    );
  }

  if (!code) {
    return NextResponse.redirect(new URL('/settings?error=missing_code', request.url));
  }

  const appId = process.env.META_APP_ID;
  const appSecret = process.env.META_APP_SECRET;
  const redirectUri = process.env.META_INSTAGRAM_REDIRECT_URI;

  if (!appId || !appSecret || !redirectUri) {
    return NextResponse.redirect(new URL('/settings?error=server_config', request.url));
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.redirect(new URL('/login?redirect=/settings', request.url));
  }

  try {
    const tokenResult = await exchangeCodeForToken(
      code,
      redirectUri,
      appId,
      appSecret
    );
    const userAccessToken = tokenResult.access_token;

    const pagesData = await getPages(userAccessToken);
    const pages = pagesData.data || [];
    if (pages.length === 0) {
      return NextResponse.redirect(
        new URL('/settings?error=no_pages', request.url)
      );
    }

    // Use first page; in a full app you might let user pick.
    const page = pages[0];
    const igAccountId = await getInstagramAccountId(page.id, page.access_token);

    const { error: upsertError } = await supabase.from('instagram_accounts').upsert(
      {
        user_id: user.id,
        access_token: page.access_token,
        page_id: page.id,
        ig_account_id: igAccountId,
        username: page.name ?? undefined,
        bot_enabled: true,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' }
    );

    if (upsertError) {
      console.error('DB upsert instagram_accounts:', upsertError);
      return NextResponse.redirect(new URL('/settings?error=db', request.url));
    }

    return NextResponse.redirect(new URL('/settings?connected=1', request.url));
  } catch (err) {
    console.error('Instagram callback error:', err);
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.redirect(
      new URL(`/settings?error=${encodeURIComponent(message)}`, request.url)
    );
  }
}
