'use client';

import { useRef, useState } from 'react';
import Modal from '@/app/components/ui/Modal';
import { ClassDTO, StudentDTO } from '@/lib/types';

interface AddStudentModalProps {
  classItem: ClassDTO;
  onClose: () => void;
  onCreated: (student: StudentDTO) => void;
}

export default function AddStudentModal({ classItem, onClose, onCreated }: AddStudentModalProps) {
  const [name, setName] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [rfidTag, setRfidTag] = useState('');
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const photoRef = useRef<HTMLInputElement>(null);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoPreview(f ? URL.createObjectURL(f) : null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const form = new FormData();
      form.append('name', name);
      form.append('rollNumber', rollNumber);
      form.append('rfidTag', rfidTag);
      form.append('classId', String(classItem.id));
      const photo = photoRef.current?.files?.[0];
      if (photo) form.append('photo', photo);

      const res = await fetch('/api/students', { method: 'POST', body: form });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? 'Something went wrong.');
        return;
      }

      onCreated(data);
      onClose();
    } catch {
      setError('Unable to connect. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title="Add student"
      subtitle={`Will be registered in ${classItem.name} (${classItem.code}).`}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Photo */}
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-[#1b1e2e] border border-[#2a2d3e] overflow-hidden flex items-center justify-center flex-shrink-0">
            {photoPreview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
            ) : (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#4b5563" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            )}
          </div>
          <label className="text-sm text-[#5b8ef8] hover:underline cursor-pointer">
            {photoPreview ? 'Change photo' : 'Upload photo'}
            <input ref={photoRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={handlePhotoChange} />
          </label>
        </div>

        <div>
          <label className="block text-gray-300 text-sm mb-2">Full name</label>
          <input
            type="text" value={name} onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Sara Khan" required autoFocus
            className="w-full bg-[#1b1e2e] border border-[#2a2d3e] rounded-lg py-2.5 px-4 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#5b6af8] transition-colors"
          />
        </div>

        <div>
          <label className="block text-gray-300 text-sm mb-2">Roll number</label>
          <input
            type="text" value={rollNumber} onChange={(e) => setRollNumber(e.target.value)}
            placeholder="e.g. 042" required
            className="w-full bg-[#1b1e2e] border border-[#2a2d3e] rounded-lg py-2.5 px-4 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#5b6af8] transition-colors"
          />
        </div>

        <div>
          <label className="block text-gray-300 text-sm mb-2">
            RFID tag <span className="text-gray-600">(optional)</span>
          </label>
          <input
            type="text" value={rfidTag} onChange={(e) => setRfidTag(e.target.value)}
            placeholder="Scan or type the card tag ID"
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
            type="button" onClick={onClose}
            className="flex-1 border border-[#2a2d3e] text-gray-300 hover:text-white hover:border-gray-500 font-medium py-2.5 rounded-lg transition-colors text-sm"
          >
            Cancel
          </button>
          <button
            type="submit" disabled={loading}
            className="flex-1 bg-[#5b6af8] hover:bg-[#4a59e8] disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg transition-colors text-sm"
          >
            {loading ? 'Saving…' : 'Add student'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
