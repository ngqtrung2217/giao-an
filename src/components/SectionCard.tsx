"use client";

import { useState } from "react";
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  GripVertical,
  ChevronDown,
  ChevronRight,
  Plus,
  Trash2,
  Trophy,
} from "lucide-react";
import type { Section, Topic } from "@/lib/types";
import TopicRow from "./TopicRow";
import InlineEdit from "./InlineEdit";

interface SectionCardProps {
  section: Section;
  onUpdateSection: (id: string, updates: Partial<Section>) => void;
  onDeleteSection: (id: string) => void;
  onAddTopic: (sectionId: string) => void;
  onUpdateTopic: (id: string, updates: Partial<Topic>) => void;
  onDeleteTopic: (id: string) => void;
  filterReview: boolean;
}

export default function SectionCard({
  section,
  onUpdateSection,
  onDeleteSection,
  onAddTopic,
  onUpdateTopic,
  onDeleteTopic,
  filterReview,
}: SectionCardProps) {
  const [collapsed, setCollapsed] = useState(false);
  const topics = (section.topics ?? []).filter((t) =>
    filterReview ? t.needs_review : true,
  );

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: section.id, data: { type: "section" } });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  const reviewCount = (section.topics ?? []).filter(
    (t) => t.needs_review,
  ).length;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="rounded-xl overflow-hidden shadow-lg"
    >
      {/* Section header */}
      <div
        className="flex items-center gap-2 px-4 py-3 text-white"
        style={{ backgroundColor: section.color }}
      >
        {/* Section drag handle */}
        <button
          {...listeners}
          {...attributes}
          className="text-white/50 hover:text-white cursor-grab active:cursor-grabbing"
        >
          <GripVertical size={16} />
        </button>

        {/* Collapse toggle */}
        <button
          className="text-white/70 hover:text-white"
          onClick={() => setCollapsed((c) => !c)}
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
        </button>

        {/* Title */}
        <InlineEdit
          value={section.title}
          onSave={(v) => onUpdateSection(section.id, { title: v })}
          className="flex-1 font-bold text-base"
        />

        {/* Stats */}
        {reviewCount > 0 && (
          <span className="flex items-center gap-1 bg-yellow-400/20 text-yellow-200 text-xs px-2 py-0.5 rounded-full">
            <Trophy size={11} /> {reviewCount} cần xem
          </span>
        )}
        <span className="text-white/60 text-xs">
          {(section.topics ?? []).length} chủ đề
        </span>

        {/* Color picker */}
        <label title="Đổi màu section" className="cursor-pointer">
          <input
            type="color"
            className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent"
            value={section.color}
            onChange={(e) =>
              onUpdateSection(section.id, { color: e.target.value })
            }
          />
        </label>

        {/* Delete section */}
        <button
          className="text-white/40 hover:text-red-300 transition-colors"
          onClick={() => onDeleteSection(section.id)}
          title="Xóa section"
        >
          <Trash2 size={15} />
        </button>
      </div>

      {/* Topics list */}
      {!collapsed && (
        <div className="bg-gray-800/60 backdrop-blur-sm">
          {/* Column headers */}
          <div className="grid grid-cols-[2fr_1fr_1fr_1fr] gap-2 px-12 py-2 text-xs font-semibold text-white/40 uppercase tracking-wider border-b border-white/10">
            <span>Nội dung</span>
            <span>Nguồn</span>
            <span>Ghi chú</span>
            <span>Link bài</span>
          </div>

          <div className="p-2 flex flex-col gap-1">
            <SortableContext
              items={topics.map((t) => t.id)}
              strategy={verticalListSortingStrategy}
            >
              {topics.map((topic) => (
                <TopicRow
                  key={topic.id}
                  topic={topic}
                  onUpdate={onUpdateTopic}
                  onDelete={onDeleteTopic}
                />
              ))}
            </SortableContext>

            {topics.length === 0 && (
              <p className="text-center text-white/20 text-sm py-4 italic">
                {filterReview
                  ? "Không có chủ đề cần xem xét"
                  : "Chưa có chủ đề nào"}
              </p>
            )}

            {!filterReview && (
              <button
                className="flex items-center gap-2 text-white/40 hover:text-white transition-colors text-sm py-2 px-3 rounded-lg hover:bg-white/5 w-full"
                onClick={() => onAddTopic(section.id)}
              >
                <Plus size={14} /> Thêm chủ đề
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
