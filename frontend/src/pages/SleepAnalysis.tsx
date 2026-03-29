import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Moon, Clock, TrendingUp, AlertCircle } from "lucide-react";
import { Progress } from "@/components/ui/progress";

export default function SleepAnalysis() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-heading font-bold text-foreground">Sleep Quality Analysis</h1>
        <p className="text-muted-foreground mt-2">Track and improve your sleep patterns for better recovery</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sleep Score</CardTitle>
            <Moon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">82/100</div>
            <p className="text-xs text-muted-foreground">Good quality</p>
            <Progress value={82} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Duration</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">7h 32m</div>
            <p className="text-xs text-muted-foreground">Last 7 days</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sleep Consistency</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">88%</div>
            <p className="text-xs text-muted-foreground">Very consistent</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Awakenings</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2.3</div>
            <p className="text-xs text-muted-foreground">Avg per night</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="stages">Sleep Stages</TabsTrigger>
          <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Sleep Trends</CardTitle>
              <CardDescription>Your sleep patterns over the last 30 days</CardDescription>
            </CardHeader>
            <CardContent className="h-[400px] flex items-center justify-center">
              <p className="text-muted-foreground">Sleep trend chart will appear here</p>
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Best Sleep Day</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold mb-2">Thursday</p>
                <p className="text-sm text-muted-foreground">Consistently your best sleep quality day with 8h 15m average duration</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Sleep Debt</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold mb-2">-45 minutes</p>
                <p className="text-sm text-muted-foreground">You're sleeping 45 minutes less than your optimal 8 hours</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="stages" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Sleep Stage Breakdown</CardTitle>
              <CardDescription>Distribution of your sleep stages</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Deep Sleep</span>
                  <span className="text-sm text-muted-foreground">1h 45m (23%)</span>
                </div>
                <Progress value={23} className="h-2" />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">REM Sleep</span>
                  <span className="text-sm text-muted-foreground">1h 30m (20%)</span>
                </div>
                <Progress value={20} className="h-2" />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Light Sleep</span>
                  <span className="text-sm text-muted-foreground">4h 17m (57%)</span>
                </div>
                <Progress value={57} className="h-2" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Sleep Stage Analysis</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 rounded-lg bg-muted">
                <h4 className="font-semibold mb-2">Deep Sleep Quality</h4>
                <p className="text-sm text-muted-foreground">Your deep sleep percentage is within healthy range (20-25%). This stage is crucial for physical recovery.</p>
              </div>
              <div className="p-4 rounded-lg bg-muted">
                <h4 className="font-semibold mb-2">REM Sleep</h4>
                <p className="text-sm text-muted-foreground">REM sleep is slightly below optimal (25%). Consider reducing screen time before bed to improve this.</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="recommendations" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Personalized Sleep Recommendations</CardTitle>
              <CardDescription>AI-generated suggestions to improve your sleep quality</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 rounded-lg border border-primary/20 bg-primary/5">
                <h4 className="font-semibold mb-2 flex items-center gap-2">
                  <Moon className="h-4 w-4" />
                  Optimize Bedtime
                </h4>
                <p className="text-sm text-muted-foreground mb-3">Based on your sleep patterns, your ideal bedtime is 10:30 PM for optimal recovery.</p>
                <Button size="sm">Set Reminder</Button>
              </div>

              <div className="p-4 rounded-lg border">
                <h4 className="font-semibold mb-2">Reduce Screen Time</h4>
                <p className="text-sm text-muted-foreground">Stop using electronic devices 1 hour before bed to improve REM sleep quality.</p>
              </div>

              <div className="p-4 rounded-lg border">
                <h4 className="font-semibold mb-2">Temperature Control</h4>
                <p className="text-sm text-muted-foreground">Keep your bedroom between 60-67°F (15-19°C) for optimal sleep quality.</p>
              </div>

              <div className="p-4 rounded-lg border">
                <h4 className="font-semibold mb-2">Consistency is Key</h4>
                <p className="text-sm text-muted-foreground">Try to maintain the same sleep schedule on weekends. Your consistency score can improve by 12% with regular timing.</p>
              </div>

              <div className="p-4 rounded-lg border">
                <h4 className="font-semibold mb-2">Pre-Workout Timing</h4>
                <p className="text-sm text-muted-foreground">Avoid intense workouts within 3 hours of bedtime to prevent elevated heart rate affecting sleep onset.</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
