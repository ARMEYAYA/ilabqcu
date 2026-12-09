import React, { useState } from 'react';
import { AlertCircle, Lock, Monitor, User } from 'lucide-react';
import TerminalBadge from '../components/TerminalBadge';
import { useMessaging } from '../store/messagingContext';

export default function LoginPage() {
  const { terminalId, terminalLoading, signIn } = useMessaging();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!username.trim() || !password) {
      setError('Please enter your username and password.');
      return;
    }

    setSubmitting(true);
    try {
      await signIn(username.trim(), password);
    } catch (err) {
      setError(err.message || 'Unable to sign in. Please verify your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      {/* Top Bar consistent with QCUADMIN, keeping PC Name visible before login */}
      <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img
            src="/qcu-logo.webp"
            alt="QCU Logo"
            className="w-8 h-8 rounded-full object-cover shrink-0"
          />
          <span className="text-lg font-bold tracking-tight text-slate-900">QCU</span>
          <span className="hidden sm:inline-block text-slate-300">|</span>
          <span className="hidden sm:inline-block text-sm font-medium text-slate-500">
            Terminal Messaging System
          </span>
        </div>

        <div className="flex items-center gap-2.5" data-testid="login-header-terminal">
          <span className="text-xs font-medium text-slate-500 uppercase tracking-wider hidden sm:inline">
            Assigned PC
          </span>
          <TerminalBadge
            terminalId={terminalLoading ? 'Detecting...' : terminalId}
            size="lg"
            showIcon
          />
        </div>
      </header>

      {/* Main Centered Login Card */}
      <main className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md space-y-4">
          {/* Prominent Computer Terminal Identity Banner (for IT personnel before login) */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shrink-0">
                <Monitor size={22} />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Terminal Computer
                </p>
                <p
                  className="text-2xl font-bold tracking-tight text-slate-900 leading-tight"
                  data-testid="login-terminal-name"
                >
                  {terminalLoading ? 'Identifying...' : terminalId}
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Ready
            </span>
          </div>

          {/* Login Form Card */}
          <div className="bg-white border border-slate-200 rounded-xl p-7 shadow-sm">
            <div className="mb-6">
              <h1 className="text-xl font-bold text-slate-900">Sign in to Messaging</h1>
              <p className="text-sm text-slate-500 mt-1">
                Log in to send and receive messages from <span className="font-semibold text-slate-700">{terminalId}</span>.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
              >
                <AlertCircle size={17} className="shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="username" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Username
                </label>
                <div className="relative">
                  <User
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                  />
                  <input
                    id="username"
                    type="text"
                    autoComplete="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter username or email"
                    className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/15"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                  />
                  <input
                    id="password"
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/15"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-60 transition-colors"
              >
                {submitting ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

          </div>
        </div>
      </main>
    </div>
  );
}
