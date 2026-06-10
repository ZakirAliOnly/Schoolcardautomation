'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ClassOption, StudentWithClassDTO } from '@/lib/types';
import RegisterStudentModal from '@/app/components/modals/RegisterStudentModal';
import ConfirmDeleteModal from '@/app/components/modals/ConfirmDeleteModal';

interface StudentsViewProps {
  students: StudentWithClassDTO[];
  classes: ClassOption[];
}

type ActiveModal =
  | { type: 'register' }
  | { type: 'edit'; student: StudentWithClassDTO }
  | { type: 'delete'; student: StudentWithClassDTO }
  | null;

const AVATAR_COLORS = [
  'bg-violet-500',
  'bg-orange-500',
  'bg-amber-500',
  'bg-emerald-600',
  'bg-pink-500',
  'bg-sky-500',
  'bg-rose-500',
  'bg-teal-500',
];

function initials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export default function StudentsView({ students, classes }: StudentsViewProps) {
  const router = useRouter();
  const [modal, setModal] = useState<ActiveModal>(null);

  const refresh = () => router.refresh();

  const handleDelete = async (student: StudentWithClassDTO) => {
    await fetch(`/api/students/${student.id}`, { method: 'DELETE' });
    refresh();
  };

  return (
    <div className="px-8 py-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">Students</h1>
          <p className="text-gray-400 text-sm mt-1">
            All enrolled students with their RFID card status.
          </p>
        </div>
        <button
          onClick={() => setModal({ type: 'register' })}
          className="flex items-center gap-2 bg-[#5b6af8] hover:bg-[#4a59e8] text-white font-semibold px-5 py-2.5 rounded-xl transition-colors text-sm"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Register student
        </button>
      </div>

      {/* Table card */}
      <div className="bg-[#12141f] border border-[#1e2130] rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#1e2130]">
          <h2 className="text-white font-semibold">All students</h2>
          <span className="text-xs text-gray-400 bg-[#1b1e2e] px-3 py-1 rounded-full">
            {students.length} enrolled
          </span>
        </div>

        {students.length === 0 ? (
          <p className="text-gray-500 text-sm text-center py-14">
            No students yet — register your first student above.
          </p>
        ) : (
          <table className="w-full text-left">
            <thead>
              <tr className="text-[11px] tracking-widest text-gray-500 uppercase border-b border-[#1e2130]">
                <th className="px-6 py-3 font-semibold">Student</th>
                <th className="px-4 py-3 font-semibold">Class</th>
                <th className="px-4 py-3 font-semibold">RFID UID</th>
                <th className="px-4 py-3 font-semibold">Card</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-6 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s.id} className="border-b border-[#1e2130] last:border-0 hover:bg-[#161927] transition-colors">
                  {/* Student */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full overflow-hidden flex items-center justify-center text-white text-sm font-bold flex-shrink-0 ${AVATAR_COLORS[s.id % AVATAR_COLORS.length]}`}>
                        {s.photoUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={s.photoUrl} alt={s.name} className="w-full h-full object-cover" />
                        ) : (
                          initials(s.name)
                        )}
                      </div>
                      <div>
                        <p className="text-white font-semibold text-sm">{s.name}</p>
                        <p className="text-gray-500 text-xs">{s.studentId}</p>
                      </div>
                    </div>
                  </td>

                  {/* Class */}
                  <td className="px-4 py-4">
                    <span className="text-[#5b8ef8] text-xs font-semibold bg-[#1e2540] px-3 py-1 rounded-lg">
                      {s.classCode}
                    </span>
                  </td>

                  {/* RFID */}
                  <td className="px-4 py-4 font-mono text-sm text-gray-300">
                    {s.rfidTag ?? <span className="text-gray-600">—</span>}
                  </td>

                  {/* Card */}
                  <td className="px-4 py-4">
                    {s.printedAt ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                        Printed
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-orange-400 bg-orange-500/10 px-3 py-1 rounded-full">
                        <span className="w-1.5 h-1.5 rounded-full bg-orange-400" />
                        Pending
                      </span>
                    )}
                  </td>

                  {/* Status */}
                  <td className="px-4 py-4">
                    {s.active ? (
                      <span className="text-xs font-medium text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full">
                        Active
                      </span>
                    ) : (
                      <span className="text-xs font-medium text-rose-400 bg-rose-500/10 px-3 py-1 rounded-full">
                        Inactive
                      </span>
                    )}
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => setModal({ type: 'edit', student: s })}
                        title="Edit student"
                        className="p-2 rounded-lg text-gray-500 hover:text-[#5b8ef8] hover:bg-[#1e2540] transition-colors"
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => setModal({ type: 'delete', student: s })}
                        title="Delete student"
                        className="p-2 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M3 6h18" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
                          <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modals */}
      {modal?.type === 'register' && (
        <RegisterStudentModal classes={classes} onClose={() => setModal(null)} onSaved={refresh} />
      )}
      {modal?.type === 'edit' && (
        <RegisterStudentModal
          classes={classes}
          student={modal.student}
          onClose={() => setModal(null)}
          onSaved={refresh}
        />
      )}
      {modal?.type === 'delete' && (
        <ConfirmDeleteModal
          title="Delete student"
          message={`This will permanently remove ${modal.student.name} (${modal.student.studentId}) and their card history. This action cannot be undone.`}
          onClose={() => setModal(null)}
          onConfirm={() => handleDelete(modal.student)}
        />
      )}
    </div>
  );
}
