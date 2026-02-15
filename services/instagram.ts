/**
 * Instagram Graph API service.
 * Handles token exchange, page/IG account fetching, and sending messages.
 */

const FACEBOOK_GRAPH = 'https://graph.facebook.com';
const API_VERSION = 'v19.0';

export interface TokenExchangeResult {
  access_token: string;
  token_type: string;
  expires_in?: number;
}

/**
 * Exchange short-lived code for long-lived user access token.
 */
export async function exchangeCodeForToken(
  code: string,
  redirectUri: string,
  appId: string,
  appSecret: string
): Promise<TokenExchangeResult> {
  const params = new URLSearchParams({
    client_id: appId,
    client_secret: appSecret,
    redirect_uri: redirectUri,
    code,
  });
  const res = await fetch(
    `${FACEBOOK_GRAPH}/${API_VERSION}/oauth/access_token?${params}`,
    { method: 'GET' }
  );
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Token exchange failed: ${err}`);
  }
  return res.json();
}

/**
 * Get long-lived page access token and page list for the user.
 */
export async function getPages(accessToken: string): Promise<{
  data: Array<{
    id: string;
    name: string;
    access_token: string;
  }>;
}> {
  const res = await fetch(
    `${FACEBOOK_GRAPH}/${API_VERSION}/me/accounts?fields=id,name,access_token&access_token=${encodeURIComponent(accessToken)}`
  );
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Get pages failed: ${err}`);
  }
  const json = await res.json();
  return json;
}

/**
 * Get Instagram Business Account ID for a Facebook Page.
 */
export async function getInstagramAccountId(
  pageId: string,
  pageAccessToken: string
): Promise<string> {
  const res = await fetch(
    `${FACEBOOK_GRAPH}/${API_VERSION}/${pageId}?fields=instagram_business_account&access_token=${encodeURIComponent(pageAccessToken)}`
  );
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Get IG account failed: ${err}`);
  }
  const json = await res.json();
  const igId = json.instagram_business_account?.id;
  if (!igId) {
    throw new Error('No Instagram Business Account linked to this Page');
  }
  return igId;
}

/**
 * Send a message from the IG account to a recipient (PSID).
 * Used for auto-reply.
 */
export async function sendMessage(
  igAccountId: string,
  pageAccessToken: string,
  recipientId: string,
  message: string
): Promise<{ messaging_type: string; recipient: { id: string }; message: { mid: string } }> {
  const res = await fetch(
    `${FACEBOOK_GRAPH}/${API_VERSION}/${igAccountId}/messages`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        recipient: { id: recipientId },
        message: { text: message },
        messaging_type: 'RESPONSE',
      }),
    }
  );
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Send message failed: ${err}`);
  }
  return res.json();
}

/**
 * Verify webhook subscription (Meta sends GET with hub.mode, hub.verify_token, hub.challenge).
 * Returns the challenge string to echo back when valid.
 */
export function verifyWebhook(
  mode: string,
  token: string,
  verifyToken: string,
  challenge: string
): string | null {
  if (mode === 'subscribe' && token === verifyToken && challenge) {
    return challenge;
  }
  return null;
}
