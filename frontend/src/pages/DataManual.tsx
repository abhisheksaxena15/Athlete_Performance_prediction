import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useToast } from "@/hooks/use-toast";
import { Activity, Moon, Calendar as CalendarIcon, Save, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import type { WorkoutManualEntry, SleepLog } from "@/types";
import { workoutAPI, sleepAPI } from "@/services/api";

const DataManual = () => {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [workoutDate, setWorkoutDate] = useState<Date>(new Date());
  const [sleepDate, setSleepDate] = useState<Date>(new Date());
  
  const [workoutData, setWorkoutData] = useState<Partial<WorkoutManualEntry>>({
    type: 'running',
    duration: 0,
    heartRate: undefined,
    avgHeartRate: undefined,
    maxHeartRate: undefined,
    minHeartRate: undefined,
    bodyTemperature: undefined,
    chestTemp: undefined,
    handTemp: undefined,
    ankleTemp: undefined,
    steps: undefined,
    caloriesBurned: undefined,
    stressLevel: undefined,
    notes: '',
    // Running
    latitude: undefined,
    longitude: undefined,
    speed: undefined,
    avgSpeed: undefined,
    maxSpeed: undefined,
    cadence: undefined,
    distance: undefined,
    // Cycling
    power: undefined,
    avgPower: undefined,
    maxPower: undefined,
    cyclingCadence: undefined,
    elevation: undefined,
    elevationGain: undefined,
    // Weightlifting
    exerciseName: '',
    sets: undefined,
    reps: undefined,
    weight: undefined,
    restTime: undefined,
  });

  const [sleepData, setSleepData] = useState<Partial<SleepLog>>({
    bedtime: '',
    wakeTime: '',
    sleepQuality: 3,
    notes: '',
  });

  const handleWorkoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!workoutData.duration || workoutData.duration <= 0) {
      toast({
        title: "Validation Error",
        description: "Duration is required and must be greater than 0",
        variant: "destructive",
      });
      return;
    }

    // Minimal requirements to enable meaningful analytics
    // Common: Avg Heart Rate helps compute intensity metrics
    if (workoutData.avgHeartRate === undefined || isNaN(workoutData.avgHeartRate as any)) {
      toast({
        title: "Validation Error",
        description: "Average Heart Rate is required to compute intensity",
        variant: "destructive",
      });
      return;
    }

    // Sport-specific requirements
    if (workoutData.type === 'running' || workoutData.type === 'cycling') {
      if (workoutData.distance === undefined || isNaN(workoutData.distance)) {
        toast({
          title: "Validation Error",
          description: "Distance is required for running and cycling to compute pace/speed and distances",
          variant: "destructive",
        });
        return;
      }
    }

    if (workoutData.type === 'running') {
      if (workoutData.cadence === undefined || isNaN(workoutData.cadence as any)) {
        toast({
          title: "Validation Error",
          description: "Running cadence (steps/min) is required for cadence trends",
          variant: "destructive",
        });
        return;
      }
    }

    if (workoutData.type === 'cycling') {
      if (workoutData.power === undefined || isNaN(workoutData.power as any)) {
        toast({
          title: "Validation Error",
          description: "Average cycling power (watts) is required for power analysis",
          variant: "destructive",
        });
        return;
      }
      if (workoutData.elevationGain === undefined || isNaN(workoutData.elevationGain as any)) {
        toast({
          title: "Validation Error",
          description: "Elevation gain is required for cycling elevation metrics",
          variant: "destructive",
        });
        return;
      }
    }

    if (workoutData.type === 'weightlifting') {
      if (!workoutData.exerciseName || !workoutData.sets || !workoutData.reps || !workoutData.weight) {
        toast({
          title: "Validation Error",
          description: "Exercise name, sets, reps, and weight are required for weightlifting to compute volume",
          variant: "destructive",
        });
        return;
      }
    }

    setIsLoading(true);
    try {
      // Auto-derive avgSpeed for endurance sports when distance and duration are present
      let autoAvgSpeed: number | undefined = workoutData.avgSpeed;
      let autoSpeed: number | undefined = workoutData.speed;
      if ((workoutData.type === 'running' || workoutData.type === 'cycling') &&
          workoutData.distance !== undefined &&
          workoutData.duration && workoutData.duration > 0) {
        const hours = workoutData.duration / 60;
        const derived = hours > 0 ? (workoutData.distance as number) / hours : undefined;
        if (derived && !workoutData.speed) autoSpeed = parseFloat(derived.toFixed(2));
        if (derived && !workoutData.avgSpeed) autoAvgSpeed = parseFloat(derived.toFixed(2));
      }

      const completeWorkout = {
        ...workoutData,
        speed: autoSpeed,
        avgSpeed: autoAvgSpeed,
        date: workoutDate.toISOString().split('T')[0],
        timestamp: workoutDate.toISOString(),
      };
      
      await workoutAPI.createWorkout(completeWorkout);
      
      toast({
        title: "Workout Logged!",
        description: "Your workout has been saved successfully",
      });
      
      // Reset form
      setWorkoutData({
        type: 'running',
        duration: 0,
        heartRate: undefined,
        avgHeartRate: undefined,
        maxHeartRate: undefined,
        minHeartRate: undefined,
        bodyTemperature: undefined,
        chestTemp: undefined,
        handTemp: undefined,
        ankleTemp: undefined,
        steps: undefined,
        caloriesBurned: undefined,
        stressLevel: undefined,
        notes: '',
        latitude: undefined,
        longitude: undefined,
        speed: undefined,
        avgSpeed: undefined,
        maxSpeed: undefined,
        cadence: undefined,
        distance: undefined,
        power: undefined,
        avgPower: undefined,
        maxPower: undefined,
        cyclingCadence: undefined,
        elevation: undefined,
        elevationGain: undefined,
        exerciseName: '',
        sets: undefined,
        reps: undefined,
        weight: undefined,
        restTime: undefined,
      });
    } catch (error: any) {
      console.error('Workout submission error:', error);
      const errorMessage = error.message || "Failed to save workout. Please try again.";
      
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
    } finally {
      setIsLoading(false);
    }
  };

  const handleSleepSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!sleepData.bedtime || !sleepData.wakeTime) {
      toast({
        title: "Validation Error",
        description: "Bedtime and wake time are required",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      // Calculate total sleep
      const bedTime = new Date(`2000-01-01T${sleepData.bedtime}`);
      const wakeTime = new Date(`2000-01-01T${sleepData.wakeTime}`);
      let totalSleep = (wakeTime.getTime() - bedTime.getTime()) / (1000 * 60 * 60);
      if (totalSleep < 0) totalSleep += 24; // Handle overnight sleep

      const completeSleep = {
        ...sleepData,
        date: sleepDate.toISOString().split('T')[0],
        totalSleep,
      };
      
      await sleepAPI.createSleepLog(completeSleep);
      
      toast({
        title: "Sleep Logged!",
        description: "Your sleep data has been saved successfully",
      });
      
      // Reset form
      setSleepData({
        bedtime: '',
        wakeTime: '',
        sleepQuality: 3,
        notes: '',
      });
    } catch (error: any) {
      console.error('Sleep log submission error:', error);
      const errorMessage = error.message || "Failed to save sleep log. Please try again.";
      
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
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <h1 className="text-3xl md:text-4xl font-heading font-bold mb-2">
          Manual Data Entry
        </h1>
        <p className="text-muted-foreground">
          Log your workouts and sleep manually for comprehensive tracking
        </p>
      </div>

      <Tabs defaultValue="workout" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-6">
          <TabsTrigger value="workout" className="flex items-center gap-2">
            <Activity className="h-4 w-4" />
            Workout Entry
          </TabsTrigger>
          <TabsTrigger value="sleep" className="flex items-center gap-2">
            <Moon className="h-4 w-4" />
            Sleep Log
          </TabsTrigger>
        </TabsList>

        {/* Workout Entry Tab */}
        <TabsContent value="workout">
          <Card className="p-6">
            <form onSubmit={handleWorkoutSubmit} className="space-y-6">
              <div>
                <Label>Workout Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal mt-2",
                        !workoutDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {workoutDate ? format(workoutDate, "PPP") : <span>Pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={workoutDate}
                      onSelect={(date) => date && setWorkoutDate(date)}
                      initialFocus
                      className="pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="workoutType">Workout Type *</Label>
                  <Select
                    value={workoutData.type}
                    onValueChange={(value) => setWorkoutData({ ...workoutData, type: value as any })}
                    required
                  >
                    <SelectTrigger id="workoutType">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="running">Running</SelectItem>
                      <SelectItem value="cycling">Cycling</SelectItem>
                      <SelectItem value="weightlifting">Weightlifting</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="duration">Duration (minutes) *</Label>
                  <Input
                    id="duration"
                    type="number"
                    min="1"
                    placeholder="45"
                    value={workoutData.duration || ''}
                    onChange={(e) => setWorkoutData({ ...workoutData, duration: parseInt(e.target.value) || 0 })}
                    required
                  />
                </div>
              </div>

              {/* Common Fields: Heart Rate and Body Metrics */}
              <div className="border-t pt-4">
                <h3 className="font-semibold mb-4">Body Metrics</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="avgHeartRate">Avg Heart Rate (bpm) *</Label>
                    <Input
                      id="avgHeartRate"
                      type="number"
                      placeholder="145"
                      value={workoutData.avgHeartRate || ''}
                      onChange={(e) => setWorkoutData({ ...workoutData, avgHeartRate: parseInt(e.target.value) || undefined })}
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Running Specific Fields */}
              {workoutData.type === 'running' && (
                <>
                  <div className="border-t pt-4">
                    <h3 className="font-semibold mb-4">Running Details</h3>
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <Label htmlFor="distance">Distance (km)</Label>
                          <Input
                            id="distance"
                            type="number"
                            step="0.01"
                            placeholder="5.0"
                            value={workoutData.distance || ''}
                            onChange={(e) => setWorkoutData({ ...workoutData, distance: parseFloat(e.target.value) || undefined })}
                            required
                          />
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="cadence">Cadence (steps/min) *</Label>
                        <Input
                          id="cadence"
                          type="number"
                          placeholder="170"
                          value={workoutData.cadence || ''}
                          onChange={(e) => setWorkoutData({ ...workoutData, cadence: parseInt(e.target.value) || undefined })}
                          required
                        />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4"></div>
                    </div>
                  </div>
                </>
              )}

              {/* Cycling Specific Fields */}
              {workoutData.type === 'cycling' && (
                <>
                  <div className="border-t pt-4">
                    <h3 className="font-semibold mb-4">Cycling Details</h3>
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <Label htmlFor="distance">Distance (km)</Label>
                          <Input
                            id="distance"
                            type="number"
                            step="0.01"
                            placeholder="25.0"
                            value={workoutData.distance || ''}
                            onChange={(e) => setWorkoutData({ ...workoutData, distance: parseFloat(e.target.value) || undefined })}
                            required
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <Label htmlFor="power">Avg Power (watts) *</Label>
                          <Input
                            id="power"
                            type="number"
                            placeholder="250"
                            value={workoutData.power || ''}
                            onChange={(e) => setWorkoutData({ ...workoutData, power: parseInt(e.target.value) || undefined })}
                            required
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="elevationGain">Elevation Gain (meters) *</Label>
                          <Input
                            id="elevationGain"
                            type="number"
                            placeholder="300"
                            value={workoutData.elevationGain || ''}
                            onChange={(e) => setWorkoutData({ ...workoutData, elevationGain: parseInt(e.target.value) || undefined })}
                            required
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* Weightlifting Specific Fields */}
              {workoutData.type === 'weightlifting' && (
                <>
                  <div className="border-t pt-4">
                    <h3 className="font-semibold mb-4">Weightlifting Details</h3>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="exerciseName">Exercise Name *</Label>
                        <Input
                          id="exerciseName"
                          type="text"
                          placeholder="e.g., Bench Press, Squats, Deadlift"
                          value={workoutData.exerciseName || ''}
                          onChange={(e) => setWorkoutData({ ...workoutData, exerciseName: e.target.value })}
                          required
                        />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <Label htmlFor="sets">Sets *</Label>
                          <Input
                            id="sets"
                            type="number"
                            placeholder="3"
                            value={workoutData.sets || ''}
                            onChange={(e) => setWorkoutData({ ...workoutData, sets: parseInt(e.target.value) || undefined })}
                            required
                          />
                        </div>
                        <div>
                          <Label htmlFor="reps">Reps *</Label>
                          <Input
                            id="reps"
                            type="number"
                            placeholder="10"
                            value={workoutData.reps || ''}
                            onChange={(e) => setWorkoutData({ ...workoutData, reps: parseInt(e.target.value) || undefined })}
                            required
                          />
                        </div>
                        <div>
                          <Label htmlFor="weight">Weight (kg) *</Label>
                          <Input
                            id="weight"
                            type="number"
                            step="0.5"
                            placeholder="80"
                            value={workoutData.weight || ''}
                            onChange={(e) => setWorkoutData({ ...workoutData, weight: parseFloat(e.target.value) || undefined })}
                            required
                          />
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="restTime">Rest Time (seconds)</Label>
                        <Input
                          id="restTime"
                          type="number"
                          placeholder="60"
                          value={workoutData.restTime || ''}
                          onChange={(e) => setWorkoutData({ ...workoutData, restTime: parseInt(e.target.value) || undefined })}
                        />
                      </div>
                    </div>
                  </div>
                </>
              )}

              <div>
                <Label htmlFor="workoutNotes">Notes (Optional)</Label>
                <Textarea
                  id="workoutNotes"
                  placeholder="How did you feel? Any observations..."
                  value={workoutData.notes}
                  onChange={(e) => setWorkoutData({ ...workoutData, notes: e.target.value })}
                  rows={3}
                />
              </div>

              <div className="bg-muted/50 p-4 rounded-lg">
                <p className="text-sm text-muted-foreground">
                  <strong>Tip:</strong> Only essential fields are shown to keep analysis accurate and simple. For best insights, ensure required fields are filled.
                </p>
              </div>

              <Button type="submit" className="w-full gradient-primary" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    Save Workout
                  </>
                )}
              </Button>
            </form>
          </Card>
        </TabsContent>

        {/* Sleep Log Tab */}
        <TabsContent value="sleep">
          <Card className="p-6">
            <form onSubmit={handleSleepSubmit} className="space-y-6">
              <div>
                <Label>Sleep Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal mt-2",
                        !sleepDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {sleepDate ? format(sleepDate, "PPP") : <span>Pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={sleepDate}
                      onSelect={(date) => date && setSleepDate(date)}
                      initialFocus
                      className="pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="bedtime">Bedtime *</Label>
                  <Input
                    id="bedtime"
                    type="time"
                    value={sleepData.bedtime}
                    onChange={(e) => setSleepData({ ...sleepData, bedtime: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="wakeTime">Wake Time *</Label>
                  <Input
                    id="wakeTime"
                    type="time"
                    value={sleepData.wakeTime}
                    onChange={(e) => setSleepData({ ...sleepData, wakeTime: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="deepSleep">Deep Sleep (hours)</Label>
                  <Input
                    id="deepSleep"
                    type="number"
                    step="0.1"
                    placeholder="1.5"
                    value={sleepData.deepSleep || ''}
                    onChange={(e) => setSleepData({ ...sleepData, deepSleep: parseFloat(e.target.value) || undefined })}
                  />
                </div>

                <div>
                  <Label htmlFor="remSleep">REM Sleep (hours)</Label>
                  <Input
                    id="remSleep"
                    type="number"
                    step="0.1"
                    placeholder="1.8"
                    value={sleepData.remSleep || ''}
                    onChange={(e) => setSleepData({ ...sleepData, remSleep: parseFloat(e.target.value) || undefined })}
                  />
                </div>

                <div>
                  <Label htmlFor="lightSleep">Light Sleep (hours)</Label>
                  <Input
                    id="lightSleep"
                    type="number"
                    step="0.1"
                    placeholder="3.5"
                    value={sleepData.lightSleep || ''}
                    onChange={(e) => setSleepData({ ...sleepData, lightSleep: parseFloat(e.target.value) || undefined })}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="sleepQuality">Sleep Quality * (1 = Poor, 5 = Excellent)</Label>
                <div className="flex gap-2 mt-2">
                  {[1, 2, 3, 4, 5].map((rating) => (
                    <Button
                      key={rating}
                      type="button"
                      variant={sleepData.sleepQuality === rating ? "default" : "outline"}
                      className={cn(
                        "flex-1",
                        sleepData.sleepQuality === rating && "gradient-primary"
                      )}
                      onClick={() => setSleepData({ ...sleepData, sleepQuality: rating as any })}
                    >
                      {rating}
                    </Button>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  {sleepData.sleepQuality === 1 && "Very poor sleep, multiple awakenings"}
                  {sleepData.sleepQuality === 2 && "Poor sleep, restless night"}
                  {sleepData.sleepQuality === 3 && "Fair sleep, some interruptions"}
                  {sleepData.sleepQuality === 4 && "Good sleep, mostly uninterrupted"}
                  {sleepData.sleepQuality === 5 && "Excellent sleep, fully rested"}
                </p>
              </div>

              <div>
                <Label htmlFor="disturbances">Number of Awakenings</Label>
                <Input
                  id="disturbances"
                  type="number"
                  min="0"
                  placeholder="2"
                  value={sleepData.disturbances || ''}
                  onChange={(e) => setSleepData({ ...sleepData, disturbances: parseInt(e.target.value) || undefined })}
                />
              </div>

              <div>
                <Label htmlFor="sleepNotes">Notes (Optional)</Label>
                <Textarea
                  id="sleepNotes"
                  placeholder="Dreams, factors affecting sleep, how you felt upon waking..."
                  value={sleepData.notes}
                  onChange={(e) => setSleepData({ ...sleepData, notes: e.target.value })}
                  rows={3}
                />
              </div>

              <div className="bg-muted/50 p-4 rounded-lg">
                <p className="text-sm text-muted-foreground">
                  <strong>Sleep Tip:</strong> Consistent sleep tracking helps our AI predict 
                  your recovery status and optimize your training schedule.
                </p>
              </div>

              <Button type="submit" className="w-full gradient-primary" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    Save Sleep Log
                  </>
                )}
              </Button>
            </form>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default DataManual;
