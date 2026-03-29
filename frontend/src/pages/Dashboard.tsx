import { Activity, Flame, Moon, TrendingUp, Heart, Target } from "lucide-react";
import { MetricCard } from "@/components/dashboard/MetricCard";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Alert, AlertDescription } from "@/components/ui/alert";

const Dashboard = () => {
  const navigate = useNavigate();

  // Mock data - will be replaced with API calls
  const metrics = {
    todaySteps: 8432,
    todayCalories: 2150,
    weeklyWorkouts: 5,
    sleepScore: 82,
    injuryRisk: 'low' as 'low' | 'moderate' | 'high',
    activeStreak: 12,
  };

  const recentActivities = [
    { id: 1, type: 'Running', duration: 45, date: 'Today', calories: 420 },
    { id: 2, type: 'Cycling', duration: 60, date: 'Yesterday', calories: 380 },
    { id: 3, type: 'Strength', duration: 30, date: '2 days ago', calories: 210 },
  ];

  return (
    <div className="animate-fade-in">
      {/* Welcome Section */}
      <div className="mb-6">
        <h1 className="text-3xl md:text-4xl font-heading font-bold mb-2">
          Welcome back, Athlete! 👋
        </h1>
        <p className="text-muted-foreground">
          Here's your performance overview for today
        </p>
      </div>

      {/* Alert for high risk */}
      {metrics.injuryRisk === 'high' && (
        <Alert className="mb-6 border-destructive">
          <Heart className="h-4 w-4 text-destructive" />
          <AlertDescription>
            Your injury risk is elevated. Consider reviewing your training load.
          </AlertDescription>
        </Alert>
      )}

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        <MetricCard
          title="Steps Today"
          value={metrics.todaySteps.toLocaleString()}
          icon={Activity}
          trend={{ value: 12, label: 'vs yesterday' }}
        />
        
        <MetricCard
          title="Calories Burned"
          value={metrics.todayCalories.toLocaleString()}
          unit="kcal"
          icon={Flame}
          variant="accent"
          trend={{ value: 8, label: 'vs yesterday' }}
        />
        
        <MetricCard
          title="Weekly Workouts"
          value={metrics.weeklyWorkouts}
          icon={TrendingUp}
          variant="success"
        />
        
        <MetricCard
          title="Sleep Score"
          value={metrics.sleepScore}
          unit="/100"
          icon={Moon}
        />
        
        <MetricCard
          title="Active Streak"
          value={metrics.activeStreak}
          unit="days"
          icon={Target}
          variant="primary"
        />
        
        <MetricCard
          title="Injury Risk"
          value={metrics.injuryRisk === 'low' ? 'Low' : metrics.injuryRisk === 'moderate' ? 'Moderate' : 'High'}
          icon={Heart}
          variant={metrics.injuryRisk === 'low' ? 'success' : 'default'}
        />
      </div>

      {/* Recent Activities */}
      <Card className="p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-heading font-semibold">Recent Activities</h2>
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => navigate('/analytics/performance')}
          >
            View All
          </Button>
        </div>
        
        <div className="space-y-3">
          {recentActivities.map((activity) => (
            <div 
              key={activity.id}
              className="flex items-center justify-between p-3 bg-secondary rounded-lg"
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <Activity className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium">{activity.type}</p>
                  <p className="text-sm text-muted-foreground">{activity.date}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-semibold">{activity.duration} min</p>
                <p className="text-sm text-muted-foreground">{activity.calories} kcal</p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Button 
          className="h-auto py-4 justify-start gradient-primary"
          onClick={() => navigate('/data/manual')}
        >
          <Activity className="mr-2 h-5 w-5" />
          <div className="text-left">
            <p className="font-semibold">Log Workout</p>
            <p className="text-xs opacity-90">Add manual entry</p>
          </div>
        </Button>
        
        <Button 
          className="h-auto py-4 justify-start gradient-accent"
          onClick={() => navigate('/analytics/performance')}
        >
          <TrendingUp className="mr-2 h-5 w-5" />
          <div className="text-left">
            <p className="font-semibold">View Analytics</p>
            <p className="text-xs opacity-90">Track your progress</p>
          </div>
        </Button>
      </div>
    </div>
  );
};

export default Dashboard;
