import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

interface JournalSearchProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export const JournalSearch = ({ value, onChange, placeholder = "Search your thoughts..." }: JournalSearchProps) => {
  return (
    <div className="relative">
      <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-journal-muted h-4 w-4" />
      <Input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="pl-12 h-12 bg-journal-search border-border/50 text-foreground placeholder:text-journal-muted focus:border-journal-accent focus:ring-journal-accent rounded-xl"
      />
    </div>
  );
};