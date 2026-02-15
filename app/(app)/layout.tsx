import { Sidebar } from '@/components/Sidebar';

/**
 * Shared layout for dashboard, rules, and settings (sidebar + main content).
 */
export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />
      <main className="pl-64 pt-4 pr-4 pb-8 md:pt-6 md:pr-6">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
