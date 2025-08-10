import { supabase } from "@/lib/supabase";

const { data: s } = await supabase.auth.getSession();
console.log("jwt?", s.session?.access_token?.slice(0, 12)); 
export async function createEntry(payload: {
  mood_score: number;
  emoji?: string | null;
  text_note?: string | null;
  tags?: string[];
}) {
  const { data, error } = await supabase.functions.invoke("post-entry", {
    body: payload,
  });
  const { data: sessionData } = await supabase.auth.getSession();
console.log('session:', sessionData?.session?.access_token?.slice(0,20));

  if (error) throw error;
  return data;
}
