import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 px-4">
      <div className="text-center max-w-2xl">
        <h1 className="text-4xl font-bold text-slate-900 mb-4">
          Instagram DM Auto Reply Bot
        </h1>
        <p className="text-lg text-slate-600 mb-8">
          Connect your Instagram account and automatically reply to incoming DMs with predefined rules. Built for small businesses.
        </p>
        <div className="flex gap-4 justify-center flex-wrap">
          <Link
            href="/login"
            className="btn-primary"
          >
            Sign in
          </Link>
          <Link
            href="/register"
            className="btn-secondary"
          >
            Create account
          </Link>
        </div>
      </div>
    </div>
  );
}
