'use client';

import { useState } from 'react';

interface SettingsFormProps {
  startTime: string;
  lateCutoff: string;
  endTime: string;
}

export default function SettingsForm(initial: SettingsFormProps) {
  const [startTime, setStartTime] = useState(initial.startTime);
  const [lateCutoff, setLateCutoff] = useState(initial.lateCutoff);
  const [endTime, setEndTime] = useState(initial.endTime);
  const [message, setMessage] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      const res = await fetch('/api/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ startTime, lateCutoff, endTime }),
      });
      const data = await res.json();

      if (!res.ok) {
        setMessage({ type: 'error', text: data.error ?? 'Something went wrong.' });
        return;
      }
      setMessage({ type: 'ok', text: 'School timings saved.' });
    } catch {
      setMessage({ type: 'error', text: 'Unable to connect. Please try again.' });
    } finally {
      setSaving(false);
    }
  };

  const fields = [
    {
      label: 'School start time', value: startTime, set: setStartTime,
      hint: 'When the school day officially begins.',
    },
    {
      label: 'Late cutoff', value: lateCutoff, set: setLateCutoff,
      hint: 'Check-ins after this time are marked Late.',
    },
    {
      label: 'School end time', value: endTime, set: setEndTime,
      hint: 'Check-outs before this are Left early; no tap by this time = Absent.',
    },
  ];

  return (
    <form onSubmit={handleSubmit} className="bg-[#12141f] border border-[#1e2130] rounded-xl p-6 max-w-lg">
      <h2 className="text-white font-semibold mb-1">School timings</h2>
      <p className="text-gray-500 text-sm mb-6">
        These drive the Present / Late / Left early / Absent logic.
      </p>

      <div className="space-y-5">
        {fields.map(({ label, value, set, hint }) => (
          <div key={label}>
            <label className="block text-gray-300 text-sm mb-2">{label}</label>
            <input
              type="time"
              value={value}
              onChange={(e) => set(e.target.value)}
              required
              className="w-40 bg-[#1b1e2e] border border-[#2a2d3e] rounded-lg py-2.5 px-4 text-white text-sm focus:outline-none focus:border-[#5b6af8] transition-colors [color-scheme:dark]"
            />
            <p className="text-gray-600 text-xs mt-1.5">{hint}</p>
          </div>
        ))}
      </div>

      {message && (
        <p className={`text-sm rounded-lg px-4 py-2 mt-5 ${
          message.type === 'ok'
            ? 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/20'
            : 'text-red-400 bg-red-500/10 border border-red-500/20'
        }`}>
          {message.text}
        </p>
      )}

      <button
        type="submit"
        disabled={saving}
        className="mt-6 bg-[#5b6af8] hover:bg-[#4a59e8] disabled:opacity-60 text-white font-semibold px-6 py-2.5 rounded-lg transition-colors text-sm"
      >
        {saving ? 'Saving…' : 'Save settings'}
      </button>
    </form>
  );
}
