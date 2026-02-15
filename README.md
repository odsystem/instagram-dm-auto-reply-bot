# Instagram DM Auto Reply Bot

A SaaS web app for small businesses to connect their Instagram account and automatically reply to incoming DMs with predefined rules.

## Tech stack

- **Next.js 14** (App Router)
- **TypeScript**
- **TailwindCSS**
- **Supabase** (Auth + Database)
- **Instagram Graph API** (Meta)
- **Vercel** (deployment)

## Project structure

```
/app
  (app)/           # Dashboard route group (sidebar layout)
    dashboard/
    rules/
    settings/
  api/             # API routes (auth, webhook, rules, account)
  login/
  register/
/components
/lib/supabase      # Supabase client (browser + server)
/hooks
/types
/services          # Instagram Graph API logic
/supabase/migrations  # SQL schema
```

## Setup

### 1. Clone and install

```bash
cd instagram
npm install
```

### 2. Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. In **Settings → API** copy:
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - anon public key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - service_role key → `SUPABASE_SERVICE_ROLE_KEY` (keep secret; server-only)
3. Run the initial schema in **SQL Editor**:
   - Open `supabase/migrations/001_initial_schema.sql`
   - Paste and run it in the Supabase SQL Editor

### 3. Meta Developer App (Instagram)

1. Go to [developers.facebook.com](https://developers.facebook.com) and create an app (e.g. “Business”).
2. Add **Instagram** product to the app.
3. Under **Instagram → Basic Display** or **Instagram Graph API**:
   - Use **Instagram Graph API** for messaging.
4. **Facebook Login → Settings**:
   - Valid OAuth Redirect URIs: `https://your-domain.com/api/auth/instagram/callback`  
     (for local: `http://localhost:3000/api/auth/instagram/callback`)
5. **App Review**: request permissions:
   - `instagram_manage_messages`
   - `pages_show_list`
   - `pages_read_engagement`
   - `pages_manage_metadata`
6. Copy **App ID** and **App Secret** → `META_APP_ID`, `META_APP_SECRET`.
7. Set redirect URI:
   - Production: `META_INSTAGRAM_REDIRECT_URI=https://your-domain.com/api/auth/instagram/callback`
   - Local: `META_INSTAGRAM_REDIRECT_URI=http://localhost:3000/api/auth/instagram/callback`

### 4. Webhook (Instagram messaging)

1. In your Meta app: **Instagram → Configuration** (or **Webhooks**).
2. **Callback URL**:  
   `https://your-domain.com/api/webhook/instagram`  
   (must be HTTPS in production).
3. **Verify Token**: choose a random secret string and set the same value in `.env` as `META_WEBHOOK_VERIFY_TOKEN`.
4. Subscribe to **messages** (and optionally **messaging_postbacks** if you use quick replies).
5. Meta will send a GET request to your callback URL with `hub.mode=subscribe`, `hub.verify_token`, `hub.challenge`. The app responds with the challenge to verify.

### 5. Environment variables

Copy `env.example` to `.env.local` and fill in:

```bash
cp env.example .env.local
```

Required:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `META_APP_ID`
- `META_APP_SECRET`
- `META_INSTAGRAM_REDIRECT_URI`
- `META_WEBHOOK_VERIFY_TOKEN`

## Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

1. Register / log in (Supabase email auth).
2. Go to **Settings** and click **Connect Instagram** (redirects to Facebook OAuth).
3. After connecting, create **Rules** (e.g. keyword “fiyat” → reply “Fiyat listemiz: link”).
4. Ensure the webhook URL is configured in the Meta app and subscribed to **messages**.

## How the webhook works

1. **Verification (GET)**  
   Meta sends: `hub.mode=subscribe`, `hub.verify_token`, `hub.challenge`.  
   The app checks `hub.verify_token` against `META_WEBHOOK_VERIFY_TOKEN` and responds with `hub.challenge`.

2. **Incoming message (POST)**  
   When someone sends a DM to your Instagram account, Meta POSTs a payload to `/api/webhook/instagram`:
   - `entry[].id` = Facebook Page ID.
   - `entry[].messaging[]` = sender id, message text, etc.

3. **App logic**  
   - Find `instagram_accounts` by `page_id`.
   - If `bot_enabled`, load `rules` for that user (ordered by priority).
   - For each message, find the first matching rule (contains / exact / default).
   - Send reply via `POST https://graph.facebook.com/v19.0/{ig_account_id}/messages`.
   - Store the message in `messages` and mark `replied` if a reply was sent.

## Deploy (Vercel)

1. Push the repo to GitHub and import the project in [Vercel](https://vercel.com).
2. Add all environment variables in **Project → Settings → Environment Variables**.
3. Set `META_INSTAGRAM_REDIRECT_URI` to `https://your-vercel-domain.vercel.app/api/auth/instagram/callback`.
4. In the Meta app, set the webhook URL to `https://your-vercel-domain.vercel.app/api/webhook/instagram` and complete verification.
5. Deploy; the app will run with the same behavior as locally.

## Database schema (summary)

- **users** – id, email, created_at (synced from Supabase Auth).
- **instagram_accounts** – user_id, access_token, page_id, ig_account_id, username, bot_enabled.
- **rules** – user_id, keyword, match_type (contains | exact | default), reply_text, priority.
- **messages** – user_id, sender_id, message_text, replied, created_at.

## License

MIT.
