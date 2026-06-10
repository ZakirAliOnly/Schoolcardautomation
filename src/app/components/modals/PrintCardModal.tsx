'use client';

import { useCallback, useEffect, useState } from 'react';
import Modal from '@/app/components/ui/Modal';
import CardPreview, { CardData } from '@/app/components/CardPreview';
import AddStudentModal from '@/app/components/modals/AddStudentModal';
import { ClassDTO, DEFAULT_LAYOUT, StudentDTO } from '@/lib/types';

interface PrintCardModalProps {
  classItem: ClassDTO;
  onClose: () => void;
  onPrinted: () => void;
}

/** Exact CR80 width (85.6mm) in CSS px at 96dpi */
const PRINT_WIDTH_PX = 323.53;

export default function PrintCardModal({ classItem, onClose, onPrinted }: PrintCardModalProps) {
  const [students, setStudents] = useState<StudentDTO[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [printing, setPrinting] = useState(false);

  const layout = classItem.designLayout ?? DEFAULT_LAYOUT;
  const designUrl = classItem.designUrl;

  const loadStudents = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/students?classId=${classItem.id}`);
      const data = await res.json();
      setStudents(Array.isArray(data) ? data : []);
    } finally {
      setLoading(false);
    }
  }, [classItem.id]);

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  const toggle = (id: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const allSelected = students.length > 0 && selectedIds.size === students.length;
  const toggleAll = () => {
    setSelectedIds(allSelected ? new Set() : new Set(students.map((s) => s.id)));
  };

  const selectedStudents = students.filter((s) => selectedIds.has(s.id));
  const previewStudent = selectedStudents[0] ?? null;

  const cardData = (s: StudentDTO): CardData => ({
    name: s.name,
    rollNumber: `Roll No: ${s.rollNumber}`,
    className: classItem.name,
    classCode: classItem.code,
    photoUrl: s.photoUrl,
  });

  const handlePrint = async () => {
    if (selectedStudents.length === 0) return;
    setPrinting(true);

    // Let the print area render before opening the dialog
    requestAnimationFrame(() => {
      window.print();
      fetch('/api/students/print', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentIds: selectedStudents.map((s) => s.id) }),
      }).finally(() => {
        setPrinting(false);
        onPrinted();
      });
    });
  };

  return (
    <>
      <Modal
        title={`Print ID cards — ${classItem.name}`}
        subtitle="Select students; their details fill the card automatically."
        onClose={onClose}
        maxWidth="max-w-3xl"
      >
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Student list */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-3">
              <label className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer select-none">
                <input type="checkbox" checked={allSelected} onChange={toggleAll} className="accent-[#5b6af8]" />
                Select all ({students.length})
              </label>
              <button
                onClick={() => setShowAddStudent(true)}
                className="text-[#5b8ef8] text-sm hover:underline flex items-center gap-1"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                Add student
              </button>
            </div>

            <div className="border border-[#1e2130] rounded-lg divide-y divide-[#1e2130] max-h-72 overflow-y-auto">
              {loading ? (
                <p className="text-gray-500 text-sm text-center py-8">Loading students…</p>
              ) : students.length === 0 ? (
                <p className="text-gray-500 text-sm text-center py-8">
                  No students in this class yet — add one above.
                </p>
              ) : (
                students.map((s) => (
                  <label
                    key={s.id}
                    className="flex items-center gap-3 px-4 py-2.5 cursor-pointer hover:bg-[#1a1d2e] transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={selectedIds.has(s.id)}
                      onChange={() => toggle(s.id)}
                      className="accent-[#5b6af8]"
                    />
                    <div className="w-8 h-8 rounded-full bg-[#1e2130] overflow-hidden flex items-center justify-center text-xs font-semibold text-gray-300 flex-shrink-0">
                      {s.photoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={s.photoUrl} alt={s.name} className="w-full h-full object-cover" />
                      ) : (
                        s.name.charAt(0)
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm text-white truncate">{s.name}</p>
                      <p className="text-xs text-gray-500">Roll {s.rollNumber}</p>
                    </div>
                    {s.printedAt && (
                      <span className="ml-auto text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 flex-shrink-0">
                        Printed
                      </span>
                    )}
                  </label>
                ))
              )}
            </div>
          </div>

          {/* Live preview */}
          <div className="flex-shrink-0 mx-auto">
            <p className="text-xs text-gray-500 mb-2">
              Preview {selectedStudents.length > 1 ? `(1 of ${selectedStudents.length})` : ''}
            </p>
            {classItem.designUrl && previewStudent ? (
              <div className="rounded-lg overflow-hidden border border-[#2a2d3e]">
                <CardPreview
                  designUrl={classItem.designUrl}
                  layout={layout}
                  data={cardData(previewStudent)}
                  width={280}
                />
              </div>
            ) : (
              <div
                className="rounded-lg border border-dashed border-[#2a2d3e] flex items-center justify-center text-gray-600 text-xs text-center px-4"
                style={{ width: 280, height: 280 * (54 / 85.6) }}
              >
                {classItem.designUrl ? 'Select a student to preview the card' : 'No design uploaded for this class'}
              </div>
            )}
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 border border-[#2a2d3e] text-gray-300 hover:text-white hover:border-gray-500 font-medium py-2.5 rounded-lg transition-colors text-sm"
          >
            Cancel
          </button>
          <button
            onClick={handlePrint}
            disabled={printing || selectedStudents.length === 0 || !classItem.designUrl}
            className="flex-1 bg-[#5b6af8] hover:bg-[#4a59e8] disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg transition-colors text-sm"
          >
            {printing
              ? 'Printing…'
              : selectedStudents.length > 1
              ? `Print ${selectedStudents.length} cards`
              : 'Print card'}
          </button>
        </div>
      </Modal>

      {showAddStudent && (
        <AddStudentModal
          classItem={classItem}
          onClose={() => setShowAddStudent(false)}
          onCreated={(student) => {
            setStudents((prev) => [...prev, student]);
            setSelectedIds((prev) => new Set(prev).add(student.id));
          }}
        />
      )}

      {/* Print-only output: one CR80 page per selected student */}
      {designUrl && (
        <div id="print-area">
          {selectedStudents.map((s) => (
            <div key={s.id} style={{ breakAfter: 'page', width: '85.6mm', height: '54mm', overflow: 'hidden' }}>
              <CardPreview
                designUrl={designUrl}
                layout={layout}
                data={cardData(s)}
                width={PRINT_WIDTH_PX}
              />
            </div>
          ))}
        </div>
      )}
    </>
  );
}
