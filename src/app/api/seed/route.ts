import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

const CURRICULUM: Array<{
  title: string;
  color: string;
  topics: Array<{
    title: string;
    needs_review: boolean;
    source?: string;
    notes?: string;
  }>;
}> = [
  {
    title: "E1 - Nhập môn C++",
    color: "#10b981",
    topics: [
      {
        title: "Hướng dẫn cài đặt, cin, cout, if, for, while",
        needs_review: false,
        source: "Codelearn",
      },
      {
        title: "Mảng, string, sort, vector, file",
        needs_review: false,
        source: "Codelearn",
      },
      { title: "Brute force, count, index", needs_review: false },
      { title: "Hàm, Đệ quy", needs_review: false },
      { title: "Backtrack + Branch & Bound", needs_review: false },
      { title: "Contest tổng hợp E1", needs_review: false },
    ],
  },
  {
    title: "E2 - Thuật toán cơ bản",
    color: "#3b82f6",
    topics: [
      { title: "Prefix sum, min, max, different array", needs_review: false },
      { title: "Two pointer", needs_review: false },
      { title: "Sliding Window", needs_review: false },
      { title: "Binary Search, Binary Search on Answer", needs_review: false },
      { title: "Greedy + Custom sort", needs_review: false },
      { title: "Meet in the middle", needs_review: true },
      { title: "Hashing", needs_review: false },
      { title: "Implementation / Simulation", needs_review: false },
      { title: "Contest tổng hợp E2", needs_review: false },
    ],
  },
  {
    title: "M0-M3 - Toán học",
    color: "#8b5cf6",
    topics: [
      { title: "Modular Arithmetic", needs_review: false },
      { title: "Fast Power", needs_review: false },
      { title: "GCD / LCM", needs_review: false },
      { title: "Sieve of Eratosthenes", needs_review: false },
      { title: "Combinatorics nCr", needs_review: false },
      { title: "Modular Inverse", needs_review: false },
      { title: "Matrix Exponentiation", needs_review: false },
      { title: "Inclusion Exclusion", needs_review: false },
    ],
  },
  {
    title: "M1 - CTDL cơ bản",
    color: "#f59e0b",
    topics: [
      { title: "Stack, queue, deque", needs_review: false },
      { title: "Priority Queue", needs_review: false },
      { title: "Set & Map, STL", needs_review: false },
      { title: "Bitwise", needs_review: false },
      { title: "Struct & Custom Comparator", needs_review: false },
      { title: "Coordinate Compression", needs_review: false },
      { title: "Contest tổng hợp M1", needs_review: false },
    ],
  },
  {
    title: "M2 - Quy hoạch động cơ bản",
    color: "#ef4444",
    topics: [
      { title: "Intro to DP & State Design", needs_review: false },
      { title: "Knapsack DP", needs_review: false },
      { title: "Paths on Grids", needs_review: false },
      { title: "LIS", needs_review: false },
      { title: "Range DP", needs_review: false },
      { title: "Matrix", needs_review: false },
      { title: "Contest tổng hợp M2", needs_review: false },
    ],
  },
  {
    title: "M3 - Đồ thị",
    color: "#06b6d4",
    topics: [
      { title: "Intro to Graph", needs_review: false },
      {
        title: "BFS, BFS 0-1",
        needs_review: true,
        notes: "BFS 0-1 chắc không có đầu",
      },
      { title: "DFS, DFS Tree", needs_review: false },
      { title: "Topological Sort, DP on DAG", needs_review: false },
      { title: "DSU", needs_review: false },
      { title: "Shortest Path in DAG", needs_review: false },
      { title: "Dijkstra", needs_review: false },
      { title: "Floyd-Warshall, Bellman-Ford", needs_review: true },
      {
        title: "Bridge & Articulation Point",
        needs_review: true,
        notes: "Cái này thi tính có không? Cần hỏi Baku Kuro",
      },
      { title: "Contest tổng hợp M3", needs_review: false },
    ],
  },
  {
    title: "H1 - CTDL nâng cao",
    color: "#84cc16",
    topics: [
      { title: "Tree Basics", needs_review: false },
      { title: "LCA", needs_review: false },
      {
        title: "Binary Jumping, Sparse Table, RMQ",
        needs_review: true,
        notes: "Cái này chắc cũng nên suy nghĩ để cho lên thi tính",
      },
      { title: "Euler Tour Technique", needs_review: false },
      { title: "Fenwick Tree", needs_review: false },
      { title: "Segment Tree", needs_review: false },
      { title: "Segment Tree Lazy", needs_review: false },
      { title: "Walk on Segment Tree", needs_review: false },
      { title: "MST, Kruskal, Prim", needs_review: false },
      { title: "Contest tổng hợp H1", needs_review: false },
    ],
  },
  {
    title: "H2 - Thuật toán nâng cao",
    color: "#f97316",
    topics: [
      { title: "Small-to-large merging", needs_review: false },
      { title: "Mo's Algorithm", needs_review: false },
      { title: "Trie", needs_review: false },
      { title: "KMP", needs_review: false },
      { title: "Z Algorithm", needs_review: true },
      { title: "Rolling Hash", needs_review: false },
      { title: "Manacher", needs_review: false },
      { title: "Cycle, SCC, BCC", needs_review: false },
      { title: "Digit DP", needs_review: false },
      { title: "Bitmask DP", needs_review: false },
      { title: "Contest tổng hợp H2", needs_review: false },
    ],
  },
  {
    title: "X - Chuyên sâu",
    color: "#ec4899",
    topics: [
      { title: "HLD", needs_review: false },
      { title: "Centroid Decomposition", needs_review: false },
      { title: "Optimization DP", needs_review: false },
      { title: "Parallel Binary Search", needs_review: false },
      { title: "DP on Tree", needs_review: false },
      { title: "DP on Tree - All Roots", needs_review: false },
      { title: "DP Divide and Conquer", needs_review: false },
      { title: "DP SOS", needs_review: false },
      { title: "DP Open and Close", needs_review: false },
      {
        title: "Persistent Segment Tree, Persistent Data Structure",
        needs_review: false,
      },
      { title: "Convex Hull Trick", needs_review: false },
      { title: "2-SAT", needs_review: false },
    ],
  },
];

export async function POST() {
  const supabase = createAdminClient();

  // Clear existing data
  await supabase
    .from("topics")
    .delete()
    .neq("id", "00000000-0000-0000-0000-000000000000");
  await supabase
    .from("sections")
    .delete()
    .neq("id", "00000000-0000-0000-0000-000000000000");

  for (let si = 0; si < CURRICULUM.length; si++) {
    const sec = CURRICULUM[si];
    const { data: sectionData, error: sectionError } = await supabase
      .from("sections")
      .insert({ title: sec.title, color: sec.color, order_index: si })
      .select()
      .single();
    if (sectionError) {
      return NextResponse.json(
        { error: sectionError.message },
        { status: 500 },
      );
    }

    for (let ti = 0; ti < sec.topics.length; ti++) {
      const t = sec.topics[ti];
      const { error: topicError } = await supabase.from("topics").insert({
        section_id: sectionData.id,
        title: t.title,
        order_index: ti,
        needs_review: t.needs_review,
        source: t.source ?? null,
        notes: t.notes ?? null,
      });
      if (topicError) {
        return NextResponse.json(
          { error: topicError.message },
          { status: 500 },
        );
      }
    }
  }

  return NextResponse.json({ ok: true, message: "Seeded successfully" });
}
