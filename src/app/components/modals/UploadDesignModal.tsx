'use client';

import { useEffect, useRef, useState } from 'react';
import Modal from '@/app/components/ui/Modal';
import {
  CARD_BASE_WIDTH,
  CARD_FIELD_LABELS,
  CARD_RATIO,
  CardField,
  ClassDTO,
  DEFAULT_LAYOUT,
} from '@/lib/types';

interface UploadDesignModalProps {
  classItem: ClassDTO;
  onClose: () => void;
  onSaved: () => void;
}

const SAMPLE_DATA: Record<string, string> = {
  name: 'Sara Khan',
  rollNumber: 'Roll No: 042',
  className: 'Grade 9 — A',
  classCode: 'CLS-7F3K',
};

export default function UploadDesignModal({ classItem, onClose, onSaved }: UploadDesignModalProps) {
  const [imageUrl, setImageUrl] = useState<string | null>(classItem.designUrl);
  const [file, setFile] = useState<File | null>(null);
  const [fields, setFields] = useState<CardField[]>(
    classItem.designLayout?.fields ?? DEFAULT_LAYOUT.fields
  );
  const [selectedKey, setSelectedKey] = useState<string>('name');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const canvasRef = useRef<HTMLDivElement>(null);
  const objectUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    };
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    const url = URL.createObjectURL(f);
    objectUrlRef.current = url;
    setFile(f);
    setImageUrl(url);
    setError('');
  };

  const updateField = (key: string, patch: Partial<CardField>) => {
    setFields((prev) => prev.map((f) => (f.key === key ? { ...f, ...patch } : f)));
  };

  const startDrag = (key: string, e: React.PointerEvent) => {
    e.preventDefault();
    setSelectedKey(key);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();

    const move = (ev: PointerEvent) => {
      const x = Math.min(100, Math.max(0, ((ev.clientX - rect.left) / rect.width) * 100));
      const y = Math.min(100, Math.max(0, ((ev.clientY - rect.top) / rect.height) * 100));
      updateField(key, { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 });
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };

  const handleSave = async () => {
    if (!imageUrl) {
      setError('Choose a design image first.');
      return;
    }
    setSaving(true);
    setError('');

    try {
      const form = new FormData();
      if (file) form.append('file', file);
      form.append('layout', JSON.stringify({ fields }));

      const res = await fetch(`/api/classes/${classItem.id}/design`, {
        method: 'POST',
        body: form,
      });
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
      setSaving(false);
    }
  };

  const selected = fields.find((f) => f.key === selectedKey);
  const previewWidth = CARD_BASE_WIDTH;
  const scale = previewWidth / CARD_BASE_WIDTH;

  return (
    <Modal
      title={`Card design — ${classItem.name}`}
      subtitle="Upload the card image, then drag each field into place."
      onClose={onClose}
      maxWidth="max-w-3xl"
    >
      <div className="space-y-5">
        {/* File picker */}
        <label className="flex items-center justify-center gap-2 border border-dashed border-[#2a2d3e] hover:border-[#5b6af8] rounded-lg py-3 px-4 cursor-pointer text-sm text-gray-400 hover:text-white transition-colors">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
          {imageUrl ? 'Replace design image' : 'Choose design image (PNG / JPG, CR80 landscape)'}
          <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={handleFileChange} />
        </label>

        {/* Editor canvas */}
        {imageUrl && (
          <div className="flex flex-col lg:flex-row gap-5">
            <div
              ref={canvasRef}
              className="relative overflow-hidden rounded-lg border border-[#2a2d3e] select-none flex-shrink-0 mx-auto"
              style={{ width: previewWidth, height: previewWidth * CARD_RATIO }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imageUrl} alt="Design" className="absolute inset-0 w-full h-full object-fill pointer-events-none" />

              {fields.filter((f) => f.enabled).map((field) =>
                field.key === 'photo' ? (
                  <div
                    key={field.key}
                    onPointerDown={(e) => startDrag(field.key, e)}
                    className={`absolute cursor-move bg-gray-400/40 border-2 flex items-center justify-center text-[10px] font-semibold text-white ${
                      selectedKey === field.key ? 'border-[#5b6af8]' : 'border-white/50'
                    }`}
                    style={{
                      left: `${field.x}%`,
                      top: `${field.y}%`,
                      width: `${field.width ?? 24}%`,
                      height: `${field.height ?? 56}%`,
                      transform: 'translate(-50%, -50%)',
                    }}
                  >
                    PHOTO
                  </div>
                ) : (
                  <span
                    key={field.key}
                    onPointerDown={(e) => startDrag(field.key, e)}
                    className={`absolute cursor-move whitespace-nowrap font-semibold leading-none px-1 rounded ${
                      selectedKey === field.key ? 'ring-2 ring-[#5b6af8]' : ''
                    }`}
                    style={{
                      left: `${field.x}%`,
                      top: `${field.y}%`,
                      transform: 'translate(-50%, -50%)',
                      fontSize: field.fontSize * scale,
                      color: field.color,
                    }}
                  >
                    {SAMPLE_DATA[field.key]}
                  </span>
                )
              )}
            </div>

            {/* Field controls */}
            <div className="flex-1 space-y-2 min-w-[200px]">
              {fields.map((field) => (
                <div
                  key={field.key}
                  onClick={() => setSelectedKey(field.key)}
                  className={`rounded-lg border px-3 py-2.5 cursor-pointer transition-colors ${
                    selectedKey === field.key
                      ? 'border-[#5b6af8] bg-[#1e2540]'
                      : 'border-[#2a2d3e] bg-[#1b1e2e] hover:border-gray-500'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-white font-medium">
                      {CARD_FIELD_LABELS[field.key]}
                    </span>
                    <input
                      type="checkbox"
                      checked={field.enabled}
                      onChange={(e) => updateField(field.key, { enabled: e.target.checked })}
                      onClick={(e) => e.stopPropagation()}
                      className="accent-[#5b6af8]"
                    />
                  </div>

                  {selectedKey === field.key && field.enabled && (
                    <div className="mt-2 flex items-center gap-3">
                      {field.key === 'photo' ? (
                        <>
                          <label className="text-xs text-gray-400 flex items-center gap-1.5">
                            W%
                            <input
                              type="number" min={5} max={80}
                              value={field.width ?? 24}
                              onChange={(e) => updateField(field.key, { width: Number(e.target.value) })}
                              className="w-14 bg-[#12141f] border border-[#2a2d3e] rounded px-1.5 py-1 text-white text-xs"
                            />
                          </label>
                          <label className="text-xs text-gray-400 flex items-center gap-1.5">
                            H%
                            <input
                              type="number" min={5} max={90}
                              value={field.height ?? 56}
                              onChange={(e) => updateField(field.key, { height: Number(e.target.value) })}
                              className="w-14 bg-[#12141f] border border-[#2a2d3e] rounded px-1.5 py-1 text-white text-xs"
                            />
                          </label>
                        </>
                      ) : (
                        <>
                          <label className="text-xs text-gray-400 flex items-center gap-1.5">
                            Size
                            <input
                              type="number" min={6} max={60}
                              value={field.fontSize}
                              onChange={(e) => updateField(field.key, { fontSize: Number(e.target.value) })}
                              className="w-14 bg-[#12141f] border border-[#2a2d3e] rounded px-1.5 py-1 text-white text-xs"
                            />
                          </label>
                          <label className="text-xs text-gray-400 flex items-center gap-1.5">
                            Color
                            <input
                              type="color"
                              value={field.color}
                              onChange={(e) => updateField(field.key, { color: e.target.value })}
                              className="w-8 h-6 bg-transparent border border-[#2a2d3e] rounded cursor-pointer"
                            />
                          </label>
                        </>
                      )}
                    </div>
                  )}
                </div>
              ))}
              {selected && (
                <p className="text-xs text-gray-600 pt-1">
                  Tip: drag “{CARD_FIELD_LABELS[selected.key as keyof typeof CARD_FIELD_LABELS]}” directly on the card.
                </p>
              )}
            </div>
          </div>
        )}

        {error && (
          <p className="text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-2">
            {error}
          </p>
        )}

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 border border-[#2a2d3e] text-gray-300 hover:text-white hover:border-gray-500 font-medium py-2.5 rounded-lg transition-colors text-sm"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving || !imageUrl}
            className="flex-1 bg-[#5b6af8] hover:bg-[#4a59e8] disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg transition-colors text-sm"
          >
            {saving ? 'Saving…' : 'Save design'}
          </button>
        </div>
      </div>
    </Modal>
  );
}
