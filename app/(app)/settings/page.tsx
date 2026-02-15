'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Instagram, Link2, ToggleLeft } from 'lucide-react';

interface Account {
  id: string;
  page_id: string;
  ig_account_id: string;
  username?: string;
  bot_enabled: boolean;
}

function SettingsContent() {
  const searchParams = useSearchParams();
  const [account, setAccount] = useState<Account | null>(null);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    const err = searchParams.get('error');
    const connected = searchParams.get('connected');
    if (err) setMessage({ type: 'error', text: err });
    if (connected === '1') setMessage({ type: 'success', text: 'Instagram connected successfully.' });
  }, [searchParams]);

  useEffect(() => {
    const fetchAccount = async () => {
      const res = await fetch('/api/account');
      if (res.ok) {
        const data = await res.json();
        setAccount(data);
      }
      setLoading(false);
    };
    fetchAccount();
  }, []);

  const handleConnect = () => {
    window.location.href = '/api/auth/instagram';
  };

  const handleToggleBot = async () => {
    if (!account) return;
    setToggling(true);
    const res = await fetch('/api/account', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bot_enabled: !account.bot_enabled }),
    });
    setToggling(false);
    if (res.ok) {
      const data = await res.json();
      setAccount(data);
      setMessage({ type: 'success', text: data.bot_enabled ? 'Bot turned on.' : 'Bot turned off.' });
    }
  };

  const webhookUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/api/webhook/instagram`
      : 'https://your-domain.com/api/webhook/instagram';

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
        <p className="mt-1 text-slate-600">
          Connect Instagram and configure the webhook for receiving DMs.
        </p>
      </div>

      {message && (
        <div
          className={`rounded-lg p-3 text-sm ${
            message.type === 'success' ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-700'
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="card">
        <h2 className="flex items-center gap-2 font-semibold text-slate-900">
          <Instagram className="h-5 w-5" />
          Instagram account
        </h2>
        {account ? (
          <div className="mt-4 space-y-4">
            <p className="text-sm text-slate-600">
              Connected: {account.username || account.ig_account_id}
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={handleToggleBot}
                disabled={toggling}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                <ToggleLeft className="h-5 w-5" />
                Bot: {account.bot_enabled ? 'On' : 'Off'}
              </button>
            </div>
            <p className="text-xs text-slate-500">
              Reconnect by visiting the connect URL again (token will be updated).
            </p>
          </div>
        ) : (
          <div className="mt-4">
            <p className="text-sm text-slate-600 mb-4">
              Connect your Instagram Business or Creator account to receive and reply to DMs.
            </p>
            <button type="button" onClick={handleConnect} className="btn-primary inline-flex gap-2">
              <Instagram className="h-5 w-5" />
              Connect Instagram
            </button>
          </div>
        )}
      </div>

      <div className="card">
        <h2 className="flex items-center gap-2 font-semibold text-slate-900">
          <Link2 className="h-5 w-5" />
          Webhook URL
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Use this URL in your Meta App (Facebook Developer) under Instagram &gt; Webhooks. Subscribe to <strong>messages</strong>.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <code className="block rounded bg-slate-100 px-3 py-2 text-sm text-slate-800 break-all">
            {webhookUrl}
          </code>
        </div>
        <p className="mt-3 text-xs text-slate-500">
          Set the same value as <code>META_WEBHOOK_VERIFY_TOKEN</code> in your app when Meta asks for the verify token.
        </p>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center py-24">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-600 border-t-transparent" />
        </div>
      }
    >
      <SettingsContent />
    </Suspense>
  );
}
