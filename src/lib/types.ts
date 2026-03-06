export type Section = {
  id: string;
  title: string;
  order_index: number;
  color: string;
  created_at: string;
  updated_at: string;
  topics?: Topic[];
};

export type Topic = {
  id: string;
  section_id: string;
  title: string;
  order_index: number;
  needs_review: boolean;
  content: string | null;
  source: string | null;
  notes: string | null;
  links: string[] | null;
  created_at: string;
  updated_at: string;
};

export type Database = {
  public: {
    Tables: {
      sections: {
        Row: Section;
        Insert: Omit<Section, "id" | "created_at" | "updated_at" | "topics">;
        Update: Partial<
          Omit<Section, "id" | "created_at" | "updated_at" | "topics">
        >;
      };
      topics: {
        Row: Topic;
        Insert: Omit<Topic, "id" | "created_at" | "updated_at">;
        Update: Partial<Omit<Topic, "id" | "created_at" | "updated_at">>;
      };
    };
  };
};
