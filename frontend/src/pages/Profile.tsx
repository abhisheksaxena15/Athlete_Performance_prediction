import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { User, Activity, Target, Utensils, Save, LogOut, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { profileAPI, authAPI } from "@/services/api";

const Profile = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  const [user, setUser] = useState({
    name: "",
    email: "",
    phone: "",
  });

  const [profile, setProfile] = useState({
    age: null as number | null,
    height: null as number | null,
    weight: null as number | null,
    gender: null as "male" | "female" | "other" | null,
    activityLevel: null as "sedentary" | "light" | "moderate" | "very_active" | "athlete" | null,
    sports: [] as string[],
    weeklyWorkouts: null as string | null,
    primaryGoal: null as string | null,
    dietType: null as string | null,
    allergies: [] as string[],
    hydrationGoal: null as number | null,
    experienceLevel: null as string | null,
    injuries: null as string | null,
    medications: null as string | null,
    sleepHours: null as number | null,
    stressLevel: null as string | null,
    targetWeight: null as number | null,
    targetDistance: null as number | null,
    targetTime: null as number | null,
    mealPreference: null as string | null,
  });

  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    setIsLoading(true);
    try {
      const data = await profileAPI.getProfile();
      setUser({
        name: data.user.name,
        email: data.user.email || "",
        phone: data.user.phone || "",
      });
      
      if (data.profile) {
        setProfile({
          age: data.profile.age,
          height: data.profile.height,
          weight: data.profile.weight,
          gender: data.profile.gender,
          activityLevel: data.profile.activityLevel,
          sports: data.profile.sports || [],
          weeklyWorkouts: data.profile.weeklyWorkouts,
          primaryGoal: data.profile.primaryGoal,
          dietType: data.profile.dietType,
          allergies: data.profile.allergies || [],
          hydrationGoal: data.profile.hydrationGoal,
          experienceLevel: data.profile.experienceLevel,
          injuries: data.profile.injuries,
          medications: data.profile.medications,
          sleepHours: data.profile.sleepHours,
          stressLevel: data.profile.stressLevel,
          targetWeight: data.profile.targetWeight,
          targetDistance: data.profile.targetDistance,
          targetTime: data.profile.targetTime,
          mealPreference: data.profile.mealPreference,
        });
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to load profile",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await profileAPI.updateProfile(profile);
      
      toast({
        title: "Profile Updated",
        description: "Your changes have been saved successfully",
      });
      
      setIsEditing(false);
      await loadProfile();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to update profile",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = () => {
    authAPI.logout();
    toast({
      title: "Logged Out",
      description: "You've been successfully logged out",
    });
    navigate("/auth/login");
  };

  const handleDeleteAccount = async () => {
    try {
      await profileAPI.deleteAccount();
      authAPI.logout();
      
      toast({
        title: "Account Deleted",
        description: "Your account has been permanently deleted",
        variant: "destructive",
      });
      
      navigate("/");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to delete account",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const sportsOptions = [
    "Running", "Cycling", "Swimming", "Weightlifting", 
    "CrossFit", "Yoga", "HIIT", "Walking", "Other"
  ];

  const allergyOptions = [
    "None", "Dairy", "Gluten", "Nuts", "Shellfish", "Soy", "Eggs"
  ];

  const toggleArrayItem = (field: 'sports' | 'allergies', item: string) => {
    setProfile(prev => {
      const currentArray = prev[field];
      const newArray = currentArray.includes(item)
        ? currentArray.filter(i => i !== item)
        : [...currentArray, item];
      return { ...prev, [field]: newArray };
    });
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <h1 className="text-3xl md:text-4xl font-heading font-bold mb-2">
          Profile Settings
        </h1>
        <p className="text-muted-foreground">
          Manage your personal information and preferences
        </p>
      </div>

      {/* Profile Header Card */}
      <Card className="p-6 mb-6">
        <div className="flex flex-col md:flex-row items-center gap-6">
          <Avatar className="h-24 w-24">
            <AvatarFallback className="text-2xl gradient-primary">
              {profile.name.split(' ').map(n => n[0]).join('')}
            </AvatarFallback>
          </Avatar>
          
          <div className="flex-1 text-center md:text-left">
            <h2 className="text-2xl font-heading font-bold mb-1">{user.name}</h2>
            <p className="text-muted-foreground mb-4">{user.email || user.phone}</p>
            <div className="flex flex-wrap gap-2 justify-center md:justify-start">
              <span className="px-3 py-1 bg-primary/10 text-primary text-sm rounded-full">
                {profile.activityLevel.replace('_', ' ')}
              </span>
              {profile.sports.map(sport => (
                <span key={sport} className="px-3 py-1 bg-accent/10 text-accent text-sm rounded-full">
                  {sport}
                </span>
              ))}
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              variant={isEditing ? "default" : "outline"}
              onClick={() => setIsEditing(!isEditing)}
            >
              {isEditing ? "Cancel" : "Edit Profile"}
            </Button>
            {isEditing && (
              <Button onClick={handleSave} className="gradient-primary" disabled={isSaving}>
                {isSaving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    Save Changes
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Tabs for different sections */}
      <Tabs defaultValue="personal" className="w-full">
        <TabsList className="grid w-full grid-cols-4 mb-6">
          <TabsTrigger value="personal" className="flex items-center gap-2">
            <User className="h-4 w-4" />
            <span className="hidden sm:inline">Personal</span>
          </TabsTrigger>
          <TabsTrigger value="fitness" className="flex items-center gap-2">
            <Activity className="h-4 w-4" />
            <span className="hidden sm:inline">Fitness</span>
          </TabsTrigger>
          <TabsTrigger value="goals" className="flex items-center gap-2">
            <Target className="h-4 w-4" />
            <span className="hidden sm:inline">Goals</span>
          </TabsTrigger>
          <TabsTrigger value="diet" className="flex items-center gap-2">
            <Utensils className="h-4 w-4" />
            <span className="hidden sm:inline">Diet</span>
          </TabsTrigger>
        </TabsList>

        {/* Personal Information Tab */}
        <TabsContent value="personal">
          <Card className="p-6">
            <h3 className="text-xl font-heading font-semibold mb-4">Personal Information</h3>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    value={user.name}
                    onChange={(e) => setUser({ ...user, name: e.target.value })}
                    disabled
                    className="bg-muted"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Name cannot be changed here
                  </p>
                </div>

                <div>
                  <Label htmlFor="email">Email / Phone</Label>
                  <Input
                    id="email"
                    type="text"
                    value={user.email || user.phone || ""}
                    disabled
                    className="bg-muted"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Contact information cannot be changed
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <Label htmlFor="age">Age</Label>
                  <Input
                    id="age"
                    type="number"
                    value={profile.age || ""}
                    onChange={(e) => setProfile({ ...profile, age: e.target.value ? parseInt(e.target.value) : null })}
                    disabled={!isEditing}
                  />
                </div>

                <div>
                  <Label htmlFor="gender">Gender</Label>
                  <Select
                    value={profile.gender}
                    onValueChange={(value) => setProfile({ ...profile, gender: value })}
                    disabled={!isEditing}
                  >
                    <SelectTrigger id="gender">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="height">Height (cm)</Label>
                  <Input
                    id="height"
                    type="number"
                    value={profile.height || ""}
                    onChange={(e) => setProfile({ ...profile, height: e.target.value ? parseFloat(e.target.value) : null })}
                    disabled={!isEditing}
                  />
                </div>

                <div>
                  <Label htmlFor="weight">Weight (kg)</Label>
                  <Input
                    id="weight"
                    type="number"
                    value={profile.weight || ""}
                    onChange={(e) => setProfile({ ...profile, weight: e.target.value ? parseFloat(e.target.value) : null })}
                    disabled={!isEditing}
                  />
                </div>
              </div>

              {!isEditing && profile.weight && profile.height && (
                <div className="pt-4 border-t">
                  <p className="text-sm text-muted-foreground mb-2">
                    <strong>BMI:</strong> {(profile.weight / ((profile.height / 100) ** 2)).toFixed(1)} kg/m²
                  </p>
                </div>
              )}
            </div>
          </Card>
        </TabsContent>

        {/* Fitness Tab */}
        <TabsContent value="fitness">
          <Card className="p-6">
            <h3 className="text-xl font-heading font-semibold mb-4">Fitness Profile</h3>
            <div className="space-y-6">
              <div>
                <Label htmlFor="activityLevel">Activity Level</Label>
                <Select
                  value={profile.activityLevel || ""}
                  onValueChange={(value) => setProfile({ ...profile, activityLevel: value as any })}
                  disabled={!isEditing}
                >
                  <SelectTrigger id="activityLevel">
                    <SelectValue placeholder="Select activity level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sedentary">Sedentary</SelectItem>
                    <SelectItem value="light">Light</SelectItem>
                    <SelectItem value="moderate">Moderate</SelectItem>
                    <SelectItem value="very_active">Very Active</SelectItem>
                    <SelectItem value="athlete">Athlete</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Sports & Activities</Label>
                <div className="grid grid-cols-2 gap-3 mt-2">
                  {sportsOptions.map((sport) => (
                    <div key={sport} className="flex items-center space-x-2">
                      <Checkbox
                        id={`sport-${sport}`}
                        checked={profile.sports.includes(sport)}
                        onCheckedChange={() => isEditing && toggleArrayItem('sports', sport)}
                        disabled={!isEditing}
                      />
                      <Label htmlFor={`sport-${sport}`} className={!isEditing ? "opacity-50" : "cursor-pointer"}>
                        {sport}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <Label htmlFor="weeklyWorkouts">Weekly Workout Frequency</Label>
                <Select
                  value={profile.weeklyWorkouts}
                  onValueChange={(value) => setProfile({ ...profile, weeklyWorkouts: value })}
                  disabled={!isEditing}
                >
                  <SelectTrigger id="weeklyWorkouts">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1-2">1-2 times per week</SelectItem>
                    <SelectItem value="3-4">3-4 times per week</SelectItem>
                    <SelectItem value="5-6">5-6 times per week</SelectItem>
                    <SelectItem value="7+">Daily (7+ times)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </Card>
        </TabsContent>

        {/* Goals Tab */}
        <TabsContent value="goals">
          <Card className="p-6">
            <h3 className="text-xl font-heading font-semibold mb-4">Fitness Goals</h3>
            <div className="space-y-6">
              <div>
                <Label htmlFor="primaryGoal">Primary Goal</Label>
                <Select
                  value={profile.primaryGoal}
                  onValueChange={(value) => setProfile({ ...profile, primaryGoal: value })}
                  disabled={!isEditing}
                >
                  <SelectTrigger id="primaryGoal">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="weight_loss">Weight Loss</SelectItem>
                    <SelectItem value="muscle_gain">Muscle Gain</SelectItem>
                    <SelectItem value="endurance">Endurance Training</SelectItem>
                    <SelectItem value="performance">Athletic Performance</SelectItem>
                    <SelectItem value="wellness">General Wellness</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="bg-muted/50 p-4 rounded-lg">
                <h4 className="font-semibold mb-2">Goal Progress</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  Track your progress towards your fitness goals
                </p>
                <Button variant="outline" className="w-full" onClick={() => navigate('/analytics/performance')}>
                  View Detailed Analytics
                </Button>
              </div>
            </div>
          </Card>
        </TabsContent>

        {/* Diet Tab */}
        <TabsContent value="diet">
          <Card className="p-6">
            <h3 className="text-xl font-heading font-semibold mb-4">Dietary Preferences</h3>
            <div className="space-y-6">
              <div>
                <Label htmlFor="dietType">Diet Type</Label>
                <Select
                  value={profile.dietType}
                  onValueChange={(value) => setProfile({ ...profile, dietType: value })}
                  disabled={!isEditing}
                >
                  <SelectTrigger id="dietType">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="omnivore">Omnivore</SelectItem>
                    <SelectItem value="vegetarian">Vegetarian</SelectItem>
                    <SelectItem value="vegan">Vegan</SelectItem>
                    <SelectItem value="pescatarian">Pescatarian</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Allergies & Restrictions</Label>
                <div className="grid grid-cols-2 gap-3 mt-2">
                  {allergyOptions.map((allergy) => (
                    <div key={allergy} className="flex items-center space-x-2">
                      <Checkbox
                        id={`allergy-${allergy}`}
                        checked={profile.allergies.includes(allergy)}
                        onCheckedChange={() => isEditing && toggleArrayItem('allergies', allergy)}
                        disabled={!isEditing}
                      />
                      <Label htmlFor={`allergy-${allergy}`} className={!isEditing ? "opacity-50" : "cursor-pointer"}>
                        {allergy}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <Label htmlFor="hydrationGoal">Daily Hydration Goal (liters)</Label>
                <Input
                  id="hydrationGoal"
                  type="number"
                  step="0.5"
                  value={profile.hydrationGoal || ""}
                  onChange={(e) => setProfile({ ...profile, hydrationGoal: e.target.value ? parseFloat(e.target.value) : null })}
                  disabled={!isEditing}
                />
              </div>

              <div className="bg-muted/50 p-4 rounded-lg">
                <h4 className="font-semibold mb-2">Nutrition Plan</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  Get personalized meal recommendations based on your goals
                </p>
                <Button variant="outline" className="w-full" onClick={() => navigate('/plans/diet')}>
                  View Diet Plan
                </Button>
              </div>
            </div>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Account Actions */}
      <Card className="p-6 mt-6">
        <h3 className="text-xl font-heading font-semibold mb-4">Account Actions</h3>
        <div className="space-y-3">
          <Button
            variant="outline"
            className="w-full justify-start"
            onClick={handleLogout}
          >
            <LogOut className="mr-2 h-4 w-4" />
            Log Out
          </Button>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="destructive"
                className="w-full justify-start"
              >
                Delete Account
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete your account
                  and remove all your data from our servers including workouts, sleep logs,
                  and training plans.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDeleteAccount} className="bg-destructive">
                  Delete Account
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </Card>
    </div>
  );
};

export default Profile;
