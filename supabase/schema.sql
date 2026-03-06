-- Run this SQL in your Supabase SQL editor to set up the schema

-- Table for curriculum levels/sections (E1, E2, M0-M3, M1, M2, M3, H1, H2, X)
CREATE TABLE IF NOT EXISTS sections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  order_index INTEGER NOT NULL DEFAULT 0,
  color TEXT NOT NULL DEFAULT '#6366f1',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Table for topics within each section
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

-- Enable Row Level Security
ALTER TABLE sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE topics ENABLE ROW LEVEL SECURITY;

-- Public read/write policies (adjust for auth if needed)
CREATE POLICY "Allow all on sections" ON sections FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on topics" ON topics FOR ALL USING (true) WITH CHECK (true);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS topics_section_id_idx ON topics(section_id);
CREATE INDEX IF NOT EXISTS topics_order_idx ON topics(section_id, order_index);
CREATE INDEX IF NOT EXISTS sections_order_idx ON sections(order_index);

-- To populate with default curriculum data, use the /api/seed endpoint after creating these tables.
