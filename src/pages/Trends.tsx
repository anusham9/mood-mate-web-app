import { ArrowLeft, Star, BarChart3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useNavigate } from 'react-router-dom';
import { BottomNavigation } from '@/components/BottomNavigation';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';

const Trends = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('trends');
  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    if (tab === 'home') {
      navigate('/');
    } else if (tab === 'journal') {
      navigate('/journal');
    } else if (tab === 'profile') {
      navigate('/profile');
    } else if (tab === 'trends') {
      navigate('/trends');
    } else {
      toast({
        title: `${tab.charAt(0).toUpperCase() + tab.slice(1)} section`,
        description: 'This feature is coming soon!',
      });
    }
  };
  return (
    <div className="min-h-screen bg-background">
      {/* Header with purple gradient */}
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

        {/* Mood Chart Visualization */}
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

        {/* This Week's Summary */}
        <Card>
          <CardContent className="p-6">
            <h3 className="font-semibold text-foreground mb-4">
              This Week's Summary
            </h3>

            <div className="grid grid-cols-3 gap-6 mb-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-green-500 mb-1">0</div>
                <div className="text-sm text-muted-foreground">
                  Total Entries
                </div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-purple-500 mb-1">
                  0.0
                </div>
                <div className="text-sm text-muted-foreground">Avg Mood</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-orange-500 mb-1">0</div>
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
