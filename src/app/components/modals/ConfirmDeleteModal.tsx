'use client';

import { useState } from 'react';
import Modal from '@/app/components/ui/Modal';

interface ConfirmDeleteModalProps {
  title: string;
  message: string;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}

export default function ConfirmDeleteModal({ title, message, onClose, onConfirm }: ConfirmDeleteModalProps) {
  const [deleting, setDeleting] = useState(false);

  const handleConfirm = async () => {
    setDeleting(true);
    try {
      await onConfirm();
      onClose();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Modal title={title} onClose={onClose}>
      <div className="flex items-start gap-3 mb-5">
        <span className="w-9 h-9 rounded-lg bg-red-500/10 text-red-400 flex items-center justify-center flex-shrink-0">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 6h18" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
            <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          </svg>
        </span>
        <p className="text-gray-300 text-sm leading-relaxed">{message}</p>
      </div>

      <div className="flex gap-3">
        <button
          onClick={onClose}
          className="flex-1 border border-[#2a2d3e] text-gray-300 hover:text-white hover:border-gray-500 font-medium py-2.5 rounded-lg transition-colors text-sm"
        >
          Cancel
        </button>
        <button
          onClick={handleConfirm}
          disabled={deleting}
          className="flex-1 bg-red-500 hover:bg-red-600 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg transition-colors text-sm"
        >
          {deleting ? 'Deleting…' : 'Delete'}
        </button>
      </div>
    </Modal>
  );
}
