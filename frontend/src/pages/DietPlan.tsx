import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { dietPlanAPI } from "@/services/api";

export default function DietPlan() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<string>("");
  const [structured, setStructured] = useState<Array<{ day: string; intensity?: string; title: string; desc: string; meals: Array<{ label: string; item: string }> }>>([]);

  // Inputs
  const [goal, setGoal] = useState("");
  const [dietType, setDietType] = useState("");
  const [mealsPerDay, setMealsPerDay] = useState<number>(3);
  const [calories, setCalories] = useState<number | undefined>(undefined);
  const [restrictions, setRestrictions] = useState<string>("");
  const [preferences, setPreferences] = useState<string>("");

  const handleGeneratePlan = async () => {
    setLoading(true);
    setPlan("");
    setStructured([]);
    try {
      const res = await dietPlanAPI.generate({
        goal,
        diet_type: dietType,
        meals_per_day: mealsPerDay,
        calories,
        restrictions: restrictions || undefined,
        preferences: preferences || undefined,
      });
      const text = res.plan || "";
      setPlan(text);
      setStructured(parsePlanToDays(text, mealsPerDay));
      toast({ title: "Diet Plan Generated", description: "Your personalized meal plan is ready!" });
    } catch (e: any) {
      toast({ title: "Failed to generate", description: e?.message || "Please try again.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  // Parse simple plan format into 7 days
  function parsePlanToDays(text: string, meals: number) {
    const lines = text.split(/\r?\n/).map(l => l.trim()).filter(l => l.length > 0);
    const days: Array<{ day: string; intensity?: string; title: string; desc: string; meals: Array<{ label: string; item: string }> }> = [];
    const dayRegex = /^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\s–\s([A-Za-z]+)/i;
    for (let i = 0; i < lines.length; i++) {
      const m = lines[i].match(dayRegex);
      if (m) {
        const day = m[1];
        const intensity = m[2];
        const title = lines[i + 1] || 'Daily Meal Plan';
        const desc = lines[i + 2] || '';
        // Collect explicit per-meal lines following 'Duration:'
        const mealsCaptured: Array<{ label: string; item: string }> = [];
        let j = i + 3;
        const labelRegex = /^(Breakfast|Lunch|Dinner|Snack|Evening\s+Snack)\s*:\s*(.*)$/i;
        const mealNumRegex = /^Meal\s+\d+\s*:\s*(.*)$/i;
        while (j < lines.length) {
          const line = lines[j];
          if (dayRegex.test(line) || /^-+/.test(line) || /^TRAINING GUIDELINES/i.test(line)) break;
          let matchLabel = line.match(labelRegex);
          if (matchLabel) {
            const lbl = matchLabel[1];
            const item = (matchLabel[2] || '').trim();
            mealsCaptured.push({ label: lbl.charAt(0).toUpperCase() + lbl.slice(1), item });
            j++; continue;
          }
          const numMatch = line.match(mealNumRegex);
          if (numMatch) {
            mealsCaptured.push({ label: `Meal ${mealsCaptured.length + 1}`, item: (numMatch[1] || '').trim() });
            j++; continue;
          }
          // move forward if it's another descriptive line
          j++;
        }
        const slots = mealsCaptured.length ? mealsCaptured : buildMealSlots(meals).map(lbl => ({ label: lbl, item: '' }));
        days.push({ day, intensity, title, desc, meals: slots });
      }
    }
    // Ensure unique 7 days order
    const order = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
    const map = new Map(days.map(d => [d.day, d] as const));
    return order.map(d => map.get(d) || { day: d, intensity: 'Moderate', title: 'Daily Meal Plan', desc: '', meals: buildMealSlots(meals).map(lbl => ({ label: lbl, item: '' })) });
  }

  function buildMealSlots(meals: number) {
    if (meals <= 3) return ['Breakfast','Lunch','Dinner'];
    if (meals === 4) return ['Breakfast','Lunch','Snack','Dinner'];
    if (meals === 5) return ['Breakfast','Snack','Lunch','Snack','Dinner'];
    return ['Breakfast','Snack','Lunch','Snack','Dinner','Evening Snack'];
  }

  // Local storage persistence for checklist
  const storageKey = (suffix: string) => `diet-checklist:${goal}|${dietType}|${mealsPerDay}:${suffix}`;
  const [checks, setChecks] = useState<Record<string, boolean>>(() => {
    try { return JSON.parse(localStorage.getItem(storageKey('state')) || '{}'); } catch { return {}; }
  });
  const setChecked = (key: string, val: boolean) => {
    setChecks(prev => {
      const next = { ...prev, [key]: val };
      localStorage.setItem(storageKey('state'), JSON.stringify(next));
      return next;
    });
  };
  const resetWeek = () => {
    setChecks({});
    localStorage.removeItem(storageKey('state'));
  };
  const completedCount = structured.reduce((sum, d) => sum + d.meals.filter((m, idx) => checks[`${d.day}:${idx}`]).length, 0);
  const totalCount = structured.reduce((sum, d) => sum + d.meals.length, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-heading font-bold text-foreground">Diet Recommendation</h1>
        <p className="text-muted-foreground mt-2">Get personalized nutrition plans based on your goals and preferences</p>
      </div>

      {!plan ? (
        <Card>
          <CardHeader>
            <CardTitle>Generate Your Diet Plan</CardTitle>
            <CardDescription>Tell us about your dietary preferences and goals</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="goal">Nutrition Goal</Label>
                <Input id="goal" value={goal} onChange={(e) => setGoal(e.target.value)} placeholder="Weight loss, Muscle gain, Maintenance" />
              </div>
              <div className="space-y-2">
                <Label>Diet Preference</Label>
                <Select value={dietType} onValueChange={setDietType}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select diet type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Balanced">Balanced</SelectItem>
                    <SelectItem value="Vegetarian">Vegetarian</SelectItem>
                    <SelectItem value="Vegan">Vegan</SelectItem>
                    <SelectItem value="Keto">Keto</SelectItem>
                    <SelectItem value="Paleo">Paleo</SelectItem>
                    <SelectItem value="Mediterranean">Mediterranean</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="meals">Meals per Day</Label>
                <Input id="meals" type="number" min={2} max={6} value={mealsPerDay} onChange={(e) => setMealsPerDay(Number(e.target.value))} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="calories">Daily Calories (optional)</Label>
                <Input id="calories" type="number" min={1200} max={4500} value={calories ?? ''} onChange={(e) => setCalories(e.target.value ? Number(e.target.value) : undefined)} />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="restrictions">Restrictions / Allergies</Label>
                <Textarea id="restrictions" value={restrictions} onChange={(e) => setRestrictions(e.target.value)} placeholder="e.g., Gluten-free, Dairy-free, No nuts" />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="preferences">Cuisine / Preferences</Label>
                <Input id="preferences" value={preferences} onChange={(e) => setPreferences(e.target.value)} placeholder="e.g., Indian veg focus, like rice bowls" />
              </div>
            </div>
            <Button onClick={handleGeneratePlan} disabled={!goal || !dietType || loading} className="w-full">
              {loading ? (<><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Generating...</>) : 'Generate Diet Plan'}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-heading font-bold">Your Nutrition Plan</h2>
              <p className="text-muted-foreground">AI-generated based on your inputs</p>
            </div>
            <Button variant="outline" onClick={() => setPlan("")}>
              Regenerate Plan
            </Button>
          </div>
          <Card>
            <CardHeader>
              <CardTitle>Weekly Progress</CardTitle>
              <CardDescription>{completedCount} / {totalCount} meals completed</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="w-full h-2 rounded bg-muted overflow-hidden">
                <div className="h-2 bg-primary" style={{ width: `${totalCount ? Math.round((completedCount/totalCount)*100) : 0}%` }} />
              </div>
              <div className="mt-3 flex gap-2">
                <Button variant="outline" onClick={resetWeek}>Reset Week</Button>
                <Button onClick={() => navigator.clipboard.writeText(plan)}>Copy Raw Text</Button>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-2">
            {structured.map((d) => (
              <Card key={d.day}>
                <CardHeader>
                  <CardTitle>{d.day} {d.intensity ? `– ${d.intensity}` : ''}</CardTitle>
                  <CardDescription>{d.title} {d.desc ? `• ${d.desc}` : ''}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  {d.meals.map((meal, idx) => {
                    const key = `${d.day}:${idx}`;
                    const checked = !!checks[key];
                    return (
                      <label key={key} className="flex items-center gap-3 p-2 border rounded">
                        <Checkbox checked={checked} onCheckedChange={(v) => setChecked(key, !!v)} />
                        <div className="text-sm">
                          <div className="font-medium">{meal.label}</div>
                          <div className="text-muted-foreground">{meal.item || '—'}</div>
                        </div>
                      </label>
                    );
                  })}
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={() => d.meals.forEach((_, idx) => setChecked(`${d.day}:${idx}`, true))}>Mark all eaten</Button>
                    <Button variant="outline" onClick={() => d.meals.forEach((_, idx) => setChecked(`${d.day}:${idx}`, false))}>Clear</Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
