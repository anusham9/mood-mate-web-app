// import { supabase } from "@/lib/supabase";

// const { data: s } = await supabase.auth.getSession();
// console.log("jwt?", s.session?.access_token?.slice(0, 12)); 

// export async function createEntry(payload: {
//   mood_score: number;
//   emoji?: string | null;
//   text_note?: string | null;
//   tags?: string[];
// }) {
//   const { data: auth } = await supabase.auth.getUser();
//   const userId = auth.user?.id;
//   if (!userId) throw new Error('Not signed in');

//   const { data, error } = await supabase
//     .from('entry')
//     .insert([{ ...payload, user_id: userId }])
//     .select('id')
//     .single();

//   if (error) throw error;
//   return data; // { id: '...' }
// }

// export type EntryRow = {
//   id: string;
//   created_at: string;
//   mood_score: number;       // 1..5
//   mood_score_adj: number | null;
//   emoji: string | null;
//   text_note: string | null;
//   tags: string[] | null;
// };

// export async function listEntries() {
//   const { data, error } = await supabase
//     .from("entry")
//     .select("id, created_at::text, mood_score, mood_score_adj, emoji, text_note, tags") // cast to text
//     .order("created_at", { ascending: false })
//     .limit(50);

//   if (error) throw error;
//   return (data ?? []) as EntryRow[];
// }
import { createClient } from '@supabase/supabase-js';

export type EntryRow = {
  id: string;
  created_at: string;
  mood_score: number;       // 1..5
  mood_score_adj: number | null;
  emoji: string | null;
  text_note: string | null;
  tags: string[] | null;
};

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL!,
  import.meta.env.VITE_SUPABASE_ANON_KEY!
);


// 1..10 mood in your new schema
export async function createEntry(payload: {
  mood_score: number;          // 1..10
  emoji?: string | null;
  text_note?: string | null;
  tags?: string[];
}) {
  const { data: auth } = await supabase.auth.getUser();
  const userId = auth.user?.id;
  if (!userId) throw new Error('Not signed in');

  const { data, error } = await supabase
    .from('entry')
    .insert([{ ...payload, user_id: userId }])
    .select('id')
    .single();

  if (error) throw error;
  return data; // { id: '...' }
}

export async function listEntries() {
  const { data, error } = await supabase
    .from("entry")
    .select("id, created_at::text, mood_score, mood_score_adj, emoji, text_note, tags") // cast to text
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) throw error;
  return (data ?? []) as EntryRow[];
}