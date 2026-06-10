'use client';

import { useRef, useState } from 'react';
import Modal from '@/app/components/ui/Modal';
import { ClassOption, StudentWithClassDTO } from '@/lib/types';

interface RegisterStudentModalProps {
  classes: ClassOption[];
  /** When set, the modal edits this student instead of creating a new one */
  student?: StudentWithClassDTO;
  onClose: () => void;
  onSaved: () => void;
}

export default function RegisterStudentModal({ classes, student, onClose, onSaved }: RegisterStudentModalProps) {
  const isEdit = Boolean(student);

  const [name, setName] = useState(student?.name ?? '');
  const [rollNumber, setRollNumber] = useState(student?.rollNumber ?? '');
  const [rfidTag, setRfidTag] = useState(student?.rfidTag ?? '');
  const [classId, setClassId] = useState<string>(student ? String(student.classId) : '');
  const [active, setActive] = useState(student?.active ?? true);
  const [photoPreview, setPhotoPreview] = useState<string | null>(student?.photoUrl ?? null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const photoRef = useRef<HTMLInputElement>(null);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) setPhotoPreview(URL.createObjectURL(f));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!classId) {
      setError('Please choose a class.');
      return;
    }
    setLoading(true);

    try {
      const form = new FormData();
      form.append('name', name);
      form.append('rollNumber', rollNumber);
      form.append('rfidTag', rfidTag);
      form.append('classId', classId);
      form.append('active', String(active));
      const photo = photoRef.current?.files?.[0];
      if (photo) form.append('photo', photo);

      const res = await fetch(
        isEdit ? `/api/students/${student!.id}` : '/api/students',
        { method: isEdit ? 'PATCH' : 'POST', body: form }
      );
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? 'Something went wrong.');
        return;
      }

      onSaved();
      onClose();
    } catch {
      setError('Unable to connect. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title={isEdit ? `Edit student — ${student!.studentId}` : 'Register student'}
      subtitle={isEdit ? undefined : 'A student ID is assigned automatically.'}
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
            placeholder="e.g. Ali Hassan" required autoFocus={!isEdit}
            className="w-full bg-[#1b1e2e] border border-[#2a2d3e] rounded-lg py-2.5 px-4 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#5b6af8] transition-colors"
          />
        </div>

        <div>
          <label className="block text-gray-300 text-sm mb-2">Enrolled in class</label>
          <select
            value={classId}
            onChange={(e) => setClassId(e.target.value)}
            required
            className="w-full bg-[#1b1e2e] border border-[#2a2d3e] rounded-lg py-2.5 px-4 text-white text-sm focus:outline-none focus:border-[#5b6af8] transition-colors appearance-none"
          >
            <option value="" disabled>Select a class…</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.code})
              </option>
            ))}
          </select>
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
            placeholder="Scan or type the card tag UID"
            className="w-full bg-[#1b1e2e] border border-[#2a2d3e] rounded-lg py-2.5 px-4 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#5b6af8] transition-colors font-mono"
          />
        </div>

        {isEdit && (
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              className="accent-[#5b6af8]"
            />
            <span className="text-gray-300 text-sm">Active student</span>
          </label>
        )}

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
            {loading ? 'Saving…' : isEdit ? 'Save changes' : 'Register student'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
