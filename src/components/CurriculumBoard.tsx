"use client";

import { useState, useEffect, useCallback } from "react";
import {
  DndContext,
  DragOverlay,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
  DragOverEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import {
  Plus,
  Filter,
  RefreshCw,
  BookOpen,
  AlertTriangle,
  Copy,
  Check,
  ExternalLink,
  Database,
  Download,
  X,
  Loader2,
} from "lucide-react";
import type { Section, Topic } from "@/lib/types";
import {
  getSections,
  createSection,
  updateSection,
  deleteSection,
  reorderSections,
  createTopic,
  updateTopic,
  deleteTopic,
  reorderTopics,
  moveTopicToSection,
} from "@/lib/api";
import SectionCard from "./SectionCard";

const SCHEMA_SQL = `-- Chạy SQL này trong Supabase SQL Editor

CREATE TABLE IF NOT EXISTS sections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  order_index INTEGER NOT NULL DEFAULT 0,
  color TEXT NOT NULL DEFAULT '#6366f1',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS topics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  section_id UUID NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  order_index INTEGER NOT NULL DEFAULT 0,
  needs_review BOOLEAN NOT NULL DEFAULT false,
  content TEXT,
  source TEXT,
  notes TEXT,
  links TEXT[],
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE topics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all on sections" ON sections FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on topics" ON topics FOR ALL USING (true) WITH CHECK (true);

CREATE INDEX IF NOT EXISTS topics_section_id_idx ON topics(section_id);
CREATE INDEX IF NOT EXISTS topics_order_idx ON topics(section_id, order_index);
CREATE INDEX IF NOT EXISTS sections_order_idx ON sections(order_index);`;

interface Toast {
  id: number;
  message: string;
  type: "success" | "error";
}

export default function CurriculumBoard() {
  const [sections, setSections] = useState<Section[]>([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [filterReview, setFilterReview] = useState(false);
  const [dbError, setDbError] = useState<"none" | "setup" | "error">("none");
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [copied, setCopied] = useState(false);
  const [activeDrag, setActiveDrag] = useState<{
    type: "section" | "topic";
    id: string;
    label?: string;
  } | null>(null);

  function addToast(message: string, type: "success" | "error") {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3500);
  }

  function dismissToast(id: number) {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getSections();
      setSections(data);
      setDbError("none");
    } catch (err: unknown) {
      const msg = (err as { message?: string }).message ?? "";
      const code = (err as { code?: string }).code ?? "";
      if (
        code === "42P01" ||
        code === "PGRST205" ||
        msg.includes("does not exist") ||
        msg.includes("schema cache")
      ) {
        setDbError("setup");
      } else {
        setDbError("error");
        addToast(`Lỗi kết nối: ${msg || "Không thể tải dữ liệu"}`, "error");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleSeed() {
    setSeeding(true);
    try {
      const res = await fetch("/api/seed", { method: "POST" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Seed that bai");
      addToast("Đã tải giáo án mặc định thành công!", "success");
      await load();
    } catch (err: unknown) {
      addToast(
        (err as { message?: string }).message ?? "Lỗi khi tải giáo án",
        "error",
      );
    } finally {
      setSeeding(false);
    }
  }

  async function handleCopySQL() {
    await navigator.clipboard.writeText(SCHEMA_SQL);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  async function handleAddSection() {
    const color = `hsl(${Math.floor(Math.random() * 360)}, 60%, 50%)`;
    try {
      const s = await createSection("Section mới", color, sections.length);
      setSections((prev) => [...prev, { ...s, topics: [] }]);
    } catch {
      addToast("Lỗi khi tạo section mới", "error");
    }
  }

  async function handleUpdateSection(id: string, updates: Partial<Section>) {
    setSections((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...updates } : s)),
    );
    try {
      await updateSection(id, updates);
    } catch {
      addToast("Lỗi khi lưu thay đổi section", "error");
      await load();
    }
  }

  async function handleDeleteSection(id: string) {
    if (!confirm("Xóa section này và toàn bộ chủ đề bên trong?")) return;
    setSections((prev) => prev.filter((s) => s.id !== id));
    try {
      await deleteSection(id);
    } catch {
      addToast("Lỗi khi xóa section", "error");
      await load();
    }
  }

  async function handleAddTopic(sectionId: string) {
    const section = sections.find((s) => s.id === sectionId);
    const orderIndex = (section?.topics ?? []).length;
    try {
      const t = await createTopic(sectionId, "Chủ đề mới", orderIndex);
      setSections((prev) =>
        prev.map((s) =>
          s.id === sectionId ? { ...s, topics: [...(s.topics ?? []), t] } : s,
        ),
      );
    } catch {
      addToast("Lỗi khi thêm chủ đề", "error");
    }
  }

  async function handleUpdateTopic(id: string, updates: Partial<Topic>) {
    setSections((prev) =>
      prev.map((s) => ({
        ...s,
        topics: (s.topics ?? []).map((t) =>
          t.id === id ? { ...t, ...updates } : t,
        ),
      })),
    );
    try {
      await updateTopic(id, updates);
    } catch {
      addToast("Lỗi khi lưu thay đổi chủ đề", "error");
      await load();
    }
  }

  async function handleDeleteTopic(id: string) {
    setSections((prev) =>
      prev.map((s) => ({
        ...s,
        topics: (s.topics ?? []).filter((t) => t.id !== id),
      })),
    );
    try {
      await deleteTopic(id);
    } catch {
      addToast("Lỗi khi xóa chủ đề", "error");
      await load();
    }
  }

  function handleDragStart(e: DragStartEvent) {
    const type = e.active.data.current?.type as "section" | "topic";
    const id = String(e.active.id);
    let label: string | undefined;
    if (type === "section") {
      label = sections.find((s) => s.id === id)?.title;
    } else {
      for (const s of sections) {
        const t = s.topics?.find((t) => t.id === id);
        if (t) { label = t.title; break; }
      }
    }
    setActiveDrag({ type, id, label });
  }

  function handleDragOver(e: DragOverEvent) {
    const { active, over } = e;
    if (!over) return;
    const activeType = active.data.current?.type;
    const overType = over.data.current?.type;
    if (activeType === "topic" && overType === "section") {
      const activeSectionId = active.data.current?.sectionId as string;
      const overSectionId = over.id as string;
      if (activeSectionId !== overSectionId) {
        setSections((prev) => {
          const activeSection = prev.find((s) => s.id === activeSectionId);
          const topic = activeSection?.topics?.find((t) => t.id === active.id);
          if (!topic) return prev;
          return prev.map((s) => {
            if (s.id === activeSectionId)
              return { ...s, topics: (s.topics ?? []).filter((t) => t.id !== topic.id) };
            if (s.id === overSectionId)
              return { ...s, topics: [...(s.topics ?? []), { ...topic, section_id: overSectionId }] };
            return s;
          });
        });
      }
    }
  }

  async function handleDragEnd(e: DragEndEvent) {
    const { active, over } = e;
    setActiveDrag(null);
    if (!over || active.id === over.id) return;
    const activeType = active.data.current?.type;

    if (activeType === "section") {
      const oldIndex = sections.findIndex((s) => s.id === active.id);
      const newIndex = sections.findIndex((s) => s.id === over.id);
      if (oldIndex === -1 || newIndex === -1) return;
      const reordered = arrayMove(sections, oldIndex, newIndex);
      setSections(reordered);
      try {
        await reorderSections(reordered.map((s) => s.id));
      } catch {
        addToast("Lỗi khi sắp xếp lại section", "error");
        await load();
      }
    }

    if (activeType === "topic") {
      const activeSectionId = active.data.current?.sectionId as string;
      const overSectionId =
        (over.data.current?.sectionId as string) ??
        (over.data.current?.type === "section" ? (over.id as string) : activeSectionId);

      if (activeSectionId === overSectionId) {
        const section = sections.find((s) => s.id === activeSectionId);
        if (!section) return;
        const topics = section.topics ?? [];
        const oldIdx = topics.findIndex((t) => t.id === active.id);
        const newIdx = topics.findIndex((t) => t.id === over.id);
        if (oldIdx === -1 || newIdx === -1) return;
        const reordered = arrayMove(topics, oldIdx, newIdx);
        setSections((prev) =>
          prev.map((s) =>
            s.id === activeSectionId ? { ...s, topics: reordered } : s,
          ),
        );
        try {
          await reorderTopics(activeSectionId, reordered.map((t) => t.id));
        } catch {
          addToast("Lỗi khi sắp xếp lại chủ đề", "error");
          await load();
        }
      } else {
        const section = sections.find((s) => s.id === overSectionId);
        const newIndex = Math.max(0, (section?.topics ?? []).length - 1);
        try {
          await moveTopicToSection(String(active.id), overSectionId, newIndex);
        } catch {
          addToast("Lỗi khi chuyển chủ đề", "error");
          await load();
        }
      }
    }
  }

  const totalTopics = sections.reduce((sum, s) => sum + (s.topics?.length ?? 0), 0);
  const reviewTopics = sections.reduce(
    (sum, s) => sum + (s.topics?.filter((t) => t.needs_review).length ?? 0),
    0,
  );

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 items-end">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl text-sm font-medium max-w-sm ${
              t.type === "success"
                ? "bg-emerald-600 text-white"
                : "bg-red-600 text-white"
            }`}
          >
            {t.type === "success" ? <Check size={16} /> : <AlertTriangle size={16} />}
            <span className="flex-1">{t.message}</span>
            <button className="opacity-60 hover:opacity-100 ml-1" onClick={() => dismissToast(t.id)}>
              <X size={14} />
            </button>
          </div>
        ))}
      </div>

      <header className="sticky top-0 z-40 bg-gray-900/80 backdrop-blur border-b border-white/10 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BookOpen size={22} className="text-indigo-400" />
            <h1 className="text-xl font-bold">Lộ trình Giáo án Lập trình</h1>
          </div>
          <div className="flex items-center gap-2">
            {!loading && dbError === "none" && (
              <>
                <span className="text-sm text-white/40">{totalTopics} chủ đề</span>
                {reviewTopics > 0 && (
                  <span className="flex items-center gap-1 text-sm text-yellow-400">
                    <AlertTriangle size={13} /> {reviewTopics}
                  </span>
                )}
                <button
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition-colors ${
                    filterReview
                      ? "bg-yellow-500/20 text-yellow-300 border border-yellow-500/30"
                      : "bg-white/5 text-white/60 hover:bg-white/10"
                  }`}
                  onClick={() => setFilterReview((f) => !f)}
                >
                  <Filter size={13} />
                  Cần xem xét
                </button>
                {sections.length === 0 && (
                  <button
                    disabled={seeding}
                    onClick={handleSeed}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm bg-emerald-600/20 text-emerald-300 border border-emerald-600/30 hover:bg-emerald-600/30 transition-colors disabled:opacity-50"
                  >
                    {seeding ? <Loader2 size={13} className="animate-spin" /> : <Download size={13} />}
                    Tải giáo án mặc định
                  </button>
                )}
              </>
            )}
            <button
              className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors"
              onClick={load}
              title="Làm mới"
            >
              <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            </button>
            {dbError === "none" && (
              <button
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 font-semibold text-sm transition-colors"
                onClick={handleAddSection}
              >
                <Plus size={15} /> Thêm section
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6">
        {loading && (
          <div className="flex items-center justify-center py-32 text-white/40 gap-3">
            <Loader2 size={22} className="animate-spin" />
            <span>Đang tải...</span>
          </div>
        )}

        {!loading && dbError === "setup" && (
          <div className="max-w-2xl mx-auto mt-10">
            <div className="bg-gray-800 border border-amber-500/30 rounded-2xl p-8">
              <div className="flex items-center gap-3 mb-5">
                <div className="p-2.5 bg-amber-500/15 rounded-xl">
                  <Database size={22} className="text-amber-400" />
                </div>
                <div>
                  <h2 className="text-lg font-bold">Database chưa được thiết lập</h2>
                  <p className="text-sm text-white/50">Bạn cần tạo bảng trong Supabase trước</p>
                </div>
              </div>
              <div className="space-y-5">
                <div>
                  <p className="text-sm font-semibold text-white/70 mb-2">Bước 1 — Mở Supabase SQL Editor:</p>
                  <a
                    href="https://supabase.com/dashboard/project/lyizttlazqfcduimbxgn/sql/new"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600/20 border border-indigo-500/30 rounded-lg text-indigo-300 hover:bg-indigo-600/30 text-sm transition-colors"
                  >
                    <ExternalLink size={14} /> Mở Supabase SQL Editor
                  </a>
                </div>
                <div>
                  <p className="text-sm font-semibold text-white/70 mb-2">Bước 2 — Chạy SQL này:</p>
                  <div className="relative">
                    <pre className="bg-gray-950 rounded-xl p-4 text-xs text-green-300 overflow-auto max-h-56 leading-relaxed whitespace-pre-wrap">
                      {SCHEMA_SQL}
                    </pre>
                    <button
                      onClick={handleCopySQL}
                      className="absolute top-3 right-3 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white/70 text-xs transition-colors"
                    >
                      {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                      {copied ? "Đã copy!" : "Copy"}
                    </button>
                  </div>
                </div>
                <div>
                  <p className="text-sm font-semibold text-white/70 mb-2">Bước 3 — Sau khi chạy SQL, tải dữ liệu giáo án:</p>
                  <div className="flex gap-2">
                    <button
                      onClick={load}
                      className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-sm text-white/70 transition-colors"
                    >
                      <RefreshCw size={14} /> Kiểm tra lại
                    </button>
                    <button
                      onClick={handleSeed}
                      disabled={seeding}
                      className="flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-sm font-semibold transition-colors disabled:opacity-50"
                    >
                      {seeding ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
                      Tải giáo án mặc định
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {!loading && dbError === "error" && (
          <div className="max-w-lg mx-auto mt-16 bg-red-950/40 border border-red-500/30 rounded-2xl p-8 text-center">
            <AlertTriangle size={36} className="text-red-400 mx-auto mb-4" />
            <h2 className="text-lg font-bold mb-2">Không thể kết nối database</h2>
            <p className="text-sm text-white/50 mb-5">
              Kiểm tra lại biến môi trường Supabase trong <code className="text-red-300">.env.local</code>
            </p>
            <button
              onClick={load}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-sm mx-auto transition-colors"
            >
              <RefreshCw size={14} /> Thử lại
            </button>
          </div>
        )}

        {!loading && dbError === "none" && (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={sections.map((s) => s.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="flex flex-col gap-4">
                {sections.map((section) => (
                  <SectionCard
                    key={section.id}
                    section={section}
                    onUpdateSection={handleUpdateSection}
                    onDeleteSection={handleDeleteSection}
                    onAddTopic={handleAddTopic}
                    onUpdateTopic={handleUpdateTopic}
                    onDeleteTopic={handleDeleteTopic}
                    filterReview={filterReview}
                  />
                ))}
              </div>
            </SortableContext>

            <DragOverlay>
              {activeDrag?.type === "section" && (
                <div className="bg-gray-800 rounded-xl px-4 py-3 font-bold text-white shadow-2xl border border-white/20 opacity-90">
                  {activeDrag.label ?? "Section"}
                </div>
              )}
              {activeDrag?.type === "topic" && (
                <div className="bg-gray-800 rounded-lg px-4 py-2 text-sm text-white shadow-2xl border border-white/20 opacity-90 max-w-xs truncate">
                  {activeDrag.label ?? "Chủ đề"}
                </div>
              )}
            </DragOverlay>
          </DndContext>
        )}

        {!loading && dbError === "none" && sections.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 text-white/30 gap-5">
            <BookOpen size={52} className="opacity-30" />
            <div className="text-center">
              <p className="text-lg font-medium text-white/40">Chưa có nội dung nào</p>
              <p className="text-sm mt-1">Tải giáo án mặc định hoặc tạo section mới</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleSeed}
                disabled={seeding}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm transition-colors disabled:opacity-50"
              >
                {seeding ? <Loader2 size={15} className="animate-spin" /> : <Download size={15} />}
                Tải giáo án mặc định
              </button>
              <button
                onClick={handleAddSection}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-white/20 hover:bg-white/5 text-white/60 hover:text-white text-sm transition-colors"
              >
                <Plus size={15} /> Tạo section mới
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
