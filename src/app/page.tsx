'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? 'Something went wrong.');
        return;
      }

      router.push('/dashboard');
    } catch {
      setError('Unable to connect. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#0d0f18]">
      {/* Left panel */}
      <div className="relative flex-1 flex flex-col justify-between p-10 overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 60% 50% at 30% 55%, rgba(20,120,100,0.25) 0%, transparent 70%)',
          }}
        />

        {/* Logo */}
        <div className="relative flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#5b6af8] flex items-center justify-center shadow-lg">
            <span className="text-white font-bold text-lg leading-none">A</span>
          </div>
          <span className="text-white font-semibold text-lg tracking-wide">AttendPro</span>
        </div>

        {/* Hero */}
        <div className="relative">
          <h1 className="text-5xl font-extrabold text-white leading-tight mb-5">
            Smart attendance,
            <br />
            <span className="text-[#5b8ef8]">beautifully managed.</span>
          </h1>
          <p className="text-gray-400 text-base leading-relaxed max-w-sm">
            Register students, print ID cards, and sync RFID attendance in real
            time — all from one clean dashboard.
          </p>
        </div>

        {/* Stats */}
        <div className="relative flex gap-12">
          {[
            { value: '1,240+', label: 'Students enrolled' },
            { value: '32', label: 'Active classes' },
            { value: '99.9%', label: 'Sync uptime' },
          ].map(({ value, label }) => (
            <div key={label}>
              <div className="text-white font-bold text-2xl">{value}</div>
              <div className="text-gray-500 text-sm mt-0.5">{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel */}
      <div className="w-[480px] bg-[#12141f] flex items-center justify-center px-12 py-16">
        <div className="w-full">
          <h2 className="text-white text-3xl font-bold mb-1">Welcome back</h2>
          <p className="text-gray-400 text-sm mb-8">
            Sign in to manage your classes and ID cards.
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label className="block text-gray-300 text-sm mb-2">Email address</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="4" width="20" height="16" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@school.edu"
                  required
                  className="w-full bg-[#1b1e2e] border border-[#2a2d3e] rounded-lg py-3 pl-10 pr-4 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#5b6af8] transition-colors"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-gray-300 text-sm mb-2">Password</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full bg-[#1b1e2e] border border-[#2a2d3e] rounded-lg py-3 pl-10 pr-4 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#5b6af8] transition-colors"
                />
              </div>
            </div>

            {/* Error message */}
            {error && (
              <p className="text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-2">
                {error}
              </p>
            )}

            {/* Remember me + Forgot password */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <div className="relative">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-4 h-4 rounded border border-[#2a2d3e] bg-[#1b1e2e] peer-checked:bg-[#5b6af8] peer-checked:border-[#5b6af8] transition-colors flex items-center justify-center">
                    {rememberMe && (
                      <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                        <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                  </div>
                </div>
                <span className="text-gray-400 text-sm">Remember me</span>
              </label>
              <a href="#" className="text-[#5b8ef8] text-sm hover:underline">
                Forgot password?
              </a>
            </div>

            {/* Sign in button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#5b6af8] hover:bg-[#4a59e8] disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-lg transition-colors text-sm"
            >
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          {/* Footer */}
          <div className="mt-10 text-center space-y-1">
            <p className="text-gray-600 text-xs">Offline desktop · v1.0.0</p>
            <p className="text-gray-600 text-xs">
              Developed By: <span className="text-[#5b8ef8]">AddsMint.com</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
