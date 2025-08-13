import { Card, CardContent } from '@/components/ui/card';
import { Trophy } from 'lucide-react';
import { useStreak } from '@/hooks/use-streak';

export const StreakCard = () => {
  const { streak, loading, error } = useStreak();

  const title = loading
    ? 'Checking your streak…'
    : error
    ? 'Streak unavailable'
    : streak > 0
    ? `${streak} day${streak === 1 ? '' : 's'} in a row!`
    : 'Start your streak today';

  const subtitle = loading
    ? 'Pulling your recent entries…'
    : error
    ? 'We couldn’t retrieve your streak right now.'
    : streak > 0
    ? `Congratulations on journaling for ${streak} day${
        streak === 1 ? '' : 's'
      } in a row!`
    : 'Make a quick entry to begin your streak.';

  return (
    <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-2 border-journal-accent/20 mb-6">
      <CardContent className="p-6">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
            <Trophy className="h-6 w-6 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-800 mb-1">{title}</h3>
            <p className="text-gray-600">{subtitle}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
