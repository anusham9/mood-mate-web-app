import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { WelcomeHeader } from '@/components/WelcomeHeader';
import { StreakCard } from '@/components/StreakCard';
import { ActionButtons } from '@/components/ActionButtons';
import { ContentCard } from '@/components/ContentCard';
import { BottomNavigation } from '@/components/BottomNavigation';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';

const Home = () => {
  const [activeTab, setActiveTab] = useState('home');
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
    } else {
      toast({
        title: `${tab.charAt(0).toUpperCase() + tab.slice(1)} section`,
        description: 'This feature is coming soon!',
      });
    }
  };

  const handleActionClick = (action: string) => {
    if (action === 'journal') {
      navigate('/journal');
    } else if (action === 'trends') {
      navigate('/trends');
    } else if (action === 'voice note') {
      navigate('/voice/quick');
    } else {
      toast({
        title: `${action.charAt(0).toUpperCase() + action.slice(1)}`,
        description: 'This feature is coming soon!',
      });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="max-w-4xl mx-auto px-6 py-6">
        <WelcomeHeader />
        <StreakCard />

        <ActionButtons
          onTrendsClick={() => handleActionClick('trends')}
          onJournalClick={() => handleActionClick('journal')}
          onVoiceNoteClick={() => handleActionClick('voice note')}
        />

        <ContentCard />

        <Button
          className="w-full h-14 bg-gradient-to-r from-journal-accent to-pink-500 hover:from-journal-accent/90 hover:to-pink-500/90 text-white rounded-2xl font-semibold text-lg shadow-lg"
          onClick={handleContinueToJournal}
        >
          Continue to Journal
        </Button>
      </div>

      <BottomNavigation activeTab={activeTab} onTabChange={handleTabChange} />
    </div>
  );
};

export default Home;
