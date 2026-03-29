import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { trainingPlanAPI } from "@/services/api";

export default function TrainingPlan() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<string>("");
  const [source, setSource] = useState<'openai' | 'fallback' | undefined>(undefined);
  const [category, setCategory] = useState<string | undefined>(undefined);
  const dayNames = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

  type DayPlan = {
    day: string;
    intensity?: string;
    title?: string;
    description?: string;
    duration?: string;
    tasks: string[];
  };

  const storageKey = useMemo(() => {
    const hash = (s: string) => {
      let h = 0;
      for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
      return Math.abs(h).toString();
    };
    return plan ? `training_checks_${hash(plan)}` : "training_checks_empty";
  }, [plan]);

  const parsedDays: DayPlan[] = useMemo(() => {
    if (!plan) return [];
    const lines = plan.split(/\r?\n/).map((l) => l.trim()).filter((l) => l.length > 0);
    const out: DayPlan[] = [];
    let i = 0;
    while (i < lines.length) {
      const line = lines[i];
      const day = dayNames.find((d) => line.startsWith(d + " "));
      if (day) {
        const m = line.match(/\[(.*?)\]/);
        const intensity = m ? m[1] : undefined;
        const title = lines[i + 1] || undefined;
        const descr = lines[i + 2] || undefined;
        const duration = lines[i + 3] || undefined;
        const tasks: string[] = [];
        if (title) tasks.push(title);
        if (descr) {
          const parts = descr.split(/\+|,|;|\|/).map((p) => p.trim()).filter(Boolean);
          for (const p of parts) tasks.push(p);
        }
        if (tasks.length === 0 && duration) tasks.push(duration.replace(/^Duration:\s*/i, "Session"));
        out.push({ day, intensity, title, description: descr, duration, tasks });
        i += 4;
      } else {
        i++;
      }
    }
    const seen = new Set(out.map((d) => d.day));
    for (const d of dayNames) if (!seen.has(d)) out.push({ day: d, tasks: [] });
    return out.sort((a, b) => dayNames.indexOf(a.day) - dayNames.indexOf(b.day));
  }, [plan]);

  const [checks, setChecks] = useState<Record<string, boolean[]>>({});

  useEffect(() => {
    if (!parsedDays.length) return;
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
      const init: Record<string, boolean[]> = {};
      for (const d of parsedDays) {
        const savedArr: boolean[] = Array.isArray(saved[d.day]) ? saved[d.day] : [];
        init[d.day] = d.tasks.map((_, idx) => savedArr[idx] || false);
      }
      setChecks(init);
    } catch {
      const init: Record<string, boolean[]> = {};
      for (const d of parsedDays) init[d.day] = d.tasks.map(() => false);
      setChecks(init);
    }
  }, [parsedDays, storageKey]);

  useEffect(() => {
    if (!parsedDays.length) return;
    localStorage.setItem(storageKey, JSON.stringify(checks));
  }, [checks, parsedDays.length, storageKey]);

  const toggle = (day: string, idx: number) => {
    setChecks((prev) => ({
      ...prev,
      [day]: prev[day].map((v, i) => (i === idx ? !v : v)),
    }));
  };

  const markAll = (day: string, val: boolean) => {
    const d = parsedDays.find((x) => x.day === day);
    if (!d) return;
    setChecks((p) => ({ ...p, [day]: d.tasks.map(() => val) }));
  };

  const weeklyProgress = useMemo(() => {
    const total = parsedDays.reduce((acc, d) => acc + d.tasks.length, 0);
    const done = parsedDays.reduce((acc, d) => acc + (checks[d.day]?.filter(Boolean).length || 0), 0);
    return { total, done, pct: total ? Math.round((done / total) * 100) : 0 };
  }, [parsedDays, checks]);

  // User inputs
  const [goal, setGoal] = useState<string>("");
  const [activityType, setActivityType] = useState<string>("");
  const [fitnessLevel, setFitnessLevel] = useState<string>("Beginner");
  const [trainingExperience, setTrainingExperience] = useState<string>("");
  const [trainingDays, setTrainingDays] = useState<number>(5);
  const [sessionDuration, setSessionDuration] = useState<number>(45);
  const [programDuration, setProgramDuration] = useState<number>(8);
  const [equipment, setEquipment] = useState<string>("");
  const [limitations, setLimitations] = useState<string>("");
  const [trainingStyle, setTrainingStyle] = useState<string>("");

  const handleGeneratePlan = async () => {
    setLoading(true);
    setPlan("");
    setSource(undefined);
    setCategory(undefined);
    try {
      const res = await trainingPlanAPI.generate({
        goal,
        activity_type: activityType,
        fitness_level: fitnessLevel,
        training_experience: trainingExperience || undefined,
        training_days: trainingDays,
        session_duration: sessionDuration,
        program_duration: programDuration,
        equipment: equipment || undefined,
        limitations: limitations || undefined,
        training_style: trainingStyle || undefined,
      });
      setPlan(res.plan || "");
      setSource(res.source);
      setCategory(res.category);
      toast({ title: "Training Plan Generated", description: "Your personalized plan is ready." });
    } catch (err: any) {
      toast({
        title: "Failed to generate",
        description: err?.message || "Could not generate plan. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-heading font-bold text-foreground">Training Plan Generator</h1>
        <p className="text-muted-foreground mt-2">Get a personalized training plan based on your goals and fitness level</p>
      </div>

      {!plan ? (
        <Card>
          <CardHeader>
            <CardTitle>Generate Your Training Plan</CardTitle>
            <CardDescription>Tell us about your goals and we'll create a personalized plan</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="goal">Goal</Label>
                <Input id="goal" value={goal} onChange={(e) => setGoal(e.target.value)} placeholder="e.g., Weight loss, Muscle gain" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="activity">Activity Type</Label>
                <Input id="activity" value={activityType} onChange={(e) => setActivityType(e.target.value)} placeholder="Running, Cycling, Strength training" />
              </div>
              <div className="space-y-2">
                <Label>Fitness Level</Label>
                <Select value={fitnessLevel} onValueChange={setFitnessLevel}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Beginner">Beginner</SelectItem>
                    <SelectItem value="Intermediate">Intermediate</SelectItem>
                    <SelectItem value="Advanced">Advanced</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="experience">Training Experience</Label>
                <Input id="experience" value={trainingExperience} onChange={(e) => setTrainingExperience(e.target.value)} placeholder="e.g., 6 months lifting, newbie runner" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="days">Weekly Training Days</Label>
                <Input id="days" type="number" value={trainingDays} onChange={(e) => setTrainingDays(Number(e.target.value))} min={1} max={7} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="duration">Preferred Session Duration (min)</Label>
                <Input id="duration" type="number" value={sessionDuration} onChange={(e) => setSessionDuration(Number(e.target.value))} min={15} max={180} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="weeks">Program Duration (weeks)</Label>
                <Input id="weeks" type="number" value={programDuration} onChange={(e) => setProgramDuration(Number(e.target.value))} min={1} max={52} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="equipment">Equipment Available</Label>
                <Input id="equipment" value={equipment} onChange={(e) => setEquipment(e.target.value)} placeholder="e.g., Dumbbells, Barbell, Treadmill, None" />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="limitations">Health Limitations / Injuries</Label>
                <Textarea id="limitations" value={limitations} onChange={(e) => setLimitations(e.target.value)} placeholder="e.g., Knee pain, Low impact only" />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="style">Preferred Training Style (optional)</Label>
                <Input id="style" value={trainingStyle} onChange={(e) => setTrainingStyle(e.target.value)} placeholder="HIIT, Strength-focused, Low impact, Mixed, Bodyweight-only" />
              </div>
            </div>
            <Button onClick={handleGeneratePlan} disabled={!goal || !activityType || loading} className="w-full">
              {loading ? (<><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Generating...</>) : 'Generate Training Plan'}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-heading font-bold">Your Training Plan</h2>
              <p className="text-muted-foreground">{source === 'fallback' ? 'Template-based plan (OpenAI unavailable)' : 'AI-generated based on your inputs'}{category ? ` • Category: ${category}` : ''}</p>
            </div>
            <Button variant="outline" onClick={() => setPlan("")}>
              Regenerate Plan
            </Button>
          </div>
          {source === 'fallback' && (
            <div className="rounded-md border border-yellow-300 bg-yellow-50 text-yellow-800 p-3 text-sm">
              Using deterministic fallback due to API limits or configuration. Ensure your OpenAI key and quota are valid to get fully dynamic AI plans that more closely match your inputs.
            </div>
          )}
          <Card>
            <CardHeader>
              <CardTitle>Weekly Progress</CardTitle>
              <CardDescription>{weeklyProgress.done} of {weeklyProgress.total} tasks completed ({weeklyProgress.pct}%)</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="w-full h-3 rounded bg-muted overflow-hidden">
                <div className="h-3 bg-primary" style={{ width: `${weeklyProgress.pct}%` }} />
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {parsedDays.map((d) => {
              const dayDone = checks[d.day]?.filter(Boolean).length || 0;
              const dayTotal = d.tasks.length;
              const dayPct = dayTotal ? Math.round((dayDone / dayTotal) * 100) : 0;
              return (
                <Card key={d.day}>
                  <CardHeader className="space-y-1">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{d.day}{d.intensity ? ` – ${d.intensity}` : ""}</CardTitle>
                      <div className="text-xs text-muted-foreground">{dayDone}/{dayTotal}</div>
                    </div>
                    {d.title ? <div className="text-sm text-foreground">{d.title}</div> : null}
                    {d.duration ? <div className="text-xs text-muted-foreground">{d.duration}</div> : null}
                    <div className="w-full h-2 rounded bg-muted overflow-hidden">
                      <div className="h-2 bg-primary" style={{ width: `${dayPct}%` }} />
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {d.tasks.length === 0 ? (
                      <div className="text-sm text-muted-foreground">No specific tasks parsed. See raw plan below.</div>
                    ) : (
                      <div className="space-y-2">
                        {d.tasks.map((t, idx) => (
                          <label key={idx} className="flex items-start gap-2 text-sm">
                            <input
                              type="checkbox"
                              className="mt-1 h-4 w-4"
                              checked={Boolean(checks[d.day]?.[idx])}
                              onChange={() => toggle(d.day, idx)}
                            />
                            <span className="leading-5">{t}</span>
                          </label>
                        ))}
                      </div>
                    )}
                    <div className="flex gap-2">
                      <Button variant="secondary" className="flex-1" onClick={() => markAll(d.day, true)}>Mark all done</Button>
                      <Button variant="outline" className="flex-1" onClick={() => markAll(d.day, false)}>Clear day</Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Raw Plan</CardTitle>
              <CardDescription>Copy for reference or sharing</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex justify-end mb-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => navigator.clipboard.writeText(plan)}
                >
                  Copy Plan
                </Button>
              </div>
              <pre className="whitespace-pre-wrap font-mono text-xs">{plan}</pre>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
