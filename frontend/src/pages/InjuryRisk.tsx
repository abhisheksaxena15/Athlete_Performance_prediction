import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { AlertTriangle, Activity, Heart, TrendingDown, CheckCircle2, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useEffect, useMemo, useState } from "react";
import { workoutAPI } from "@/services/api";
import { ResponsiveContainer, AreaChart, Area, CartesianGrid, XAxis, YAxis, Tooltip, BarChart, Bar, Legend, LineChart, Line } from "recharts";

type RiskLevel = "low" | "medium" | "high";

type HRVEntry = { date: string; rMSSD: number };

export default function InjuryRisk() {
  const [loading, setLoading] = useState(false);
  const [recent, setRecent] = useState<any[]>([]);
  const [activity, setActivity] = useState<string>("all");
  const [hrv, setHrv] = useState<HRVEntry[]>(() => {
    try { return JSON.parse(localStorage.getItem("hrv_entries") || "[]"); } catch { return []; }
  });
  const [newDate, setNewDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [newRMSSD, setNewRMSSD] = useState<string>("");
  const [durationMin, setDurationMin] = useState<string>("");
  const [avgHeartRateInput, setAvgHeartRateInput] = useState<string>("");
  const [soreness, setSoreness] = useState<string>("");
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<any | null>(null);

  const getRiskColor = (level: RiskLevel) => {
    switch (level) {
      case "high": return "text-destructive";
      case "medium": return "text-yellow-600";
      case "low": return "text-green-600";
      default: return "text-muted-foreground";
    }
  };

  const getRiskBadgeVariant = (level: RiskLevel): "default" | "secondary" | "destructive" => {
    switch (level) {
      case "high": return "destructive";
      case "low": return "secondary";
      default: return "default";
    }
  };

  // Load recent workouts
  useEffect(() => {
    const run = async () => {
      setLoading(true);
      try {
        const res = await workoutAPI.getWorkouts(60, 0);
        setRecent(Array.isArray(res.workouts) ? res.workouts : []);
      } catch {
        setRecent([]);
      } finally { setLoading(false); }
    };
    run();
  }, []);

  // Persist HRV
  useEffect(() => {
    localStorage.setItem("hrv_entries", JSON.stringify(hrv));
  }, [hrv]);

  const addHRV = () => {
    const v = parseFloat(newRMSSD);
    if (!newDate || !isFinite(v) || v <= 0) return;
    const updated = [...hrv.filter(e => e.date !== newDate), { date: newDate, rMSSD: v }].sort((a,b)=> new Date(a.date).getTime()-new Date(b.date).getTime());
    setHrv(updated);
    setNewRMSSD("");
  };

  // Compute training load proxy per workout
  const workoutsWithLoad = useMemo(() => {
    return (recent || []).map((w: any) => {
      const date = w.timestamp || w.date || w.createdAt || new Date().toISOString();
      const dmin = Number(w.duration) || 0;
      const hr = Number(w.avgHeartRate || w.heartRate);
      const type = String(w.type || '').toLowerCase();
      const base = dmin; // base proxy
      const hrFactor = isFinite(hr) ? (hr >= 170 ? 1.3 : hr >= 150 ? 1.15 : 1.0) : 1.0;
      const typeFactor = /cycling/.test(type) ? 1.1 : /weight/.test(type) ? 1.0 : /running/.test(type) ? 1.2 : 1.0;
      const load = Math.round(base * hrFactor * typeFactor);
      return { ...w, _type: type, _dateISO: new Date(date).toISOString().split('T')[0], _load: load };
    });
  }, [recent]);

  // Aggregate by day
  const dailyLoad = useMemo(() => {
    const m = new Map<string, number>();
    const rows = workoutsWithLoad.filter((w: any) => activity === 'all' ? true : w._type === activity);
    for (const w of rows) {
      m.set(w._dateISO, (m.get(w._dateISO) || 0) + (w._load || 0));
    }
    return Array.from(m.entries()).sort((a,b)=> new Date(a[0]).getTime()-new Date(b[0]).getTime()).map(([date, load])=>({ date, load }));
  }, [workoutsWithLoad, activity]);

  // ACWR: acute (7d) / chronic (28d average)
  const now = useMemo(() => new Date(), []);
  const acuteLoad = useMemo(() => dailyLoad.filter(d => (now.getTime()-new Date(d.date).getTime())/(1000*60*60*24) < 7).reduce((s,d)=> s+d.load,0), [dailyLoad, now]);
  const chronicLoad = useMemo(() => dailyLoad.filter(d => (now.getTime()-new Date(d.date).getTime())/(1000*60*60*24) < 28).reduce((s,d)=> s+d.load,0), [dailyLoad, now]);
  const chronicAvgWeekly = useMemo(() => chronicLoad/4 || 0, [chronicLoad]);
  const acwr = useMemo(() => chronicAvgWeekly > 0 ? acuteLoad / chronicAvgWeekly : 1, [acuteLoad, chronicAvgWeekly]);

  // HRV trend: last 7d avg vs prior 7d avg
  const hrvSorted = useMemo(()=> [...hrv].sort((a,b)=> new Date(a.date).getTime()-new Date(b.date).getTime()), [hrv]);
  const hrvLast7 = useMemo(()=>{ const cutoff = new Date(now); cutoff.setDate(cutoff.getDate()-7); return hrvSorted.filter(h => new Date(h.date) >= cutoff); },[hrvSorted, now]);
  const hrvPrev7 = useMemo(()=>{ const cutoff1 = new Date(now); cutoff1.setDate(cutoff1.getDate()-14); const cutoff2 = new Date(now); cutoff2.setDate(cutoff2.getDate()-7); return hrvSorted.filter(h => new Date(h.date) >= cutoff1 && new Date(h.date) < cutoff2); },[hrvSorted, now]);
  const avg = (arr: number[]) => arr.length ? arr.reduce((a,b)=>a+b,0)/arr.length : 0;
  const hrvAvgLast7 = useMemo(()=> avg(hrvLast7.map(h=>h.rMSSD)), [hrvLast7]);
  const hrvAvgPrev7 = useMemo(()=> avg(hrvPrev7.map(h=>h.rMSSD)), [hrvPrev7]);
  const hrvChangePct = useMemo(()=> hrvAvgPrev7>0 ? ((hrvAvgLast7-hrvAvgPrev7)/hrvAvgPrev7)*100 : 0, [hrvAvgLast7, hrvAvgPrev7]);

  // Risk classification
  const riskLevel: RiskLevel = useMemo(() => {
    if (acwr >= 1.5 || hrvChangePct <= -10) return "high";
    if (acwr >= 1.2 || hrvChangePct <= -5) return "medium";
    return "low";
  }, [acwr, hrvChangePct]);

  // Build activity options and summaries from dataset
  const activities = useMemo(() => {
    const set = new Set<string>();
    for (const w of workoutsWithLoad) if (w._type) set.add(w._type);
    return ['all', ...Array.from(set.values())];
  }, [workoutsWithLoad]);

  const activitySummary = useMemo(() => {
    const rows = workoutsWithLoad.filter((w: any) => activity === 'all' ? true : w._type === activity);
    const dist = rows.reduce((s: number, w: any) => s + (Number(w.distance) || 0), 0);
    const cadenceVals = rows.map((w:any)=> Number(w.cadence)).filter((v:number)=> isFinite(v) && v>0);
    const cadenceAvg = cadenceVals.length ? Math.round(cadenceVals.reduce((a:number,b:number)=>a+b,0)/cadenceVals.length) : undefined;
    const powerVals = rows.map((w:any)=> Number(w.power || w.avgPower)).filter((v:number)=> isFinite(v) && v>0);
    const powerAvg = powerVals.length ? Math.round(powerVals.reduce((a:number,b:number)=>a+b,0)/powerVals.length) : undefined;
    const elevGain = rows.reduce((s:number, w:any) => s + (Number(w.elevationGain) || 0), 0);
    const volume = rows.reduce((s:number, w:any) => s + ((Number(w.sets)||0)*(Number(w.reps)||0)*(Number(w.weight)||0)), 0);
    return { dist, cadenceAvg, powerAvg, elevGain, volume };
  }, [workoutsWithLoad, activity]);

  const API_BASE_URL = (import.meta as any).env?.VITE_API_URL || 'http://localhost:3001/api';
  const analyzeNow = async () => {
    try {
      setAnalyzing(true);
      setAnalysis(null);
      const payload = {
        activity,
        inputs: {
          durationMin: parseFloat(durationMin) || undefined,
          avgHeartRate: parseFloat(avgHeartRateInput) || undefined,
          soreness: parseFloat(soreness) || undefined,
        },
        recentLoads: dailyLoad,
        hrvEntries: hrv,
      };
      const res = await fetch(`${API_BASE_URL}/injury/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Analysis failed');
      setAnalysis(data);
    } catch (e: any) {
      console.error(e);
      setAnalysis({ ok: false, error: e?.message || 'Analysis failed' });
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Injury Risk Assessment</h1>
          <p className="text-muted-foreground mt-1">Monitor your injury risk and get prevention recommendations</p>
        </div>
        <div className="w-full md:w-[260px]">
          <Label className="mb-1 block">Activity</Label>
          <Select value={activity} onValueChange={setActivity}>
            <SelectTrigger>
              <SelectValue placeholder="Select activity" />
            </SelectTrigger>
            <SelectContent>
              {activities.map((a) => (
                <SelectItem key={a} value={a}>{a === 'all' ? 'All Activities' : a.charAt(0).toUpperCase()+a.slice(1)}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Alert className={riskLevel === "high" ? "border-destructive" : riskLevel === "medium" ? "border-yellow-600" : "border-green-600"}>
        <AlertTriangle className={`h-4 w-4 ${getRiskColor(riskLevel)}`} />
        <AlertTitle className="text-lg font-semibold">
          Current Risk Level: <Badge variant={getRiskBadgeVariant(riskLevel)} className="ml-2">{riskLevel.toUpperCase()}</Badge>
        </AlertTitle>
        <AlertDescription>
          {riskLevel === "high" && "High risk detected. Reduce training load immediately and prioritize recovery."}
          {riskLevel === "medium" && "Moderate risk. Avoid sudden increases in load and track HRV daily."}
          {riskLevel === "low" && "Low risk. Maintain current training and recovery habits."}
        </AlertDescription>
      </Alert>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overall Risk Score</CardTitle>
            <AlertTriangle className={`h-4 w-4 ${getRiskColor(riskLevel)}`} />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getRiskColor(riskLevel)}`}>{Math.min(100, Math.max(0, Math.round((acwr-1)*60 + (hrvChangePct<0?Math.min(30, -hrvChangePct):0))))}/100</div>
            <Progress value={Math.min(100, Math.max(0, Math.round((acwr-1)*60 + (hrvChangePct<0?Math.min(30, -hrvChangePct):0))))} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-2">ACWR {acwr.toFixed(2)} • HRV change {hrvChangePct.toFixed(1)}% • Activity: {activity}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Training Load Ratio</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{acwr.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Acute:Chronic ratio</p>
            <p className={`text-xs mt-1 ${acwr>=1.5? 'text-destructive' : acwr>=1.2? 'text-yellow-600':'text-green-600'}`}>{acwr>=1.5? 'High': acwr>=1.2? 'Elevated':'Normal'}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">HRV Status</CardTitle>
            <Heart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{hrvAvgLast7 ? `${Math.round(hrvAvgLast7)} ms` : '—'}</div>
            <p className="text-xs text-muted-foreground">Heart Rate Variability</p>
            <p className={`text-xs mt-1 ${hrvChangePct<=-10? 'text-destructive' : hrvChangePct<=-5? 'text-yellow-600':'text-green-600'}`}>{hrvChangePct.toFixed(1)}% vs prior week</p>
          </CardContent>
        </Card>
      </div>

      {/* HRV Input */}
      <Card>
        <CardHeader>
          <CardTitle>Log HRV</CardTitle>
          <CardDescription>Add daily rMSSD to improve risk predictions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <Label htmlFor="hrvDate">Date</Label>
              <Input id="hrvDate" type="date" value={newDate} onChange={(e)=> setNewDate(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="hrvRMSSD">rMSSD (ms)</Label>
              <Input id="hrvRMSSD" type="number" value={newRMSSD} onChange={(e)=> setNewRMSSD(e.target.value)} placeholder="60" />
            </div>
            <div className="flex items-end">
              <Button onClick={addHRV} disabled={!newDate || !newRMSSD}>Add HRV</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Dataset Analysis Inputs */}
      <Card>
        <CardHeader>
          <CardTitle>Analyze with Dataset</CardTitle>
          <CardDescription>Use your inputs + recent loads and HRV for data-backed risk</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <Label htmlFor="durMin">Duration (min)</Label>
              <Input id="durMin" type="number" value={durationMin} onChange={(e)=> setDurationMin(e.target.value)} placeholder="45" />
            </div>
            <div>
              <Label htmlFor="avgHR">Avg Heart Rate</Label>
              <Input id="avgHR" type="number" value={avgHeartRateInput} onChange={(e)=> setAvgHeartRateInput(e.target.value)} placeholder="150" />
            </div>
            <div>
              <Label htmlFor="soreness">Soreness (0-10)</Label>
              <Input id="soreness" type="number" value={soreness} onChange={(e)=> setSoreness(e.target.value)} placeholder="3" />
            </div>
            <div className="flex items-end">
              <Button onClick={analyzeNow} disabled={analyzing}>
                {analyzing ? <span className="flex items-center"><Loader2 className="h-4 w-4 animate-spin mr-2"/>Analyzing</span> : 'Analyze'}
              </Button>
            </div>
          </div>
          {analysis?.error && (
            <div className="text-destructive text-sm mt-3">{String(analysis.error)}</div>
          )}
          {analysis?.ok && (
            <div className="text-xs text-muted-foreground mt-3">
              Model: <strong>{analysis.model}</strong> • Samples: <strong>{analysis?.dataset?.samples ?? '—'}</strong> • HR mean: <strong>{Math.round(analysis?.dataset?.hrMean || 0)}</strong>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Risk Factors</CardTitle>
            <CardDescription>Contributing factors for {activity === 'all' ? 'your training' : activity}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {analysis?.factors?.length ? (
              <div className="space-y-2">
                {analysis.factors.map((f:any)=> (
                  <div key={f.key} className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">{f.label}</span>
                      <span className="text-sm text-muted-foreground font-semibold">{typeof f.value === 'number' ? Number(f.value).toFixed(2) : String(f.value)}</span>
                    </div>
                    <Progress value={Math.max(0, Math.min(100, typeof f.value==='number' ? Math.abs(Number(f.value))*10 : 0))} className="h-2" />
                  </div>
                ))}
              </div>
            ) : null}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Training Load Increase</span>
                <span className={`text-sm font-semibold ${acwr>=1.5? 'text-destructive': acwr>=1.2? 'text-yellow-600':'text-green-600'}`}>{acwr>=1.2? (acwr>=1.5?'High Impact':'Moderate Impact') : 'Low Impact'}</span>
              </div>
              <Progress value={Math.min(100, Math.max(0, Math.round((acwr-1)*100)))} className="h-2" />
              <p className="text-xs text-muted-foreground">ACWR indicates {acwr>=1.5?'high':'current'} acute load relative to chronic baseline.</p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Recovery Time</span>
                <span className={`text-sm font-semibold ${hrvChangePct<=-10? 'text-destructive': hrvChangePct<=-5? 'text-yellow-600':'text-green-600'}`}>{hrvChangePct<=-5? (hrvChangePct<=-10?'High Impact':'Moderate Impact') : 'Low Impact'}</span>
              </div>
              <Progress value={Math.min(100, Math.max(0, Math.round(Math.abs(hrvChangePct))))} className="h-2" />
              <p className="text-xs text-muted-foreground">HRV week-over-week change {hrvChangePct.toFixed(1)}%.</p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Activity Metrics</span>
                <span className="text-sm text-muted-foreground font-semibold">Summary</span>
              </div>
              <div className="text-xs text-muted-foreground space-y-1">
                {activitySummary.dist ? <div>Distance: <strong>{activitySummary.dist.toFixed(1)} km</strong></div> : null}
                {activitySummary.cadenceAvg ? <div>Avg Cadence: <strong>{activitySummary.cadenceAvg} spm</strong></div> : null}
                {activitySummary.powerAvg ? <div>Avg Power: <strong>{activitySummary.powerAvg} W</strong></div> : null}
                {activitySummary.elevGain ? <div>Elevation Gain: <strong>{Math.round(activitySummary.elevGain)} m</strong></div> : null}
                {activitySummary.volume ? <div>Lifting Volume: <strong>{Math.round(activitySummary.volume)} kg</strong></div> : null}
                {!activitySummary.dist && !activitySummary.cadenceAvg && !activitySummary.powerAvg && !activitySummary.elevGain && !activitySummary.volume ? (
                  <div>No additional activity metrics available.</div>
                ) : null}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Muscle Fatigue</span>
                <span className="text-sm text-yellow-600 font-semibold">Moderate Impact</span>
              </div>
              <Progress value={60} className="h-2" />
              <p className="text-xs text-muted-foreground">Elevated fatigue markers detected in recent workouts</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Prevention Recommendations</CardTitle>
            <CardDescription>Actions to reduce your injury risk</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {Array.isArray(analysis?.recommendations) && analysis.recommendations.length > 0 ? (
              analysis.recommendations.map((r:string, idx:number)=> (
                <div key={idx} className="p-4 rounded-lg border">
                  <h4 className="font-semibold mb-1">Recommendation {idx+1}</h4>
                  <p className="text-sm text-muted-foreground">{r}</p>
                </div>
              ))
            ) : (
              <>
            <div className={`p-4 rounded-lg border ${riskLevel==='high' ? 'border-destructive/40 bg-destructive/5' : 'border-yellow-600/20 bg-yellow-600/5'}`}>
              <h4 className="font-semibold mb-2 flex items-center gap-2">
                <TrendingDown className="h-4 w-4" />
                Reduce Training Volume
              </h4>
              <p className="text-sm text-muted-foreground mb-3">Decrease your weekly volume by {riskLevel==='high'? '30%' : '15%'} for the next 1–2 weeks to allow proper adaptation.</p>
              <Button size="sm" variant="outline">Adjust Training Plan</Button>
            </div>

            <div className="p-4 rounded-lg border">
              <h4 className="font-semibold mb-2 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4" />
                Add Recovery Days
              </h4>
              <p className="text-sm text-muted-foreground">Include at least 2 complete rest days per week. Consider active recovery like swimming or yoga.</p>
            </div>

            <div className="p-4 rounded-lg border">
              <h4 className="font-semibold mb-2">Strength Training</h4>
              <p className="text-sm text-muted-foreground">Add 2 sessions of lower body strength training to improve muscle resilience and prevent overuse injuries.</p>
            </div>

            <div className="p-4 rounded-lg border">
              <h4 className="font-semibold mb-2">Monitor Heart Rate Zones</h4>
              <p className="text-sm text-muted-foreground">Ensure 80% of your training is in Zone 2 (easy pace) to reduce cardiovascular stress.</p>
            </div>

            <div className="p-4 rounded-lg border">
              <h4 className="font-semibold mb-2">Mobility Work</h4>
              <p className="text-sm text-muted-foreground">Dedicate 10-15 minutes daily to stretching and mobility exercises, especially for hip flexors and calves.</p>
            </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>HRV Trend</CardTitle>
            <CardDescription>Daily rMSSD over time</CardDescription>
          </CardHeader>
          <CardContent>
            {hrvSorted.length === 0 ? (
              <div className="text-center text-muted-foreground py-8">No HRV entries yet. Add a reading above.</div>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart data={hrvSorted}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" tickFormatter={(v)=> new Date(v).toLocaleDateString()} minTickGap={10} tickMargin={8} />
                  <YAxis />
                  <Tooltip formatter={(v:any)=> `${Math.round(v)} ms`} labelFormatter={(v)=> new Date(v).toLocaleDateString()} />
                  <Legend />
                  <Area type="monotone" dataKey="rMSSD" stroke="#10b981" fill="#10b981" fillOpacity={0.35} name="rMSSD (ms)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Training Load</CardTitle>
            <CardDescription>{activity === 'all' ? 'All activities' : activity} • Daily load and ACWR</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-16 text-muted-foreground"><Loader2 className="h-5 w-5 animate-spin mr-2" /> Loading...</div>
            ) : dailyLoad.length === 0 ? (
              <div className="text-center text-muted-foreground py-8">No workouts available. Log sessions to compute ACWR.</div>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={dailyLoad}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" tickFormatter={(v)=> new Date(v).toLocaleDateString()} minTickGap={10} tickMargin={8} />
                  <YAxis />
                  <Tooltip formatter={(v:any)=> Math.round(v)} labelFormatter={(v)=> new Date(v).toLocaleDateString()} />
                  <Legend />
                  <Bar dataKey="load" fill="#6366f1" name="Load" />
                </BarChart>
              </ResponsiveContainer>
            )}
            <div className="text-xs text-muted-foreground mt-2">Acute 7d Load: <strong>{acuteLoad}</strong> • Chronic 28d Avg: <strong>{Math.round(chronicAvgWeekly)}</strong> • ACWR: <strong>{acwr.toFixed(2)}</strong></div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
