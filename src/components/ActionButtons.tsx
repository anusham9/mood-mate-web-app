import { BarChart3, Edit3, Mic } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ActionButtonsProps {
  onTrendsClick?: () => void;
  onJournalClick?: () => void;
  onVoiceNoteClick?: () => void;
  voiceNoteDisabled?: boolean;
}

export const ActionButtons = ({
  onTrendsClick,
  onJournalClick,
  onVoiceNoteClick,
  voiceNoteDisabled,
}: ActionButtonsProps) => {
  return (
    <div className="grid grid-cols-3 gap-4 mb-8">
      <Button
        variant="ghost"
        className="h-20 flex-col gap-2 text-gray-600 hover:text-journal-accent hover:bg-journal-accent/5"
        onClick={onTrendsClick}
      >
        <BarChart3 className="h-6 w-6" />
        <span className="text-sm font-medium">Trends</span>
      </Button>

      <Button
        variant="ghost"
        className="h-20 flex-col gap-2 text-journal-accent bg-journal-accent/10 hover:bg-journal-accent/20"
        onClick={onJournalClick}
      >
        <Edit3 className="h-6 w-6" />
        <span className="text-sm font-medium">Journal</span>
      </Button>

      <Button
        variant="ghost"
        className="h-20 flex-col gap-2 text-gray-600 hover:text-journal-accent hover:bg-journal-accent/5"
        onClick={onVoiceNoteClick}
        disabled={voiceNoteDisabled}
      >
        <Mic className="h-6 w-6" />
        <span className="text-sm font-medium">Voice Note</span>
      </Button>
    </div>
  );
};
