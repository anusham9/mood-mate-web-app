import { useEffect, useMemo, useState } from 'react';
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
import { createClient } from '@supabase/supabase-js';
import { format } from 'date-fns';

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL!,
  import.meta.env.VITE_SUPABASE_ANON_KEY!
);

type TrendPoint = { date: string; mood1: number; mood2: number };

const MoodChart = () => {
  const navigate = useNavigate();
  const [chartData, setChartData] = useState<TrendPoint[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Choose your window + bucket granularity
  const end = useMemo(() => new Date(), []);
  const start = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30); // last 30 days
    return d;
  }, []);
  const bucket = 'day'; // 'day' | 'week' | 'month'
  const tz = 'America/Los_Angeles'; // or fetch from /settings

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setErrorMsg(null);

      // Call RPC
      const { data, error } = await supabase.rpc('mood_trend', {
        start_ts: start.toISOString(),
        end_ts: end.toISOString(),
        bucket,
        tz,
      });

      if (error) {
        setErrorMsg(error.message);
        setLoading(false);
        return;
      }

      // Map to recharts shape
      const rows: TrendPoint[] = (data ?? []).map((r: any) => ({
        date: format(
          new Date(r.bucket_start),
          bucket === 'day' ? 'MMM d' : 'MMM d'
        ),
        mood1: Number(r.mood1 ?? 0),
        mood2: Number(r.mood2 ?? 0),
      }));

      setChartData(rows);
      setLoading(false);
    };

    fetchData();
  }, [start, end, bucket, tz]);

  const chartConfig = {
    mood1: { label: 'Primary Mood', color: '#3b82f6' },
    mood2: { label: 'Secondary Mood', color: '#f97316' },
  };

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
            <div className="w-10 h-10 bg-gradient-to-br from-orange-300 to-orange-400 rounded-full flex items-center justify-center text-white font-medium relative">
              😊
              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white" />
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
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-semibold text-foreground">
                Mood Trend ({bucket})
              </h3>
              {loading && (
                <span className="text-sm text-muted-foreground">Loading…</span>
              )}
              {errorMsg && (
                <span className="text-sm text-red-500">{errorMsg}</span>
              )}
            </div>

            <ChartContainer
              config={chartConfig as any}
              className="h-[300px] w-full"
            >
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
                    domain={[1, 5]} // mood_score is 1..5
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: '#6b7280' }}
                    ticks={[1, 2, 3, 4, 5]}
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line
                    type="monotone"
                    dataKey="mood1"
                    name="Primary Mood"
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
                    name="Secondary/Adjusted"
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

            <Button className="w-full mt-6 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white">
              View Text Entries
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default MoodChart;
