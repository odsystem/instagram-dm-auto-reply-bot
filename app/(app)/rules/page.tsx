'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import type { Rule } from '@/types';

export default function RulesPage() {
  const [rules, setRules] = useState<Rule[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRules = async () => {
    const res = await fetch('/api/rules');
    if (res.ok) {
      const data = await res.json();
      setRules(Array.isArray(data) ? data : []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchRules();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this rule?')) return;
    const res = await fetch(`/api/rules/${id}`, { method: 'DELETE' });
    if (res.ok) setRules((prev) => prev.filter((r) => r.id !== id));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Rules</h1>
          <p className="mt-1 text-slate-600">
            Define when and how to auto-reply to DMs. First matching rule wins (higher priority first).
          </p>
        </div>
        <Link href="/rules/new" className="btn-primary inline-flex gap-2">
          <Plus className="h-5 w-5" />
          Add rule
        </Link>
      </div>

      {rules.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-slate-600">No rules yet. Add one to start auto-replying.</p>
          <Link href="/rules/new" className="btn-primary mt-4 inline-block">
            Add your first rule
          </Link>
        </div>
      ) : (
        <ul className="space-y-4">
          {rules.map((rule) => (
            <li key={rule.id} className="card flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium text-slate-900">
                    &quot;{rule.keyword}&quot;
                  </span>
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                    {rule.match_type}
                  </span>
                  <span className="text-xs text-slate-400">priority {rule.priority}</span>
                </div>
                <p className="mt-2 text-sm text-slate-600 line-clamp-2">
                  Reply: {rule.reply_text}
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                <Link
                  href={`/rules/${rule.id}/edit`}
                  className="btn-secondary inline-flex gap-1 px-3 py-2"
                >
                  <Pencil className="h-4 w-4" />
                  Edit
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(rule.id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
