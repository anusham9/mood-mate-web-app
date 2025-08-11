import { formatDistanceToNowStrict, parseISO } from "date-fns";

export function moodTo10(score1to5: number, adjusted?: number | null) {
  const s = typeof adjusted === "number" ? adjusted : score1to5;
  return Math.round(s * 2); // 1..5 -> 2..10
}


export function timeAgo(value: string | Date) {
  if (!value) return "";
  const dateObj = value instanceof Date ? value : new Date(value);  // if (isNaN(dateObj.getTime())) return "";
  return dateObj;
}