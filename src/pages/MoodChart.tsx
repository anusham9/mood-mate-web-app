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
import {
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  format,
  isAfter,
} from 'date-fns';

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL!,
  import.meta.env.VITE_SUPABASE_ANON_KEY!
);

type TrendPoint = { date: string; mood1: number; mood2: number };
type MonthOption = { value: string; label: string; start: Date; end: Date };

const buildMonthOptions = (count = 12): MonthOption[] => {
  const now = new Date();
  const thisMonthStart = startOfMonth(now);
  const opts: MonthOption[] = [];
  for (let i = 0; i < count; i++) {
    const mStart = subMonths(thisMonthStart, i);
    const mEnd = endOfMonth(mStart);
    const value = format(mStart, 'yyyy-MM'); // e.g., "2025-08"
    const label = format(mStart, 'MMMM yyyy'); // e.g., "August 2025"
    opts.push({ value, label, start: mStart, end: mEnd });
  }
  return opts;
};

const MoodChart = () => {
  const navigate = useNavigate();
  const [chartData, setChartData] = useState<TrendPoint[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const tz = 'America/Los_Angeles'; // or fetch from /settings
  const bucket = 'day'; // daily trend within the selected month

  // Month dropdown
  const monthOptions = useMemo(() => buildMonthOptions(12), []);
  const [selectedMonth, setSelectedMonth] = useState<string>(
    monthOptions[0].value
  );

  // Resolve start/end for the selected month
  const { start, end } = useMemo(() => {
    const found = monthOptions.find((m) => m.value === selectedMonth)!;
    // If user selects current month, clamp end to "now" so you don't fetch into the future
    const now = new Date();
    const safeEnd = isAfter(now, found.end) ? found.end : now;
    return { start: found.start, end: safeEnd };
  }, [selectedMonth, monthOptions]);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setErrorMsg(null);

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

      const rows: TrendPoint[] = (data ?? []).map((r: any) => ({
        date: format(new Date(r.bucket_start), 'MMM d'),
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

          {/* Month dropdown */}
          <div className="flex items-center gap-3">
            <label htmlFor="month" className="text-sm text-white/80">
              Month
            </label>
            <select
              id="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="bg-white/20 text-white text-sm rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-white/50"
            >
              {monthOptions.map((m) => (
                <option key={m.value} value={m.value} className="text-black">
                  {m.label}
                </option>
              ))}
            </select>
          </div>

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

        {/* Monthly Mood Trend Chart */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-semibold text-foreground">
                Mood Trend (Day) — {format(start, 'MMMM yyyy')}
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
                    domain={[1, 5]}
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
