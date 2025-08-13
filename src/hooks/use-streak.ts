// src/features/journal/hooks/useStreak.ts
import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { formatInTimeZone } from "date-fns-tz";
import { subDays, parseISO } from "date-fns";

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL!,
  import.meta.env.VITE_SUPABASE_ANON_KEY!
);

type StreakState = { streak: number; loading: boolean; error?: string };

const dayKey = (d: Date, tz: string) => formatInTimeZone(d, tz, "yyyy-MM-dd");

export function useStreak(): StreakState {
  const [state, setState] = useState<StreakState>({ streak: 0, loading: true });

  useEffect(() => {
    (async () => {
      try {
        const { data: userRes, error: userErr } = await supabase.auth.getUser();
        if (userErr || !userRes.user) throw new Error("Not signed in");
        const userId = userRes.user.id;

        const { data: settings, error: setErr } = await supabase
          .from("settings")
          .select("timezone")
          .eq("user_id", userId)
          .maybeSingle();
        if (setErr) throw setErr;
        const tz = settings?.timezone || "America/Los_Angeles";

        // Pull ~400d for safety; order desc for quick checks
        const since = subDays(new Date(), 400).toISOString();
        const { data: entries, error: entErr } = await supabase
          .from("entry")
          .select("created_at")
          .eq("user_id", userId)
          .gte("created_at", since)
          .order("created_at", { ascending: false });
        if (entErr) throw entErr;

        const dateSet = new Set(
          (entries ?? []).map((e) => dayKey(parseISO(e.created_at), tz))
        );

        const today = new Date();
        const todayStr = dayKey(today, tz);
        const ydayStr = dayKey(subDays(today, 1), tz);

        // Anchor rule:
        // - If there's an entry today, anchor at today
        // - else if there's an entry yesterday, anchor at yesterday
        // - else streak = 0
        let anchorStr: string | null = null;
        if (dateSet.has(todayStr)) anchorStr = todayStr;
        else if (dateSet.has(ydayStr)) anchorStr = ydayStr;

        if (!anchorStr) {
          setState({ streak: 0, loading: false });
          return;
        }

        // Walk back from the anchor day while contiguous days exist
        let streak = 0;
        let cursor = anchorStr;
        while (dateSet.has(cursor)) {
          streak += 1;
          const [y, m, d] = cursor.split("-").map((n) => parseInt(n, 10));
          const prev = subDays(new Date(y, m - 1, d), 1);
          cursor = dayKey(prev, tz);
        }

        setState({ streak, loading: false });
      } catch (err: any) {
        setState({ streak: 0, loading: false, error: err?.message || "Error" });
      }
    })();
  }, []);

  return state;
}
