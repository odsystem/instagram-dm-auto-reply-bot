import { NextRequest, NextResponse } from 'next/server';

/**
 * Initiates Instagram (Facebook) OAuth.
 * Redirects user to Facebook Login with required scopes for Instagram Messaging.
 */
export async function GET(request: NextRequest) {
  const state = request.nextUrl.searchParams.get('state'); // optional: pass user id or nonce
  const appId = process.env.META_APP_ID;
  const redirectUri = process.env.META_INSTAGRAM_REDIRECT_URI;

  if (!appId || !redirectUri) {
    return NextResponse.json(
      { error: 'Server misconfiguration: META_APP_ID or META_INSTAGRAM_REDIRECT_URI missing' },
      { status: 500 }
    );
  }

  const scopes = [
    'instagram_manage_messages',
    'pages_show_list',
    'pages_read_engagement',
    'pages_manage_metadata',
  ].join(',');

  const url = new URL('https://www.facebook.com/v19.0/dialog/oauth');
  url.searchParams.set('client_id', appId);
  url.searchParams.set('redirect_uri', redirectUri);
  url.searchParams.set('scope', scopes);
  url.searchParams.set('response_type', 'code');
  if (state) url.searchParams.set('state', state);

  return NextResponse.redirect(url.toString());
}
