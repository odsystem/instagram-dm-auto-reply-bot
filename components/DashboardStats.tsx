'use client';

import { MessageCircle, ListOrdered, Instagram } from 'lucide-react';

interface DashboardStatsProps {
  messageCount: number;
  rulesCount: number;
  connected: boolean;
  botEnabled: boolean;
}

export function DashboardStats({
  messageCount,
  rulesCount,
  connected,
  botEnabled,
}: DashboardStatsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div className="card">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-primary-100 p-3">
            <MessageCircle className="h-6 w-6 text-primary-600" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Total messages</p>
            <p className="text-2xl font-semibold text-slate-900">{messageCount}</p>
          </div>
        </div>
      </div>
      <div className="card">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-slate-100 p-3">
            <ListOrdered className="h-6 w-6 text-slate-600" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Rules</p>
            <p className="text-2xl font-semibold text-slate-900">{rulesCount}</p>
          </div>
        </div>
      </div>
      <div className="card">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-pink-100 p-3">
            <Instagram className="h-6 w-6 text-pink-600" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Instagram</p>
            <p className="text-lg font-semibold text-slate-900">
              {connected ? 'Connected' : 'Not connected'}
            </p>
          </div>
        </div>
      </div>
      <div className="card">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-emerald-100 p-3">
            <span className="text-2xl">🤖</span>
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Bot</p>
            <p className="text-lg font-semibold text-slate-900">
              {botEnabled ? 'On' : 'Off'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
