'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { DashboardStats } from '@/components/DashboardStats';

interface Account {
  id: string;
  username?: string;
  bot_enabled: boolean;
}

export default function DashboardPage() {
  const [messageCount, setMessageCount] = useState(0);
  const [rulesCount, setRulesCount] = useState(0);
  const [account, setAccount] = useState<Account | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [msgRes, rulesRes, accRes] = await Promise.all([
          fetch('/api/messages/count'),
          fetch('/api/rules'),
          fetch('/api/account'),
        ]);
        if (msgRes.ok) {
          const { count } = await msgRes.json();
          setMessageCount(count);
        }
        if (rulesRes.ok) {
          const rules = await rulesRes.json();
          setRulesCount(Array.isArray(rules) ? rules.length : 0);
        }
        if (accRes.ok) {
          const acc = await accRes.json();
          setAccount(acc);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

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
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="mt-1 text-slate-600">
          Overview of your Instagram DM auto-reply bot.
        </p>
      </div>

      <DashboardStats
        messageCount={messageCount}
        rulesCount={rulesCount}
        connected={!!account}
        botEnabled={account?.bot_enabled ?? false}
      />

      {!account && (
        <div className="card border-primary-200 bg-primary-50/50">
          <h2 className="font-semibold text-slate-900">Connect Instagram</h2>
          <p className="mt-2 text-sm text-slate-600">
            Link your Instagram Business or Creator account to start receiving and auto-replying to DMs.
          </p>
          <Link href="/settings" className="btn-primary mt-4 inline-block">
            Go to Settings
          </Link>
        </div>
      )}

      {account && (
        <div className="card">
          <h2 className="font-semibold text-slate-900">Quick actions</h2>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/rules" className="btn-secondary">
              Manage rules
            </Link>
            <Link href="/settings" className="btn-secondary">
              Account &amp; webhook
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
