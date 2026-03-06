import { createClient } from "@/lib/supabase/client";
import type { Section, Topic } from "@/lib/types";

const supabase = createClient();

// ── Sections ─────────────────────────────────────────────────────
export async function getSections(): Promise<Section[]> {
  const { data, error } = await supabase
    .from("sections")
    .select("*, topics(*)")
    .order("order_index");
  if (error) throw error;
  // sort topics inside each section
  return (data ?? []).map((s: Section) => ({
    ...s,
    topics: (s.topics ?? []).sort((a, b) => a.order_index - b.order_index),
  }));
}

export async function createSection(
  title: string,
  color: string,
  order_index: number,
): Promise<Section> {
  const { data, error } = await supabase
    .from("sections")
    .insert({ title, color, order_index })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateSection(
  id: string,
  updates: Partial<Pick<Section, "title" | "color" | "order_index">>,
): Promise<void> {
  const { error } = await supabase
    .from("sections")
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw error;
}

export async function deleteSection(id: string): Promise<void> {
  const { error } = await supabase.from("sections").delete().eq("id", id);
  if (error) throw error;
}

export async function reorderSections(ids: string[]): Promise<void> {
  const updates = ids.map((id, i) =>
    supabase.from("sections").update({ order_index: i }).eq("id", id),
  );
  await Promise.all(updates);
}

// ── Topics ────────────────────────────────────────────────────────
export async function createTopic(
  section_id: string,
  title: string,
  order_index: number,
): Promise<Topic> {
  const { data, error } = await supabase
    .from("topics")
    .insert({ section_id, title, order_index, needs_review: false })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateTopic(
  id: string,
  updates: Partial<
    Pick<
      Topic,
      | "title"
      | "needs_review"
      | "content"
      | "source"
      | "notes"
      | "links"
      | "order_index"
      | "section_id"
    >
  >,
): Promise<void> {
  const { error } = await supabase
    .from("topics")
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw error;
}

export async function deleteTopic(id: string): Promise<void> {
  const { error } = await supabase.from("topics").delete().eq("id", id);
  if (error) throw error;
}

export async function reorderTopics(
  sectionId: string,
  ids: string[],
): Promise<void> {
  const updates = ids.map((id, i) =>
    supabase
      .from("topics")
      .update({ order_index: i })
      .eq("id", id)
      .eq("section_id", sectionId),
  );
  await Promise.all(updates);
}

export async function moveTopicToSection(
  topicId: string,
  newSectionId: string,
  newOrderIndex: number,
): Promise<void> {
  const { error } = await supabase
    .from("topics")
    .update({
      section_id: newSectionId,
      order_index: newOrderIndex,
      updated_at: new Date().toISOString(),
    })
    .eq("id", topicId);
  if (error) throw error;
}
