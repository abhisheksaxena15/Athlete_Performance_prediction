import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Activity, TrendingUp, Target, Clock, Loader2, AlertCircle, CheckCircle2, XCircle } from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { useToast } from "@/hooks/use-toast";
import { performanceAPI, workoutAPI } from "@/services/api";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts";

interface PerformanceData {
  metrics: {
    totalWorkouts: number;
    totalDuration: number;
    totalDistance?: number;
    avgPace?: number;
    avgSpeed?: number;
    maxSpeed?: number;
    avgCadence?: number;
    avgPower?: number;
    maxPower?: number;
    avgCyclingCadence?: number;
    totalElevationGain?: number;
    totalVolume?: number;
    avgVolume?: number;
    avgHeartRate?: number;
    maxHeartRate?: number;
    trainingLoad: number;
    fitnessScore: number;
    progressTrend: 'improving' | 'stable' | 'declining';
    progressPercentage: number;
  };
  trends: Array<{
    date: string;
    pace?: number;
    speed?: number;
    distance?: number;
    cadence?: number;
    heartRate?: number;
    power?: number;
    trainingLoad: number;
  }>;
  comparisons: Array<{
    metric: string;
    userValue: number;
    datasetAverage: number;
    datasetPercentile: number;
    comparison: 'above_average' | 'average' | 'below_average';
    difference: number;
  }>;
  predictions: Array<{
    metric: string;
    currentValue: number;
    predictedValue: number;
    timeframe: string;
    confidence: number;
    factors: string[];
  }>;
  period: {
    start: string;
    end: string;
    range: string;
  };
}

