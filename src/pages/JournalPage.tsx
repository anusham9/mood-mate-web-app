import { useState } from 'react';
import { JournalCard } from '@/components/JournalCard';
import { JournalSearch } from '@/components/JournalSearch';
import { AddEntryButton } from '@/components/AddEntryButton';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router';
import { BottomNavigation } from '@/components/BottomNavigation';

interface JournalEntry {
  id: string;
  title: string;
  content: string;
  date: string;
}

const Journal = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('journal');
  const navigate = useNavigate();
  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    if (tab === 'home') {
      navigate('/');
    } else if (tab === 'profile') {
      navigate('/profile');
    } else if (tab === 'trends') {
      navigate('/trends');
    } else if (tab === 'journal') {
      navigate('/journal');
    } else {
      toast({
        title: `${tab.charAt(0).toUpperCase() + tab.slice(1)} section`,
        description: 'This feature is coming soon!',
      });
    }
  };
  // Sample journal entries
  const [entries] = useState<JournalEntry[]>([
    {
      id: '1',
      title: 'Morning Reflections',
      content:
        'Today I woke up feeling grateful for the simple things in life. The morning sun streaming through my window reminded me how beautiful each day can be when we take time to notice.',
      date: '2024-01-15',
    },
    {
      id: '2',
      title: 'Weekend Adventures',
      content:
        "Spent the day hiking in the mountains with friends. There's something magical about being surrounded by nature and good company. The view from the summit was absolutely breathtaking.",
      date: '2024-01-13',
    },
    {
      id: '3',
      title: 'Learning Something New',
      content:
        "Started learning to play guitar today. My fingers are sore but I'm excited about the journey ahead. Music has always been a passion of mine.",
      date: '2024-01-10',
    },
    {
      id: '4',
      title: 'Quiet Evening',
      content:
        "Sometimes the best moments are the quiet ones. Tonight I'm just sitting with a cup of tea, reading a good book, and appreciating the peace.",
      date: '2024-01-08',
    },
  ]);

  const filteredEntries = entries.filter(
    (entry) =>
      entry.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAddEntry = () => {
    toast({
      title: 'Ready to write?',
      description: 'New entry functionality coming soon!',
    });
  };

  const handleCardClick = (entry: JournalEntry) => {
    toast({
      title: entry.title,
      description: 'Full entry view coming soon!',
    });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border/50 bg-background/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold text-foreground">My Journal</h1>
            <AddEntryButton />
          </div>

          <JournalSearch value={searchTerm} onChange={setSearchTerm} />
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-6 py-8">
        {filteredEntries.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-journal-muted text-lg">
              {searchTerm
                ? 'No entries found matching your search.'
                : 'No journal entries yet.'}
            </p>
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="text-journal-accent hover:underline mt-2"
              >
                Clear search
              </button>
            )}
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {filteredEntries.map((entry) => (
              <JournalCard
                key={entry.id}
                entry={entry}
                onClick={() => handleCardClick(entry)}
              />
            ))}
          </div>
        )}
      </div>
      <BottomNavigation activeTab={activeTab} onTabChange={handleTabChange} />
    </div>
  );
};

export default Journal;
