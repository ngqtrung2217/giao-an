"use client";

import { useState } from "react";
import { X, Check } from "lucide-react";

interface InlineEditProps {
  value: string;
  onSave: (val: string) => void;
  className?: string;
  placeholder?: string;
  multiline?: boolean;
}

export default function InlineEdit({
  value,
  onSave,
  className = "",
  placeholder = "Nhập...",
  multiline = false,
}: InlineEditProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  function handleSave() {
    if (draft.trim() !== value) onSave(draft.trim());
    setEditing(false);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (!multiline && e.key === "Enter") handleSave();
    if (e.key === "Escape") {
      setDraft(value);
      setEditing(false);
    }
  }

  if (!editing) {
    return (
      <span
        className={`cursor-pointer hover:bg-white/10 rounded px-1 transition-colors ${className}`}
        onClick={() => {
          setDraft(value);
          setEditing(true);
        }}
      >
        {value || <span className="opacity-40 italic">{placeholder}</span>}
      </span>
    );
  }

  return (
    <span className="flex items-start gap-1">
      {multiline ? (
        <textarea
          autoFocus
          className={`bg-white/10 border border-white/30 rounded px-2 py-1 outline-none resize-none min-w-[200px] ${className}`}
          value={draft}
          placeholder={placeholder}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={3}
        />
      ) : (
        <input
          autoFocus
          className={`bg-white/10 border border-white/30 rounded px-2 py-1 outline-none min-w-[120px] ${className}`}
          value={draft}
          placeholder={placeholder}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
        />
      )}
      <button
        onClick={handleSave}
        className="text-green-400 hover:text-green-300 mt-1"
      >
        <Check size={14} />
      </button>
      <button
        onClick={() => {
          setDraft(value);
          setEditing(false);
        }}
        className="text-red-400 hover:text-red-300 mt-1"
      >
        <X size={14} />
      </button>
    </span>
  );
}
