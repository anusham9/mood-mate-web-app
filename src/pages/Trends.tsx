import { ArrowLeft, Star, BarChart3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase'; // adjust path to your client
import { BottomNavigation } from '@/components/BottomNavigation';
import { toast } from '@/hooks/use-toast';

const Trends = () => {
  const navigate = useNavigate();
  const [totalEntries, setTotalEntries] = useState<number>(0);
  const [avgMood, setAvgMood] = useState<number>(0);
  const [voiceNotes, setVoiceNotes] = useState<number>(0);
  const [activeTab, setActiveTab] = useState('trends');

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

  useEffect(() => {
    const fetchStats = async () => {
      // Adjust table/column names based on your schema
      const { data: entriesData, error: entriesError } = await supabase
        .from('entry') // text + voice entries table
        .select('mood_score') // type might be 'text' or 'voice'
        .gte(
          'created_at',
          new Date(new Date().setDate(new Date().getDate() - 7)).toISOString()
        ); // last 7 days

      if (entriesError) {
        console.error('Error fetching entries:', entriesError);
        return;
      }

      if (entriesData) {
        // Total entries
        setTotalEntries(entriesData.length);

        // Average mood (only from text entries if that's your intent)
        const moodVals = entriesData
          .filter((e) => e.mood_score !== null && e.mood_score !== undefined)
          .map((e) => Number(e.mood_score));

        if (moodVals.length > 0) {
          setAvgMood(
            moodVals.reduce((acc, val) => acc + val, 0) / moodVals.length
          );
        }

        // Voice note count
        // setVoiceNotes(entriesData.filter((e) => e.type === 'voice').length);
      }
    };

    fetchStats();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-gradient-to-br from-purple-500 to-pink-500 text-white p-6 rounded-b-3xl">
        <div className="flex items-center justify-between mb-6">
          <Button
            variant="ghost"
            size="icon"
            className="text-white hover:bg-white/20"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft className="h-6 w-6" />
          </Button>
          <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
            <div className="w-10 h-10 bg-gradient-to-br from-orange-300 to-orange-400 rounded-full flex items-center justify-center text-white font-medium">
              😊
            </div>
          </div>
        </div>

        <div>
          <h1 className="text-3xl font-bold mb-2">Your insights</h1>
          <p className="text-white/90 text-lg">Patterns & Trends</p>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Pattern Alert */}
        <Card className="border-orange-200 bg-orange-50">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                <Star className="h-4 w-4 text-orange-500" />
              </div>
              <div>
                <h3 className="font-semibold text-orange-800 mb-1">
                  Pattern Alert
                </h3>
                <p className="text-sm text-orange-700">
                  You often feel anxious on Monday mornings. Consider a calming
                  routine.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Mood Chart */}
        <Card
          className="bg-purple-50 cursor-pointer hover:bg-purple-100 transition-colors"
          onClick={() => navigate('/mood-chart')}
        >
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                <BarChart3 className="h-5 w-5 text-purple-600" />
              </div>
              <h3 className="font-semibold text-purple-800">
                Mood Chart Visualization
              </h3>
            </div>
          </CardContent>
        </Card>

        {/* Summary */}
        <Card>
          <CardContent className="p-6">
            <h3 className="font-semibold text-foreground mb-4">
              This Week's Summary
            </h3>

            <div className="grid grid-cols-3 gap-6 mb-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-green-500 mb-1">
                  {totalEntries}
                </div>
                <div className="text-sm text-muted-foreground">
                  Total Entries
                </div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-purple-500 mb-1">
                  {avgMood.toFixed(1)}
                </div>
                <div className="text-sm text-muted-foreground">Avg Mood</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-orange-500 mb-1">
                  {voiceNotes}
                </div>
                <div className="text-sm text-muted-foreground">Voice Notes</div>
              </div>
            </div>

            <Button
              onClick={() => navigate('/journal')}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white"
            >
              View Text Entries
            </Button>
          </CardContent>
        </Card>
      </div>
      <BottomNavigation activeTab={activeTab} onTabChange={handleTabChange} />
    </div>
  );
};

export default Trends;
