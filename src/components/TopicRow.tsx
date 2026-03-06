"use client";

import { useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  GripVertical,
  Trash2,
  ExternalLink,
  AlertTriangle,
  Plus,
  X,
} from "lucide-react";
import type { Topic } from "@/lib/types";
import InlineEdit from "./InlineEdit";

interface TopicRowProps {
  topic: Topic;
  onUpdate: (id: string, updates: Partial<Topic>) => void;
  onDelete: (id: string) => void;
}

export default function TopicRow({ topic, onUpdate, onDelete }: TopicRowProps) {
  const [newLink, setNewLink] = useState("");
  const [showAddLink, setShowAddLink] = useState(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: topic.id,
    data: { type: "topic", sectionId: topic.section_id },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  const links = topic.links ?? [];

  function saveLink(i: number, value: string) {
    const next = [...links];
    if (value.trim()) {
      next[i] = value.trim();
    } else {
      next.splice(i, 1);
    }
    onUpdate(topic.id, { links: next.length ? next : null });
  }

  function removeLink(i: number) {
    const next = links.filter((_, j) => j !== i);
    onUpdate(topic.id, { links: next.length ? next : null });
  }

  function commitNewLink() {
    if (newLink.trim()) {
      onUpdate(topic.id, { links: [...links, newLink.trim()] });
    }
    setNewLink("");
    setShowAddLink(false);
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="group flex items-start gap-2 bg-white/5 hover:bg-white/10 rounded-lg px-3 py-2 transition-colors text-sm"
    >
      {/* Drag handle */}
      <button
        {...listeners}
        {...attributes}
        className="mt-0.5 text-white/30 hover:text-white/70 cursor-grab active:cursor-grabbing"
      >
        <GripVertical size={15} />
      </button>

      {/* Review flag */}
      <button
        className={`mt-0.5 flex-shrink-0 transition-colors ${
          topic.needs_review
            ? "text-yellow-400"
            : "text-white/20 hover:text-yellow-300"
        }`}
        title={topic.needs_review ? "Cần xem xét" : "Đánh dấu cần xem xét"}
        onClick={() => onUpdate(topic.id, { needs_review: !topic.needs_review })}
      >
        <AlertTriangle size={14} />
      </button>

      {/* Main content grid */}
      <div className="flex-1 grid grid-cols-[2fr_1fr_1fr_1fr] gap-2 min-w-0">
        {/* Title */}
        <InlineEdit
          value={topic.title}
          onSave={(v) => onUpdate(topic.id, { title: v })}
          className="font-medium text-white"
          placeholder="Tên chủ đề"
        />
        {/* Source */}
        <InlineEdit
          value={topic.source ?? ""}
          onSave={(v) => onUpdate(topic.id, { source: v || null })}
          className="text-white/60"
          placeholder="Nguồn"
        />
        {/* Notes */}
        <InlineEdit
          value={topic.notes ?? ""}
          onSave={(v) => onUpdate(topic.id, { notes: v || null })}
          className="text-white/60"
          placeholder="Ghi chú"
          multiline
        />
        {/* Links - multiple */}
        <div className="flex flex-col gap-0.5 min-w-0">
          {links.map((link, i) => (
            <div key={i} className="group/link flex items-center gap-1 min-w-0">
              <InlineEdit
                value={link}
                onSave={(v) => saveLink(i, v)}
                className="text-blue-400 text-xs flex-1 min-w-0 truncate"
                placeholder={`Link ${i + 1}`}
              />
              <a
                href={link}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-400/60 hover:text-blue-300 flex-shrink-0"
                title="Mở link"
              >
                <ExternalLink size={11} />
              </a>
              <button
                className="text-white/0 group-hover/link:text-white/30 hover:!text-red-400 flex-shrink-0 transition-colors"
                onClick={() => removeLink(i)}
                title="Xóa link"
              >
                <X size={10} />
              </button>
            </div>
          ))}

          {showAddLink ? (
            <input
              autoFocus
              className="text-blue-400 text-xs bg-white/10 border border-blue-500/30 rounded px-2 py-0.5 outline-none w-full"
              placeholder="Nhập link rồi Enter..."
              value={newLink}
              onChange={(e) => setNewLink(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") commitNewLink();
                if (e.key === "Escape") {
                  setNewLink("");
                  setShowAddLink(false);
                }
              }}
              onBlur={commitNewLink}
            />
          ) : (
            <button
              className="text-white/20 hover:text-blue-400 text-xs flex items-center gap-0.5 transition-colors w-fit mt-0.5"
              onClick={() => setShowAddLink(true)}
            >
              <Plus size={10} /> thêm link
            </button>
          )}
        </div>
      </div>

      {/* Delete */}
      <button
        className="mt-0.5 text-white/20 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
        onClick={() => onDelete(topic.id)}
        title="Xóa chủ đề"
      >
        <Trash2 size={14} />
      </button>
    </div>
  );
}
