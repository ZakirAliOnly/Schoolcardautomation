'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ClassDTO } from '@/lib/types';
import AddClassModal from '@/app/components/modals/AddClassModal';
import UploadDesignModal from '@/app/components/modals/UploadDesignModal';
import PrintCardModal from '@/app/components/modals/PrintCardModal';

interface ClassesViewProps {
  classes: ClassDTO[];
  totalStudents: number;
  designCount: number;
  printedCount: number;
}

type ActiveModal =
  | { type: 'add' }
  | { type: 'design'; classItem: ClassDTO }
  | { type: 'print'; classItem: ClassDTO }
  | null;

export default function ClassesView({ classes, totalStudents, designCount, printedCount }: ClassesViewProps) {
  const router = useRouter();
  const [modal, setModal] = useState<ActiveModal>(null);

  const refresh = () => router.refresh();

  const stats = [
    {
      label: 'Total classes', value: String(classes.length), color: 'bg-blue-500/10 text-blue-400',
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 10v6M2 10l10-5 10 5-10 5z" /><path d="M6 12v5c3 3 9 3 12 0v-5" />
        </svg>
      ),
    },
    {
      label: 'Students', value: totalStudents.toLocaleString(), color: 'bg-emerald-500/10 text-emerald-400',
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
        </svg>
      ),
    },
    {
      label: 'Card designs', value: String(designCount), color: 'bg-orange-500/10 text-orange-400',
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="5" width="20" height="14" rx="2" /><line x1="2" y1="10" x2="22" y2="10" />
        </svg>
      ),
    },
    {
      label: 'Cards printed', value: String(printedCount), color: 'bg-pink-500/10 text-pink-400',
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" /><path d="m9 12 2 2 4-4" />
        </svg>
      ),
    },
  ];

  return (
    <div className="px-8 py-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">Classes</h1>
          <p className="text-gray-400 text-sm mt-1">
            Manage classes and upload a custom ID card design for each.
          </p>
        </div>
        <button
          onClick={() => setModal({ type: 'add' })}
          className="flex items-center gap-2 bg-[#5b6af8] hover:bg-[#4a59e8] text-white font-semibold px-5 py-2.5 rounded-xl transition-colors text-sm"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Add class
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {stats.map(({ label, value, icon, color }) => (
          <div key={label} className="bg-[#12141f] border border-[#1e2130] rounded-xl p-5">
            <span className={`w-10 h-10 rounded-lg flex items-center justify-center mb-4 ${color}`}>
              {icon}
            </span>
            <div className="text-3xl font-bold text-white">{value}</div>
            <div className="text-gray-500 text-sm mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* Class cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {classes.map((c) => (
          <div key={c.id} className="bg-[#12141f] border border-[#1e2130] rounded-xl p-5">
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-white font-semibold truncate">{c.name}</h3>
              <span className="text-[10px] text-gray-500 font-mono flex-shrink-0 ml-2">{c.code}</span>
            </div>

            <div className="flex items-center gap-4 text-sm mb-4">
              <span className="flex items-center gap-1.5 text-gray-400">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
                </svg>
                <span className="text-white font-semibold">{c.studentCount}</span> students
              </span>
              {c.designUrl ? (
                <span className="flex items-center gap-1.5 text-emerald-400">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m9 12 2 2 4-4" /><circle cx="12" cy="12" r="10" />
                  </svg>
                  Design ready
                </span>
              ) : (
                <span className="flex items-center gap-1.5 text-orange-400">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                  No design
                </span>
              )}
            </div>

            {/* Design thumbnail */}
            {c.designUrl && (
              <div className="rounded-lg overflow-hidden border border-[#1e2130] mb-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={c.designUrl} alt={`${c.name} card design`} className="w-full aspect-[85.6/54] object-cover" />
              </div>
            )}

            <div className="flex gap-2">
              <button
                onClick={() => setModal({ type: 'design', classItem: c })}
                className="flex-1 flex items-center justify-center gap-2 bg-[#1e2540] hover:bg-[#27305a] text-[#5b8ef8] font-medium py-2.5 rounded-lg transition-colors text-sm"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" />
                </svg>
                {c.designUrl ? 'Edit design' : 'Upload design'}
              </button>
              <button
                onClick={() => setModal({ type: 'print', classItem: c })}
                disabled={!c.designUrl}
                title={c.designUrl ? 'Print ID cards' : 'Upload a design first'}
                className="flex-1 flex items-center justify-center gap-2 border border-[#2a2d3e] hover:border-gray-500 disabled:opacity-40 disabled:cursor-not-allowed text-gray-300 hover:text-white font-medium py-2.5 rounded-lg transition-colors text-sm"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="5" width="20" height="14" rx="2" /><line x1="2" y1="10" x2="22" y2="10" />
                </svg>
                Print
              </button>
            </div>
          </div>
        ))}

        {/* Add-a-class tile */}
        <button
          onClick={() => setModal({ type: 'add' })}
          className="border-2 border-dashed border-[#2a2d3e] hover:border-[#5b6af8] rounded-xl p-8 flex flex-col items-center justify-center gap-3 text-gray-500 hover:text-gray-300 transition-colors min-h-[180px]"
        >
          <span className="w-14 h-14 rounded-full border border-current flex items-center justify-center">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </span>
          <span className="font-medium">Add a class</span>
          <span className="text-xs text-gray-600">Create and design an ID card</span>
        </button>
      </div>

      {/* Modals */}
      {modal?.type === 'add' && (
        <AddClassModal onClose={() => setModal(null)} onCreated={refresh} />
      )}
      {modal?.type === 'design' && (
        <UploadDesignModal
          classItem={modal.classItem}
          onClose={() => setModal(null)}
          onSaved={refresh}
        />
      )}
      {modal?.type === 'print' && (
        <PrintCardModal
          classItem={modal.classItem}
          onClose={() => setModal(null)}
          onPrinted={refresh}
        />
      )}
    </div>
  );
}
