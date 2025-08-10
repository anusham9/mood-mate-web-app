import { Card, CardContent } from "@/components/ui/card";

interface JournalEntry {
  id: string;
  title: string;
  content: string;
  date: string;
}

interface JournalCardProps {
  entry: JournalEntry;
  onClick?: () => void;
}

export const JournalCard = ({ entry, onClick }: JournalCardProps) => {
  return (
    <Card 
      className="bg-journal-card hover:shadow-lg transition-all duration-200 cursor-pointer border border-border/50 hover:border-journal-accent/20"
      onClick={onClick}
      style={{
        boxShadow: '0 4px 20px -4px hsl(var(--journal-card-shadow) / 0.1)'
      }}
    >
      <CardContent className="p-6">
        <div className="space-y-3">
          <div className="flex items-start justify-between">
            <h3 className="font-semibold text-lg text-foreground leading-tight line-clamp-2">
              {entry.title}
            </h3>
          </div>
          
          <p className="text-journal-muted text-sm leading-relaxed line-clamp-3">
            {entry.content}
          </p>
          
          <div className="pt-2">
            <span className="text-xs text-journal-muted font-medium">
              {new Date(entry.date).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric'
              })}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};