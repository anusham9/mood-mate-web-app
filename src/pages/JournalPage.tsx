import { useMemo, useState } from 'react';
import { JournalCard } from '@/components/JournalCard';
import { JournalSearch } from '@/components/JournalSearch';
import { AddEntryButton } from '@/components/AddEntryButton';
import { useToast } from '@/hooks/use-toast';
import { useEntries } from '@/features/journal/useEntries';
import { moodTo10, timeAgo } from '@/features/journal/format';
import { BottomNavigation } from '@/components/BottomNavigation';
import { useNavigate } from 'react-router-dom';

const Journal = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const { data: rows = [], isLoading, isError, error } = useEntries();
  const [activeTab, setActiveTab] = useState('journal');
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleContinueToJournal = () => {
    navigate('/journal');
  };

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    if (tab === 'journal') {
      navigate('/journal');
    } else if (tab === 'trends') {
      navigate('/trends');
    } else if (tab === 'profile') {
      navigate('/profile');
    } else if (tab === 'home') {
      navigate('/');
    } else {
      toast({
        title: `${tab.charAt(0).toUpperCase() + tab.slice(1)} section`,
        description: 'This feature is coming soon!',
      });
    }
  };
  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (e) =>
        (e.text_note ?? '').toLowerCase().includes(q) ||
        (e.emoji ?? '').toLowerCase().includes(q) ||
        (e.tags ?? []).join(' ').toLowerCase().includes(q)
    );
  }, [rows, searchTerm]);

  const handleCardClick = (r: any) => {
    toast({
      title: `${moodTo10(r.mood_score, r.mood_score_adj)}/10`,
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

      {/* Content */}
      <div className="max-w-4xl mx-auto px-6 py-8">
        {isLoading && <p className="text-muted-foreground">Loading…</p>}
        {isError && (
          <p className="text-destructive">
            {(error as any)?.message ?? 'Failed to load entries'}
          </p>
        )}

        {!isLoading && !isError && (
          <>
            {filtered.length === 0 ? (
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
                {filtered.map((r) => {
                  const score10 = moodTo10(r.mood_score, r.mood_score_adj);
                  // Adapt to your JournalCard props: title/content/date
                  return (
                    <JournalCard
                      key={r.id}
                      entry={{
                        id: r.id,
                        // Badge like "8/10"
                        title: `${score10}/10`,
                        // Show emoji + note (fallback if empty)
                        content: `${r.emoji ?? '🙂'} ${
                          r.text_note?.trim() || 'No text added.'
                        }`,
                        // "2h ago"
                        date: timeAgo(r.created_at),
                      }}
                      onClick={() => handleCardClick(r)}
                    />
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
      <BottomNavigation activeTab={activeTab} onTabChange={handleTabChange} />
    </div>
  );
};

export default Journal;
