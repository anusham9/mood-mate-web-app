import { useQuery } from "@tanstack/react-query";
import { listEntries } from "./api";

export function useEntries() {
  return useQuery({
    queryKey: ["entries"],
    queryFn: listEntries,
    staleTime: 60_000,
  });
}