import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Bell, Calendar, Heart, Trophy, Droplets, AlertTriangle } from "lucide-react";

export default function Notifications() {
  const notifications = {
    all: [
      { id: 1, type: "workout", icon: Calendar, title: "Workout Reminder", message: "Time for your evening run - 5km easy pace", time: "30 minutes ago", read: false },
      { id: 2, type: "achievement", icon: Trophy, title: "Goal Achieved!", message: "You've completed your weekly distance goal of 30km", time: "2 hours ago", read: false },
      { id: 3, type: "health", icon: Heart, title: "Recovery Alert", message: "Your HRV suggests you're well recovered. Great time for an intense workout!", time: "5 hours ago", read: true },
      { id: 4, type: "hydration", icon: Droplets, title: "Hydration Reminder", message: "Don't forget to drink water - you're at 60% of daily goal", time: "1 day ago", read: true },
      { id: 5, type: "injury", icon: AlertTriangle, title: "Injury Risk Warning", message: "Your training load ratio is elevated. Consider a rest day tomorrow.", time: "1 day ago", read: false },
      { id: 6, type: "workout", icon: Calendar, title: "Training Plan Updated", message: "Your training plan has been adjusted based on recent performance", time: "2 days ago", read: true },
    ],
    workouts: [
      { id: 1, type: "workout", icon: Calendar, title: "Workout Reminder", message: "Time for your evening run - 5km easy pace", time: "30 minutes ago", read: false },
      { id: 6, type: "workout", icon: Calendar, title: "Training Plan Updated", message: "Your training plan has been adjusted based on recent performance", time: "2 days ago", read: true },
    ],
    health: [
      { id: 3, type: "health", icon: Heart, title: "Recovery Alert", message: "Your HRV suggests you're well recovered. Great time for an intense workout!", time: "5 hours ago", read: true },
      { id: 4, type: "hydration", icon: Droplets, title: "Hydration Reminder", message: "Don't forget to drink water - you're at 60% of daily goal", time: "1 day ago", read: true },
      { id: 5, type: "injury", icon: AlertTriangle, title: "Injury Risk Warning", message: "Your training load ratio is elevated. Consider a rest day tomorrow.", time: "1 day ago", read: false },
    ],
    achievements: [
      { id: 2, type: "achievement", icon: Trophy, title: "Goal Achieved!", message: "You've completed your weekly distance goal of 30km", time: "2 hours ago", read: false },
    ],
  };

  const unreadCount = notifications.all.filter(n => !n.read).length;

  const NotificationList = ({ items }: { items: typeof notifications.all }) => (
    <div className="space-y-3">
      {items.map((notification) => {
        const Icon = notification.icon;
        return (
          <Card key={notification.id} className={notification.read ? "bg-muted/30" : ""}>
            <CardContent className="p-4">
              <div className="flex gap-4">
                <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                  notification.type === "achievement" ? "bg-primary/10 text-primary" :
                  notification.type === "injury" ? "bg-destructive/10 text-destructive" :
                  notification.type === "health" ? "bg-green-500/10 text-green-600" :
                  "bg-muted text-muted-foreground"
                }`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold text-sm">{notification.title}</h4>
                    {!notification.read && <Badge variant="default" className="ml-2">New</Badge>}
                  </div>
                  <p className="text-sm text-muted-foreground">{notification.message}</p>
                  <p className="text-xs text-muted-foreground">{notification.time}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Notifications</h1>
          <p className="text-muted-foreground mt-2">Stay updated with your fitness journey</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">Mark all as read</Button>
          <Button variant="outline" size="sm">
            <Bell className="h-4 w-4 mr-2" />
            Settings
          </Button>
        </div>
      </div>

      {unreadCount > 0 && (
        <Card className="border-primary/50 bg-primary/5">
          <CardContent className="p-4">
            <p className="text-sm">
              You have <span className="font-semibold">{unreadCount} unread notification{unreadCount > 1 ? 's' : ''}</span>
            </p>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all">
            All ({notifications.all.length})
          </TabsTrigger>
          <TabsTrigger value="workouts">
            Workouts ({notifications.workouts.length})
          </TabsTrigger>
          <TabsTrigger value="health">
            Health ({notifications.health.length})
          </TabsTrigger>
          <TabsTrigger value="achievements">
            Achievements ({notifications.achievements.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all">
          <NotificationList items={notifications.all} />
        </TabsContent>

        <TabsContent value="workouts">
          <NotificationList items={notifications.workouts} />
        </TabsContent>

        <TabsContent value="health">
          <NotificationList items={notifications.health} />
        </TabsContent>

        <TabsContent value="achievements">
          <NotificationList items={notifications.achievements} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
