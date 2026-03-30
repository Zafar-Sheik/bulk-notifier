'use client';

import { useFCM } from '@/lib/fcm-client';

export default function Home() {
  const { token, registered, error, requestPermission } = useFCM();

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-[var(--card)] rounded-lg p-8 shadow-lg">
        <h1 className="text-2xl font-bold text-center mb-6">Bulk Notifier</h1>
        
        <p className="text-[var(--muted)] text-center mb-6">
          Subscribe to receive push notifications from the admin
        </p>

        {error && (
          <div className="bg-red-500/20 border border-red-500 text-red-400 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {registered && (
          <div className="bg-green-500/20 border border-green-500 text-green-400 px-4 py-3 rounded mb-4">
            Successfully subscribed to notifications!
          </div>
        )}

        {!registered && !error && (
          <button
            onClick={requestPermission}
            className="w-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white font-semibold py-3 px-6 rounded transition-colors cursor-pointer"
          >
            Subscribe to Notifications
          </button>
        )}

        {token && (
          <div className="mt-4 text-xs text-[var(--muted)] break-all">
            Token: {token.substring(0, 50)}...
          </div>
        )}
      </div>
    </div>
  );
}
