'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import type { MatchType } from '@/types';

export default function EditRulePage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const [keyword, setKeyword] = useState('');
  const [matchType, setMatchType] = useState<MatchType>('contains');
  const [replyText, setReplyText] = useState('');
  const [priority, setPriority] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    const fetchRule = async () => {
      const res = await fetch('/api/rules');
      if (!res.ok) {
        setFetching(false);
        return;
      }
      const rules = await res.json();
      const rule = Array.isArray(rules) ? rules.find((r: { id: string }) => r.id === id) : null;
      if (rule) {
        setKeyword(rule.keyword);
        setMatchType(rule.match_type);
        setReplyText(rule.reply_text);
        setPriority(rule.priority ?? 0);
      }
      setFetching(false);
    };
    fetchRule();
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await fetch(`/api/rules/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        keyword: keyword.trim(),
        match_type: matchType,
        reply_text: replyText.trim(),
        priority,
      }),
    });
    setLoading(false);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || 'Failed to update rule');
      return;
    }
    router.push('/rules');
    router.refresh();
  };

  if (fetching) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <Link href="/rules" className="text-sm text-slate-600 hover:text-slate-900">
          ← Back to rules
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">Edit rule</h1>
      </div>

      <form onSubmit={handleSubmit} className="card max-w-xl space-y-6">
        {error && (
          <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>
        )}
        <div>
          <label htmlFor="keyword" className="block text-sm font-medium text-slate-700 mb-1">
            Keyword or phrase
          </label>
          <input
            id="keyword"
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            className="input"
            required
          />
        </div>
        <div>
          <label htmlFor="match_type" className="block text-sm font-medium text-slate-700 mb-1">
            Match type
          </label>
          <select
            id="match_type"
            value={matchType}
            onChange={(e) => setMatchType(e.target.value as MatchType)}
            className="input"
          >
            <option value="contains">Contains keyword</option>
            <option value="exact">Exact match</option>
            <option value="default">Default (fallback)</option>
          </select>
        </div>
        <div>
          <label htmlFor="reply_text" className="block text-sm font-medium text-slate-700 mb-1">
            Reply text
          </label>
          <textarea
            id="reply_text"
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            className="input min-h-[100px]"
            required
            rows={4}
          />
        </div>
        <div>
          <label htmlFor="priority" className="block text-sm font-medium text-slate-700 mb-1">
            Priority
          </label>
          <input
            id="priority"
            type="number"
            value={priority}
            onChange={(e) => setPriority(Number(e.target.value))}
            className="input w-32"
          />
        </div>
        <div className="flex gap-3">
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Saving...' : 'Save'}
          </button>
          <Link href="/rules" className="btn-secondary">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
