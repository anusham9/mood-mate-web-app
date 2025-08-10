import { ArrowLeft, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import { useNavigate } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer } from 'recharts';

const MoodChart = () => {
  const navigate = useNavigate();

  const chartData = [
    { date: 'Aug 30', mood1: 1.0, mood2: 1.5 },
    { date: 'Sep 5', mood1: 1.1, mood2: 1.4 },
    { date: 'Sep 10', mood1: 1.3, mood2: 1.5 },
    { date: 'Sep 15', mood1: 1.1, mood2: 1.8 },
    { date: 'Sep 20', mood1: 1.3, mood2: 1.2 },
    { date: 'Sep 25', mood1: 1.2, mood2: 1.6 },
    { date: 'Sep 30', mood1: 1.3, mood2: 1.1 },
    { date: 'Oct 5', mood1: 0.5, mood2: 0.8 },
    { date: 'Oct 31', mood1: 1.4, mood2: 1.7 },
  ];

  const chartConfig = {
    mood1: {
      label: 'Primary Mood',
      color: '#3b82f6',
    },
    mood2: {
      label: 'Secondary Mood',
      color: '#f97316',
    },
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
            <div className="w-10 h-10 bg-gradient-to-br from-orange-300 to-orange-400 rounded-full flex items-center justify-center text-white font-medium relative">
              😊
              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
            </div>
          </div>
        </div>

        <div>
          <h1 className="text-3xl font-bold mb-2">Mood Chart Visualization</h1>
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
                  💡 Pattern Alert
                </h3>
                <p className="text-sm text-orange-700">
                  You often feel anxious on Monday mornings. Consider a calming
                  routine.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Weekly Mood Trend Chart */}
        <Card>
          <CardContent className="p-6">
            <h3 className="font-semibold text-foreground mb-6">
              Weekly Mood Trend
            </h3>

            <ChartContainer config={chartConfig} className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={chartData}
                  margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
                >
                  <XAxis
                    dataKey="date"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: '#6b7280' }}
                  />
                  <YAxis
                    domain={[0.5, 3.0]}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: '#6b7280' }}
                    ticks={[0.5, 1.0, 1.5, 2.0, 2.5, 3.0]}
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line
                    type="monotone"
                    dataKey="mood1"
                    stroke={chartConfig.mood1.color}
                    strokeWidth={3}
                    dot={{
                      fill: chartConfig.mood1.color,
                      strokeWidth: 2,
                      r: 4,
                    }}
                    activeDot={{
                      r: 6,
                      stroke: chartConfig.mood1.color,
                      strokeWidth: 2,
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="mood2"
                    stroke={chartConfig.mood2.color}
                    strokeWidth={3}
                    dot={{
                      fill: chartConfig.mood2.color,
                      strokeWidth: 2,
                      r: 4,
                    }}
                    activeDot={{
                      r: 6,
                      stroke: chartConfig.mood2.color,
                      strokeWidth: 2,
                    }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </ChartContainer>

            <Button
              onClick={() => navigate('/journal')}
              className="w-full mt-6 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white"
            >
              View Text Entries
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default MoodChart;