export default function PerformanceAnalysis() {
  const { toast } = useToast();
  const [sportType, setSportType] = useState<'running' | 'cycling' | 'weightlifting'>("running");
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'quarter' | 'year'>("month");
  const [isLoading, setIsLoading] = useState(false);
  const [data, setData] = useState<PerformanceData | null>(null);
  const [recent, setRecent] = useState<any[]>([]);
  const [removingId, setRemovingId] = useState<string | null>(null);

  useEffect(() => {
    loadAnalysis();
    loadRecent();
  }, [sportType, timeRange]);

  const loadAnalysis = async () => {
    setIsLoading(true);
    try {
      const result = await performanceAPI.getAnalysis(sportType, timeRange);
      // If there are no workouts in this period, show the no-data state
      if (!result?.metrics || result.metrics.totalWorkouts === 0) {
        setData(null);
      } else {
        setData(result);
      }
    } catch (error: any) {
      console.error('Performance analysis error:', error);
      const errorMessage = error.message || "Failed to load performance analysis";
      
      // Check if it's a connection error
      if (errorMessage.includes('Cannot connect to backend')) {
        toast({
          title: "Connection Error",
          description: "Cannot connect to backend server. Please ensure the backend is running on http://localhost:3001",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Error",
          description: errorMessage,
          variant: "destructive",
        });
      }
      
      // Set empty data state so UI doesn't break
      setData(null);
    } finally {
      setIsLoading(false);
    }
  };

  const loadRecent = async () => {
    try {
      const res = await workoutAPI.getWorkouts(20, 0);
      setRecent(res.workouts || []);
    } catch (err) {
      // ignore recent errors to not block analysis UI
      setRecent([]);
    }
  };

  const handleDeleteWorkout = async (id: string) => {
    if (!id) return;
    setRemovingId(id);
    try {
      await workoutAPI.deleteWorkout(id);
      await loadRecent();
      await loadAnalysis();
      toast({ title: 'Workout removed', description: 'Recent workouts and analysis updated.' });
    } catch (error: any) {
      toast({ title: 'Failed to remove workout', description: error?.message || 'Please try again.', variant: 'destructive' });
    } finally {
      setRemovingId(null);
    }
  };

  const formatPace = (pace?: number): string => {
    if (!pace) return "N/A";
    const minutes = Math.floor(pace);
    const seconds = Math.round((pace - minutes) * 60);
    return `${minutes}:${String(seconds).padStart(2, '0')}/km`;
  };

  const formatDuration = (minutes: number): string => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'improving':
        return <TrendingUp className="h-4 w-4 text-green-500" />;
      case 'declining':
        return <TrendingUp className="h-4 w-4 text-red-500 rotate-180" />;
      default:
        return <Activity className="h-4 w-4 text-yellow-500" />;
    }
  };

  const getComparisonIcon = (comparison: string) => {
    switch (comparison) {
      case 'above_average':
        return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case 'below_average':
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <AlertCircle className="h-4 w-4 text-yellow-500" />;
    }
  };

  // Always compute these before any early return so hooks order stays consistent
  const metrics = data?.metrics;
  const trends = data?.trends ?? [];
  const comparisons = data?.comparisons ?? [];
  const predictions = data?.predictions ?? [];

  // Prepare and validate trend data for charts
  const trendData = useMemo(() => {
    if (!Array.isArray(trends)) return [] as any[];
    const parsed = trends
      .filter((t: any) => t && t.date)
      .map((t: any) => ({
        ...t,
        pace: typeof t.pace === 'number' ? t.pace : null,
        speed: typeof t.speed === 'number' ? t.speed : null,
        distance: typeof t.distance === 'number' ? t.distance : null,
        cadence: typeof t.cadence === 'number' ? t.cadence : null,
        heartRate: typeof t.heartRate === 'number' ? t.heartRate : null,
        power: typeof t.power === 'number' ? t.power : null,
        trainingLoad: typeof t.trainingLoad === 'number' ? t.trainingLoad : null,
        date: new Date(t.date).toISOString(),
      }))
      .sort((a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime());
    return parsed;
  }, [trends]);

  // Guards to ensure charts only render when metric data exists
  const hasAny = (key: keyof (typeof trendData)[number]) => trendData.some((d: any) => typeof d?.[key] === 'number' && isFinite(d[key] as any));
  const hasPace = hasAny('pace');
  const hasSpeed = hasAny('speed');
  const hasDistance = hasAny('distance');
  const hasCadence = hasAny('cadence');
  const hasPower = hasAny('power');
  const hasTL = hasAny('trainingLoad');

  // Helpers for sparse data rendering (avoid single-dot charts)
  const countValid = (key: keyof (typeof trendData)[number]) =>
    trendData.filter((d: any) => typeof d?.[key] === 'number' && isFinite(d[key] as any)).length;
  const latestOf = (key: keyof (typeof trendData)[number]) => {
    for (let i = trendData.length - 1; i >= 0; i--) {
      const v = (trendData[i] as any)[key];
      if (typeof v === 'number' && isFinite(v)) return v as number;
    }
    return undefined;
  };
  const sumOf = (key: keyof (typeof trendData)[number]) =>
    trendData.reduce((acc: number, d: any) => acc + (typeof d?.[key] === 'number' && isFinite(d[key] as any) ? (d[key] as number) : 0), 0);

  // Domain helper to avoid flat lines and provide padding
  const getDomain = (
    key: keyof (typeof trendData)[number],
    { padding = 0.1, minLockZero = false }: { padding?: number; minLockZero?: boolean } = {}
  ) => {
    if (!trendData.length) return [0, 1] as [number, number];
    const values = trendData
      .map((d: any) => d?.[key])
      .filter((v: any) => typeof v === 'number' && isFinite(v)) as number[];
    if (!values.length) return [0, 1] as [number, number];
    const min = Math.min(...values);
    const max = Math.max(...values);
    if (min === max) {
      const delta = Math.max(1, Math.abs(max) * 0.1);
      const lo = minLockZero ? 0 : min - delta;
      return [lo, max + delta] as [number, number];
    }
    const range = max - min;
    const pad = range * padding;
    const lo = minLockZero ? 0 : min - pad;
    return [lo, max + pad] as [number, number];
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Performance Analysis</h1>
          <p className="text-muted-foreground mt-2">Analyze your athletic performance across different activities</p>
        </div>
        <Card>
          <CardContent className="p-6 text-center">
            <p className="text-muted-foreground">No data for this sport and time range. Log a workout with required fields (Duration + Distance for running/cycling, or Exercise + Sets + Reps + Weight for weightlifting) and click Refresh Analysis.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-heading font-bold text-foreground">Performance Analysis</h1>
        <p className="text-muted-foreground mt-2">Analyze your athletic performance across different activities</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <Select value={sportType} onValueChange={(v) => setSportType(v as any)}>
          <SelectTrigger className="w-full sm:w-[200px]">
            <SelectValue placeholder="Select sport" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="running">Running</SelectItem>
            <SelectItem value="cycling">Cycling</SelectItem>
            <SelectItem value="weightlifting">Weightlifting</SelectItem>
          </SelectContent>
        </Select>

        <Select value={timeRange} onValueChange={(v) => setTimeRange(v as any)}>
          <SelectTrigger className="w-full sm:w-[200px]">
            <SelectValue placeholder="Time range" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="week">Last Week</SelectItem>
            <SelectItem value="month">Last Month</SelectItem>
            <SelectItem value="quarter">Last 3 Months</SelectItem>
            <SelectItem value="year">Last Year</SelectItem>
          </SelectContent>
        </Select>

        <Button onClick={loadAnalysis} disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Analyzing...
            </>
          ) : (
            "Refresh Analysis"
          )}
        </Button>
      </div>

      {/* Current Context + Recent Workouts */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="text-sm text-muted-foreground">
              Viewing: <strong>{sportType}</strong> • Range: <strong>{timeRange}</strong>
              {metrics && (
                <>
                  {' '}• Workouts this period: <strong>{metrics.totalWorkouts}</strong>
                </>
              )}
            </div>
            <div className="w-full md:w-auto overflow-auto">
              <div className="min-w-[320px] text-xs">
                <div className="font-semibold mb-1">Recent Workouts</div>
                {recent.length === 0 ? (
                  <div className="text-muted-foreground">No recent workouts found.</div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {recent.slice(0, 6).map((w) => (
                      <div key={w.id} className="p-2 border rounded relative">
                        <button
                          aria-label="Remove workout"
                          className="absolute top-1 right-1 text-muted-foreground hover:text-destructive"
                          onClick={() => handleDeleteWorkout(w.id)}
                          disabled={removingId === w.id}
                          title="Remove"
                        >
                          <XCircle className={`h-4 w-4 ${removingId === w.id ? 'opacity-50' : ''}`} />
                        </button>
                        <div className="flex justify-between pr-6"><span>{w.type}</span><span>{new Date(w.date).toLocaleDateString()}</span></div>
                        <div className="text-muted-foreground">Dur: {w.duration}m{w.distance ? ` • Dist: ${w.distance}km` : ''}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Key Metrics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Training Load</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Math.round(metrics.trainingLoad)}</div>
            <p className="text-xs text-muted-foreground">
              {metrics.progressPercentage > 0 ? '+' : ''}
              {metrics.progressPercentage.toFixed(1)}% from last period
            </p>
          </CardContent>
        </Card>

        {sportType === 'running' && (
          <>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg Pace</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatPace(metrics.avgPace)}</div>
                <p className="text-xs text-muted-foreground">
                  {metrics.progressTrend === 'improving' ? 'Improving' : metrics.progressTrend === 'declining' ? 'Declining' : 'Stable'}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Distance</CardTitle>
                <Target className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{metrics.totalDistance?.toFixed(1) || 0} km</div>
                <p className="text-xs text-muted-foreground">Total this period</p>
              </CardContent>
            </Card>
          </>
        )}

        {sportType === 'cycling' && (
          <>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg Power</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{Math.round(metrics.avgPower || 0)}W</div>
                <p className="text-xs text-muted-foreground">Average output</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Elevation</CardTitle>
                <Target className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{Math.round(metrics.totalElevationGain || 0)}m</div>
                <p className="text-xs text-muted-foreground">Total elevation gain</p>
              </CardContent>
            </Card>
          </>
        )}

        {sportType === 'weightlifting' && (
          <>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Volume</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{Math.round(metrics.totalVolume || 0)}kg</div>
                <p className="text-xs text-muted-foreground">Total weight lifted</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Workouts</CardTitle>
                <Target className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{metrics.totalWorkouts}</div>
                <p className="text-xs text-muted-foreground">Total sessions</p>
              </CardContent>
            </Card>
          </>
        )}

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Fitness Score</CardTitle>
            {getTrendIcon(metrics.progressTrend)}
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Math.round(metrics.fitnessScore)}/100</div>
            <p className="text-xs text-muted-foreground capitalize">
              {metrics.progressTrend} progress
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="trends" className="space-y-4">
        <TabsList>
          <TabsTrigger value="trends">Trends</TabsTrigger>
          <TabsTrigger value="comparison">Dataset Comparison</TabsTrigger>
          <TabsTrigger value="insights">Insights</TabsTrigger>
          <TabsTrigger value="predictions">Predictions</TabsTrigger>
        </TabsList>

        {/* Trends Tab */}
        <TabsContent value="trends" className="space-y-4">
          {sportType === 'running' && (
            <>
              <Card>
                <CardHeader>
                  <CardTitle>Pace & Speed Trends</CardTitle>
                  <CardDescription>Your running pace and speed over time</CardDescription>
                </CardHeader>
                <CardContent>
                  {!trendData.length || (!hasPace && !hasSpeed) ? (
                    <div className="text-center text-muted-foreground py-8">No trend data available for this period.</div>
                  ) : (countValid('pace') + countValid('speed') < 2 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Card>
                        <CardHeader className="pb-2"><CardTitle className="text-sm">Latest Pace</CardTitle></CardHeader>
                        <CardContent className="pt-0 text-2xl font-semibold">{latestOf('pace') ? formatPace(latestOf('pace')) : 'N/A'}</CardContent>
                      </Card>
                      <Card>
                        <CardHeader className="pb-2"><CardTitle className="text-sm">Latest Speed</CardTitle></CardHeader>
                        <CardContent className="pt-0 text-2xl font-semibold">{latestOf('speed') ? `${latestOf('speed')!.toFixed(1)} km/h` : 'N/A'}</CardContent>
                      </Card>
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height={300}>
                      <AreaChart data={trendData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis 
                        dataKey="date" 
                        tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        minTickGap={10}
                        tickMargin={8}
                      />
                      {/* Pace: lower is better; keep normal orientation but compute domain dynamically */}
                      <YAxis yAxisId="left" domain={getDomain('pace')} />
                      <YAxis yAxisId="right" orientation="right" domain={getDomain('speed')} />
                      <Tooltip 
                        formatter={(value: any, name: string) => {
                          if (name === 'pace') return formatPace(value);
                          if (name === 'speed') return `${value?.toFixed(1)} km/h`;
                          return value;
                        }}
                        labelFormatter={(value) => new Date(value).toLocaleDateString()}
                      />
                      <Legend />
                      <Area 
                        yAxisId="left"
                        type="monotone" 
                        dataKey="pace" 
                        stroke="#8884d8" 
                        fill="#8884d8" 
                        fillOpacity={0.6}
                        name="Pace (min/km)"
                        connectNulls
                      />
                      <Area 
                        yAxisId="right"
                        type="monotone" 
                        dataKey="speed" 
                        stroke="#82ca9d" 
                        fill="#82ca9d" 
                        fillOpacity={0.6}
                        name="Speed (km/h)"
                        connectNulls
                      />
                      </AreaChart>
                    </ResponsiveContainer>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Distance & Cadence</CardTitle>
                  <CardDescription>Weekly distance and cadence trends</CardDescription>
                </CardHeader>
                <CardContent>
                  {!trendData.length || (!hasDistance && !hasCadence) ? (
                    <div className="text-center text-muted-foreground py-8">No trend data available for this period.</div>
                  ) : (countValid('distance') + countValid('cadence') < 2 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Card>
                        <CardHeader className="pb-2"><CardTitle className="text-sm">Total Distance</CardTitle></CardHeader>
                        <CardContent className="pt-0 text-2xl font-semibold">{sumOf('distance').toFixed(2)} km</CardContent>
                      </Card>
                      <Card>
                        <CardHeader className="pb-2"><CardTitle className="text-sm">Latest Cadence</CardTitle></CardHeader>
                        <CardContent className="pt-0 text-2xl font-semibold">{latestOf('cadence') ? `${Math.round(latestOf('cadence')!)} spm` : 'N/A'}</CardContent>
                      </Card>
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={trendData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis 
                        dataKey="date" 
                        tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        minTickGap={10}
                        tickMargin={8}
                      />
                      <YAxis yAxisId="left" domain={getDomain('distance', { minLockZero: true })} />
                      <YAxis yAxisId="right" orientation="right" domain={getDomain('cadence', { minLockZero: true })} />
                      <Tooltip 
                        formatter={(value: any, name: string) => {
                          if (name === 'distance') return `${value?.toFixed(2)} km`;
                          if (name === 'cadence') return `${value} spm`;
                          return value;
                        }}
                        labelFormatter={(value) => new Date(value).toLocaleDateString()}
                      />
                      <Legend />
                      <Bar yAxisId="left" dataKey="distance" fill="#8884d8" name="Distance (km)" />
                      <Bar yAxisId="right" dataKey="cadence" fill="#82ca9d" name="Cadence (spm)" />
                      </BarChart>
                    </ResponsiveContainer>
                  ))}
                </CardContent>
              </Card>
            </>
          )}

          {sportType === 'cycling' && (
            <>
              <Card>
                <CardHeader>
                  <CardTitle>Power & Cadence Trends</CardTitle>
                  <CardDescription>Your cycling power and cadence over time</CardDescription>
                </CardHeader>
                <CardContent>
                  {!trendData.length || !hasPower ? (
                    <div className="text-center text-muted-foreground py-8">No trend data available for this period.</div>
                  ) : (countValid('power') < 2 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Card>
                        <CardHeader className="pb-2"><CardTitle className="text-sm">Latest Power</CardTitle></CardHeader>
                        <CardContent className="pt-0 text-2xl font-semibold">{latestOf('power') ? `${Math.round(latestOf('power')!)} W` : 'N/A'}</CardContent>
                      </Card>
                      <Card>
                        <CardHeader className="pb-2"><CardTitle className="text-sm">Elevation Gain</CardTitle></CardHeader>
                        <CardContent className="pt-0 text-2xl font-semibold">{Math.round(metrics.totalElevationGain || 0)} m</CardContent>
                      </Card>
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height={300}>
                      <AreaChart data={trendData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis 
                        dataKey="date" 
                        tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        minTickGap={10}
                        tickMargin={8}
                      />
                      <YAxis yAxisId="left" domain={getDomain('power', { minLockZero: true })} />
                      <YAxis yAxisId="right" orientation="right" />
                      <Tooltip 
                        formatter={(value: any, name: string) => {
                          if (name === 'power') return `${value}W`;
                          return value;
                        }}
                        labelFormatter={(value) => new Date(value).toLocaleDateString()}
                      />
                      <Legend />
                      <Area 
                        yAxisId="left"
                        type="monotone" 
                        dataKey="power" 
                        stroke="#8884d8" 
                        fill="#8884d8" 
                        fillOpacity={0.6}
                        name="Power (W)"
                        connectNulls
                      />
                      </AreaChart>
                    </ResponsiveContainer>
                  ))}
                </CardContent>
              </Card>
            </>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Training Load Trend</CardTitle>
              <CardDescription>Your training load over time</CardDescription>
            </CardHeader>
            <CardContent>
              {!trendData.length || !hasTL ? (
                <div className="text-center text-muted-foreground py-8">No training load data for this period.</div>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="date" 
                    tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    minTickGap={10}
                    tickMargin={8}
                  />
                  <YAxis domain={getDomain('trainingLoad', { minLockZero: true })} />
                  <Tooltip 
                    formatter={(value: any) => Math.round(value)}
                    labelFormatter={(value) => new Date(value).toLocaleDateString()}
                  />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="trainingLoad" 
                    stroke="#8884d8" 
                    strokeWidth={2}
                    name="Training Load"
                    dot={{ r: 2 }}
                    activeDot={{ r: 4 }}
                    connectNulls
                  />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          {metrics.avgHeartRate && (
            <Card>
              <CardHeader>
                <CardTitle>Heart Rate Trend</CardTitle>
                <CardDescription>Average heart rate during workouts</CardDescription>
              </CardHeader>
              <CardContent>
                {trendData.length === 0 ? (
                  <div className="text-center text-muted-foreground py-8">No heart rate data for this period.</div>
                ) : (
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="date" 
                      tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      minTickGap={10}
                      tickMargin={8}
                    />
                    <YAxis domain={getDomain('heartRate', { minLockZero: true })} />
                    <Tooltip 
                      formatter={(value: any) => `${value} bpm`}
                      labelFormatter={(value) => new Date(value).toLocaleDateString()}
                    />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="heartRate" 
                      stroke="#ef4444" 
                      strokeWidth={2}
                      name="Heart Rate (bpm)"
                      dot={{ r: 2 }}
                      activeDot={{ r: 4 }}
                      connectNulls
                    />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Dataset Comparison Tab */}
        <TabsContent value="comparison" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Dataset Comparison</CardTitle>
              <CardDescription>How you compare with dataset-trained models</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {comparisons.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">
                  No comparison data available. Log more workouts to see comparisons.
                </p>
              ) : (
                comparisons.map((comp, index) => (
                  <div key={index} className="p-4 rounded-lg border">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold flex items-center gap-2">
                        {getComparisonIcon(comp.comparison)}
                        {comp.metric}
                      </h4>
                      <Badge variant={comp.comparison === 'above_average' ? 'default' : comp.comparison === 'below_average' ? 'destructive' : 'secondary'}>
                        {comp.datasetPercentile}th percentile
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-4 mt-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Your Value</p>
                        <p className="text-lg font-semibold">
                          {comp.metric.includes('Pace') ? formatPace(comp.userValue) : 
                           comp.metric.includes('Power') ? `${Math.round(comp.userValue)}W` :
                           comp.metric.includes('Cadence') ? `${Math.round(comp.userValue)} spm` :
                           `${Math.round(comp.userValue)} bpm`}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Dataset Average</p>
                        <p className="text-lg font-semibold">
                          {comp.metric.includes('Pace') ? formatPace(comp.datasetAverage) : 
                           comp.metric.includes('Power') ? `${Math.round(comp.datasetAverage)}W` :
                           comp.metric.includes('Cadence') ? `${Math.round(comp.datasetAverage)} spm` :
                           `${Math.round(comp.datasetAverage)} bpm`}
                        </p>
                      </div>
                    </div>
                    <div className="mt-2">
                      <p className="text-sm text-muted-foreground">
                        {comp.difference > 0 ? '+' : ''}{comp.difference.toFixed(1)}% difference
                      </p>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Insights Tab */}
        <TabsContent value="insights" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Performance Insights</CardTitle>
              <CardDescription>AI-powered analysis of your training</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {metrics.progressTrend === 'improving' && (
                <div className="p-4 rounded-lg bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800">
                  <h4 className="font-semibold mb-2 text-green-900 dark:text-green-100">Excellent Progress</h4>
                  <p className="text-sm text-green-800 dark:text-green-200">
                    Your fitness score has improved by {metrics.progressPercentage.toFixed(1)}% this period. 
                    Keep maintaining this consistent training pattern!
                  </p>
                </div>
              )}

              {sportType === 'running' && metrics.avgPace && (
                <div className="p-4 rounded-lg bg-muted">
                  <h4 className="font-semibold mb-2">Pace Analysis</h4>
                  <p className="text-sm text-muted-foreground">
                    Your average pace is {formatPace(metrics.avgPace)}. 
                    {metrics.avgCadence && ` Your cadence of ${Math.round(metrics.avgCadence)} steps/min is ${metrics.avgCadence > 170 ? 'excellent' : metrics.avgCadence > 160 ? 'good' : 'could be improved'}.`}
                    {metrics.progressTrend === 'improving' && ' Your pace is improving - great work!'}
                  </p>
                </div>
              )}

              {sportType === 'cycling' && metrics.avgPower && (
                <div className="p-4 rounded-lg bg-muted">
                  <h4 className="font-semibold mb-2">Power Analysis</h4>
                  <p className="text-sm text-muted-foreground">
                    Your average power output is {Math.round(metrics.avgPower)}W. 
                    {metrics.maxPower && ` Your maximum power of ${Math.round(metrics.maxPower)}W shows good potential.`}
                    {metrics.totalElevationGain && ` You've climbed ${Math.round(metrics.totalElevationGain)}m this period.`}
                  </p>
                </div>
              )}

              <div className="p-4 rounded-lg bg-muted">
                <h4 className="font-semibold mb-2">Training Load</h4>
                <p className="text-sm text-muted-foreground">
                  Your training load of {Math.round(metrics.trainingLoad)} is 
                  {metrics.trainingLoad > 300 ? ' high - ensure adequate recovery' : 
                   metrics.trainingLoad > 150 ? ' well balanced' : 
                   ' on the lower side - consider increasing volume gradually'}.
                  You've completed {metrics.totalWorkouts} workouts totaling {formatDuration(metrics.totalDuration)}.
                </p>
              </div>

              {metrics.avgHeartRate && (
                <div className="p-4 rounded-lg bg-muted">
                  <h4 className="font-semibold mb-2">Heart Rate Analysis</h4>
                  <p className="text-sm text-muted-foreground">
                    Your average heart rate during workouts is {Math.round(metrics.avgHeartRate)} bpm.
                    {metrics.maxHeartRate && ` Your maximum heart rate reached ${Math.round(metrics.maxHeartRate)} bpm.`}
                    This indicates {metrics.avgHeartRate > 160 ? 'high intensity training' : 
                                   metrics.avgHeartRate > 140 ? 'moderate intensity training' : 
                                   'low to moderate intensity training'}.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Predictions Tab */}
        <TabsContent value="predictions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Fitness Predictions</CardTitle>
              <CardDescription>Based on your current training patterns</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {predictions.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">
                  Not enough data for predictions. Continue logging workouts to see predictions.
                </p>
              ) : (
                predictions.map((pred, index) => (
                  <div key={index} className="p-4 rounded-lg border">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold">{pred.metric}</h4>
                      <Badge variant="outline">{pred.confidence}% confidence</Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-4 my-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Current</p>
                        <p className="text-2xl font-bold">
                          {pred.metric.includes('Time') ? formatPace(pred.currentValue / 5) : 
                           pred.metric.includes('Power') ? `${Math.round(pred.currentValue)}W` :
                           Math.round(pred.currentValue)}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Predicted ({pred.timeframe})</p>
                        <p className="text-2xl font-bold text-primary">
                          {pred.metric.includes('Time') ? formatPace(pred.predictedValue / 5) : 
                           pred.metric.includes('Power') ? `${Math.round(pred.predictedValue)}W` :
                           Math.round(pred.predictedValue)}
                        </p>
                      </div>
                    </div>
                    <div className="mt-4">
                      <p className="text-sm font-semibold mb-2">Key Factors:</p>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        {pred.factors.map((factor, i) => (
                          <li key={i}>• {factor}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
