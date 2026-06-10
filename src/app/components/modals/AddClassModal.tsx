'use client';

import { useState } from 'react';
import Modal from '@/app/components/ui/Modal';

interface AddClassModalProps {
  onClose: () => void;
  onCreated: () => void;
}

export default function AddClassModal({ onClose, onCreated }: AddClassModalProps) {
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [createdCode, setCreatedCode] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/classes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? 'Something went wrong.');
        return;
      }

      setCreatedCode(data.code);
      onCreated();
    } catch {
      setError('Unable to connect. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (createdCode) {
    return (
      <Modal title="Class created" onClose={onClose}>
        <div className="text-center py-2">
          <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m9 12 2 2 4-4" />
              <circle cx="12" cy="12" r="10" />
            </svg>
          </div>
          <p className="text-gray-300 text-sm mb-1">
            <span className="font-semibold text-white">{name}</span> was created with code
          </p>
          <p className="text-2xl font-bold text-[#5b8ef8] tracking-wider mb-5">{createdCode}</p>
          <button
            onClick={onClose}
            className="w-full bg-[#5b6af8] hover:bg-[#4a59e8] text-white font-semibold py-2.5 rounded-lg transition-colors text-sm"
          >
            Done
          </button>
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      title="Add class"
      subtitle="The class code is generated automatically."
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-gray-300 text-sm mb-2">Class name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Grade 9 — Section A"
            required
            autoFocus
            className="w-full bg-[#1b1e2e] border border-[#2a2d3e] rounded-lg py-2.5 px-4 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#5b6af8] transition-colors"
          />
        </div>

        {error && (
          <p className="text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-2">
            {error}
          </p>
        )}

        <div className="flex gap-3 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 border border-[#2a2d3e] text-gray-300 hover:text-white hover:border-gray-500 font-medium py-2.5 rounded-lg transition-colors text-sm"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-[#5b6af8] hover:bg-[#4a59e8] disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg transition-colors text-sm"
          >
            {loading ? 'Creating…' : 'Create class'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
