// Core data models for HealthTrack application

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  age: number;
  weight: number; // kg
  height: number; // cm
  gender: 'male' | 'female' | 'other';
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'very_active' | 'athlete';
  sports: string[];
  goals: string[];
  createdAt: string;
  updatedAt: string;
}

export interface WorkoutManualEntry {
  id?: string;
  userId: string;
  date: string;
  timestamp?: string; // ISO timestamp for precise timing
  type: 'running' | 'cycling' | 'weightlifting' | 'other';
  activityId?: number; // Activity ID matching dataset (0=lying, 1=sitting, etc.)
  duration: number; // minutes
  
  // Common fields
  heartRate?: number; // bpm (average)
  avgHeartRate?: number; // average heart rate
  maxHeartRate?: number; // maximum heart rate
  minHeartRate?: number; // minimum heart rate
  bodyTemperature?: number; // Celsius (chest temp preferred)
  handTemp?: number; // Celsius
  chestTemp?: number; // Celsius
  ankleTemp?: number; // Celsius
  steps?: number; // step count
  caloriesBurned?: number; // calories
  stressLevel?: number; // 1-10 scale
  notes?: string;
  
  // Running specific
  latitude?: number;
  longitude?: number;
  speed?: number; // km/h (average)
  avgSpeed?: number; // average speed
  maxSpeed?: number; // maximum speed
  cadence?: number; // steps/min for running
  distance?: number; // km
  
  // Cycling specific
  power?: number; // watts (average)
  avgPower?: number; // average power
  maxPower?: number; // maximum power
  cyclingCadence?: number; // rpm for cycling
  elevation?: number; // meters
  elevationGain?: number; // meters gained
  
  // Weightlifting specific
  exerciseName?: string;
  sets?: number;
  reps?: number;
  weight?: number; // kg
  restTime?: number; // seconds
  volume?: number; // total volume (sets * reps * weight)
}

export interface SleepLog {
  id?: string;
  userId: string;
  date: string;
  bedtime: string;
  wakeTime: string;
  totalSleep: number; // hours
  deepSleep?: number; // hours
  remSleep?: number; // hours
  lightSleep?: number; // hours
  sleepQuality: 1 | 2 | 3 | 4 | 5; // 1=poor, 5=excellent
  disturbances?: number;
  notes?: string;
}

export interface SmartwatchSample {
  timestamp: string;
  activityId?: number;
  heartRate?: number;
  handTemp?: number;
  chestTemp?: number;
  ankleTemp?: number;
  steps?: number;
  distance?: number;
  caloriesBurned?: number;
  activeMinutes?: number;
  sleepMinutes?: number;
  stressLevel?: number;
  // Accelerometer data (if available)
  accX?: number;
  accY?: number;
  accZ?: number;
  // Gyroscope data (if available)
  gyroX?: number;
  gyroY?: number;
  gyroZ?: number;
}

export interface PerformanceSummary {
  userId: string;
  period: 'week' | 'month' | 'year';
  sport: string;
  totalWorkouts: number;
  totalDuration: number; // minutes
  totalDistance?: number; // km
  avgHeartRate: number;
  maxHeartRate: number;
  caloriesBurned: number;
  trend: 'improving' | 'stable' | 'declining';
  comparison: {
    previousPeriod: number; // percentage change
    peers?: number; // percentile ranking
  };
}

export interface SleepAnalysis {
  userId: string;
  period: 'week' | 'month';
  avgTotalSleep: number; // hours
  avgDeepSleep: number; // hours
  avgRemSleep: number; // hours
  avgQuality: number; // 1-5
  consistency: number; // 0-100
  classification: 'excellent' | 'good' | 'fair' | 'poor';
  recommendations: string[];
  trends: {
    date: string;
    quality: number;
  }[];
}

export interface InjuryRiskPrediction {
  userId: string;
  riskLevel: 'low' | 'moderate' | 'high' | 'very_high';
  riskScore: number; // 0-100
  factors: {
    trainingLoad: 'normal' | 'elevated' | 'excessive';
    recovery: 'adequate' | 'insufficient';
    sleepQuality: 'good' | 'poor';
    recentChanges: string[];
  };
  recommendations: string[];
  focusAreas: string[];
  nextCheckDate: string;
}

export interface TrainingPlan {
  id: string;
  userId: string;
  name: string;
  goal: string;
  duration: number; // weeks
  startDate: string;
  endDate: string;
  currentWeek: number;
  weeks: TrainingWeek[];
  adaptable: boolean;
  status: 'active' | 'completed' | 'paused';
}

export interface TrainingWeek {
  weekNumber: number;
  focus: string;
  sessions: TrainingSession[];
  restDays: number;
}

export interface TrainingSession {
  day: string;
  type: string;
  duration: number;
  intensity: string;
  description: string;
  completed?: boolean;
}

export interface DietRecommendation {
  userId: string;
  goal: 'performance' | 'weight_loss' | 'muscle_gain' | 'maintenance';
  dailyCalories: number;
  macros: {
    protein: number; // grams
    carbs: number; // grams
    fats: number; // grams
  };
  mealPlan: MealSuggestion[];
  hydrationTarget: number; // liters
  supplements?: string[];
  restrictions?: string[];
  notes: string[];
}

export interface MealSuggestion {
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  timing?: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  type: 'workout_reminder' | 'goal_achieved' | 'risk_alert' | 'plan_update' | 'sleep_insight';
  title: string;
  message: string;
  priority: 'low' | 'medium' | 'high';
  read: boolean;
  actionUrl?: string;
  createdAt: string;
}

export interface DashboardMetrics {
  todaySteps: number;
  todayCalories: number;
  weeklyWorkouts: number;
  sleepScore: number;
  injuryRisk: 'low' | 'moderate' | 'high';
  activeStreak: number;
  recentActivities: WorkoutManualEntry[];
  upcomingPlans: TrainingSession[];
}
