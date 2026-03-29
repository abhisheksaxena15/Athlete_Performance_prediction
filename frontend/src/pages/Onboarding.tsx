import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { ArrowRight, ArrowLeft, Check } from "lucide-react";

interface OnboardingData {
  // Personal Info
  age: string;
  height: string;
  weight: string;
  gender: string;
  
  // Fitness Level
  activityLevel: string;
  sports: string[];
  experienceLevel: string;
  weeklyWorkouts: string;
  
  // Goals
  primaryGoal: string;
  targetWeight?: string;
  targetDistance?: string;
  targetTime?: string;
  
  // Dietary Preferences
  dietType: string;
  allergies: string[];
  mealPreference: string;
  hydrationGoal: string;
  
  // Health Info
  injuries: string;
  medications: string;
  sleepHours: string;
  stressLevel: string;
  restingHeartRate?: string;
  bodyTemperature?: string;
}

const Onboarding = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const totalSteps = 5;
  
  const [formData, setFormData] = useState<OnboardingData>({
    age: "",
    height: "",
    weight: "",
    gender: "",
    activityLevel: "",
    sports: [],
    experienceLevel: "",
    weeklyWorkouts: "",
    primaryGoal: "",
    dietType: "",
    allergies: [],
    mealPreference: "",
    hydrationGoal: "",
    injuries: "",
    medications: "",
    sleepHours: "",
    stressLevel: "",
    restingHeartRate: "",
    bodyTemperature: "",
  });

  // Check if user is authenticated
  useEffect(() => {
    const token = localStorage.getItem('authToken');
    if (!token) {
      toast({
        title: "Authentication Required",
        description: "Please register or login first",
        variant: "destructive",
      });
      navigate("/auth/register");
    }
  }, [navigate, toast]);

  const sportsOptions = [
    "Running", "Cycling", "Swimming", "Weightlifting", 
    "CrossFit", "Yoga", "HIIT", "Walking", "Other"
  ];

  const allergyOptions = [
    "None", "Dairy", "Gluten", "Nuts", "Shellfish", "Soy", "Eggs"
  ];

  const handleNext = () => {
    // Validation for each step
    if (step === 1) {
      if (!formData.age || !formData.height || !formData.weight || !formData.gender) {
        toast({
          title: "Incomplete Information",
          description: "Please fill in all required fields",
          variant: "destructive",
        });
        return;
      }
    }
    
    if (step === 2) {
      if (!formData.activityLevel || formData.sports.length === 0 || !formData.weeklyWorkouts) {
        toast({
          title: "Incomplete Information",
          description: "Please complete your fitness profile",
          variant: "destructive",
        });
        return;
      }
    }
    
    if (step === 3) {
      if (!formData.primaryGoal) {
        toast({
          title: "Select a Goal",
          description: "Please select your primary fitness goal",
          variant: "destructive",
        });
        return;
      }
    }

    if (step < totalSteps) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleSubmit = async () => {
    try {
      // Save onboarding data to profile
      const profileData = {
        age: formData.age ? parseInt(formData.age) : undefined,
        height: formData.height ? parseFloat(formData.height) : undefined,
        weight: formData.weight ? parseFloat(formData.weight) : undefined,
        gender: formData.gender || undefined,
        activityLevel: formData.activityLevel || undefined,
        sports: formData.sports.length > 0 ? formData.sports : undefined,
        weeklyWorkouts: formData.weeklyWorkouts || undefined,
        primaryGoal: formData.primaryGoal || undefined,
        dietType: formData.dietType || undefined,
        allergies: formData.allergies.length > 0 ? formData.allergies : undefined,
        hydrationGoal: formData.hydrationGoal ? parseFloat(formData.hydrationGoal) : undefined,
        experienceLevel: formData.experienceLevel || undefined,
        injuries: formData.injuries || undefined,
        medications: formData.medications || undefined,
        sleepHours: formData.sleepHours ? parseFloat(formData.sleepHours) : undefined,
        stressLevel: formData.stressLevel || undefined,
        targetWeight: formData.targetWeight ? parseFloat(formData.targetWeight) : undefined,
        targetDistance: formData.targetDistance ? parseFloat(formData.targetDistance) : undefined,
        targetTime: formData.targetTime ? parseInt(formData.targetTime) : undefined,
        mealPreference: formData.mealPreference || undefined,
        restingHeartRate: formData.restingHeartRate ? parseInt(formData.restingHeartRate) : undefined,
        bodyTemperature: formData.bodyTemperature ? parseFloat(formData.bodyTemperature) : undefined,
      };

      const { profileAPI } = await import('@/services/api');
      await profileAPI.updateProfile(profileData);
      
      toast({
        title: "Profile Created!",
        description: "Your personalized health analytics are ready",
      });
      
      navigate("/dashboard");
    } catch (error: any) {
      console.error('Onboarding error:', error);
      const errorMessage = error.message || "Failed to save profile. Please try again.";
      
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
    }
  };

  const updateFormData = (field: keyof OnboardingData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const toggleArrayItem = (field: 'sports' | 'allergies', item: string) => {
    setFormData(prev => {
      const currentArray = prev[field];
      const newArray = currentArray.includes(item)
        ? currentArray.filter(i => i !== item)
        : [...currentArray, item];
      return { ...prev, [field]: newArray };
    });
  };

  const progress = (step / totalSteps) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5 p-4 flex items-center justify-center">
      <Card className="w-full max-w-2xl p-8 animate-fade-in">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-muted-foreground">
              Step {step} of {totalSteps}
            </span>
            <span className="text-sm font-medium text-primary">
              {Math.round(progress)}% Complete
            </span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Step 1: Personal Information */}
        {step === 1 && (
          <div className="space-y-6 animate-fade-in">
            <div>
              <h2 className="text-2xl font-heading font-bold mb-2">
                Personal Information
              </h2>
              <p className="text-muted-foreground">
                Help us understand your physical profile for accurate analytics
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="age">Age *</Label>
                <Input
                  id="age"
                  type="number"
                  placeholder="25"
                  value={formData.age}
                  onChange={(e) => updateFormData('age', e.target.value)}
                />
              </div>

              <div>
                <Label htmlFor="gender">Gender *</Label>
                <Select
                  value={formData.gender}
                  onValueChange={(value) => updateFormData('gender', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="height">Height (cm) *</Label>
                <Input
                  id="height"
                  type="number"
                  placeholder="175"
                  value={formData.height}
                  onChange={(e) => updateFormData('height', e.target.value)}
                />
              </div>

              <div>
                <Label htmlFor="weight">Weight (kg) *</Label>
                <Input
                  id="weight"
                  type="number"
                  placeholder="70"
                  value={formData.weight}
                  onChange={(e) => updateFormData('weight', e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="sleepHours">Average Sleep (hours/night)</Label>
                <Input
                  id="sleepHours"
                  type="number"
                  step="0.5"
                  placeholder="7.5"
                  value={formData.sleepHours}
                  onChange={(e) => updateFormData('sleepHours', e.target.value)}
                />
              </div>

              <div>
                <Label htmlFor="restingHeartRate">Resting Heart Rate (bpm)</Label>
                <Input
                  id="restingHeartRate"
                  type="number"
                  placeholder="60"
                  value={formData.restingHeartRate}
                  onChange={(e) => updateFormData('restingHeartRate', e.target.value)}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Your resting heart rate (optional)
                </p>
              </div>
            </div>

            <div>
              <Label htmlFor="bodyTemperature">Normal Body Temperature (°C)</Label>
              <Input
                id="bodyTemperature"
                type="number"
                step="0.1"
                placeholder="36.5"
                value={formData.bodyTemperature}
                onChange={(e) => updateFormData('bodyTemperature', e.target.value)}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Your baseline body temperature (optional, helps with ML analysis)
              </p>
            </div>

            <div>
              <Label>Current Stress Level</Label>
              <RadioGroup
                value={formData.stressLevel}
                onValueChange={(value) => updateFormData('stressLevel', value)}
              >
                <div className="flex gap-4 mt-2">
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="low" id="stress-low" />
                    <Label htmlFor="stress-low">Low</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="moderate" id="stress-moderate" />
                    <Label htmlFor="stress-moderate">Moderate</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="high" id="stress-high" />
                    <Label htmlFor="stress-high">High</Label>
                  </div>
                </div>
              </RadioGroup>
            </div>
          </div>
        )}

        {/* Step 2: Fitness Level */}
        {step === 2 && (
          <div className="space-y-6 animate-fade-in">
            <div>
              <h2 className="text-2xl font-heading font-bold mb-2">
                Fitness Profile
              </h2>
              <p className="text-muted-foreground">
                Tell us about your current activity level and experience
              </p>
            </div>

            <div>
              <Label>Activity Level *</Label>
              <RadioGroup
                value={formData.activityLevel}
                onValueChange={(value) => updateFormData('activityLevel', value)}
              >
                <div className="space-y-3 mt-2">
                  <div className="flex items-start space-x-2 p-3 rounded-lg border hover:border-primary cursor-pointer">
                    <RadioGroupItem value="sedentary" id="sedentary" />
                    <div className="flex-1">
                      <Label htmlFor="sedentary" className="cursor-pointer">
                        <span className="font-semibold">Sedentary</span>
                        <p className="text-sm text-muted-foreground">Little to no exercise</p>
                      </Label>
                    </div>
                  </div>
                  <div className="flex items-start space-x-2 p-3 rounded-lg border hover:border-primary cursor-pointer">
                    <RadioGroupItem value="light" id="light" />
                    <div className="flex-1">
                      <Label htmlFor="light" className="cursor-pointer">
                        <span className="font-semibold">Light</span>
                        <p className="text-sm text-muted-foreground">Exercise 1-3 days/week</p>
                      </Label>
                    </div>
                  </div>
                  <div className="flex items-start space-x-2 p-3 rounded-lg border hover:border-primary cursor-pointer">
                    <RadioGroupItem value="moderate" id="moderate" />
                    <div className="flex-1">
                      <Label htmlFor="moderate" className="cursor-pointer">
                        <span className="font-semibold">Moderate</span>
                        <p className="text-sm text-muted-foreground">Exercise 3-5 days/week</p>
                      </Label>
                    </div>
                  </div>
                  <div className="flex items-start space-x-2 p-3 rounded-lg border hover:border-primary cursor-pointer">
                    <RadioGroupItem value="very_active" id="very_active" />
                    <div className="flex-1">
                      <Label htmlFor="very_active" className="cursor-pointer">
                        <span className="font-semibold">Very Active</span>
                        <p className="text-sm text-muted-foreground">Exercise 6-7 days/week</p>
                      </Label>
                    </div>
                  </div>
                  <div className="flex items-start space-x-2 p-3 rounded-lg border hover:border-primary cursor-pointer">
                    <RadioGroupItem value="athlete" id="athlete" />
                    <div className="flex-1">
                      <Label htmlFor="athlete" className="cursor-pointer">
                        <span className="font-semibold">Athlete</span>
                        <p className="text-sm text-muted-foreground">Professional/competitive training</p>
                      </Label>
                    </div>
                  </div>
                </div>
              </RadioGroup>
            </div>

            <div>
              <Label>Sports & Activities * (Select all that apply)</Label>
              <div className="grid grid-cols-2 gap-3 mt-2">
                {sportsOptions.map((sport) => (
                  <div key={sport} className="flex items-center space-x-2">
                    <Checkbox
                      id={sport}
                      checked={formData.sports.includes(sport)}
                      onCheckedChange={() => toggleArrayItem('sports', sport)}
                    />
                    <Label htmlFor={sport} className="cursor-pointer">
                      {sport}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label htmlFor="weeklyWorkouts">Weekly Workout Frequency *</Label>
              <Select
                value={formData.weeklyWorkouts}
                onValueChange={(value) => updateFormData('weeklyWorkouts', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select frequency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1-2">1-2 times per week</SelectItem>
                  <SelectItem value="3-4">3-4 times per week</SelectItem>
                  <SelectItem value="5-6">5-6 times per week</SelectItem>
                  <SelectItem value="7+">Daily (7+ times)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="experienceLevel">Experience Level</Label>
              <Select
                value={formData.experienceLevel}
                onValueChange={(value) => updateFormData('experienceLevel', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="beginner">Beginner (0-1 year)</SelectItem>
                  <SelectItem value="intermediate">Intermediate (1-3 years)</SelectItem>
                  <SelectItem value="advanced">Advanced (3-5 years)</SelectItem>
                  <SelectItem value="expert">Expert (5+ years)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        )}

        {/* Step 3: Goals */}
        {step === 3 && (
          <div className="space-y-6 animate-fade-in">
            <div>
              <h2 className="text-2xl font-heading font-bold mb-2">
                Your Fitness Goals
              </h2>
              <p className="text-muted-foreground">
                What would you like to achieve?
              </p>
            </div>

            <div>
              <Label>Primary Goal *</Label>
              <RadioGroup
                value={formData.primaryGoal}
                onValueChange={(value) => updateFormData('primaryGoal', value)}
              >
                <div className="space-y-3 mt-2">
                  <div className="flex items-start space-x-2 p-4 rounded-lg border hover:border-primary cursor-pointer">
                    <RadioGroupItem value="weight_loss" id="weight_loss" />
                    <div className="flex-1">
                      <Label htmlFor="weight_loss" className="cursor-pointer">
                        <span className="font-semibold">Weight Loss</span>
                        <p className="text-sm text-muted-foreground">Reduce body fat and improve composition</p>
                      </Label>
                    </div>
                  </div>
                  <div className="flex items-start space-x-2 p-4 rounded-lg border hover:border-primary cursor-pointer">
                    <RadioGroupItem value="muscle_gain" id="muscle_gain" />
                    <div className="flex-1">
                      <Label htmlFor="muscle_gain" className="cursor-pointer">
                        <span className="font-semibold">Muscle Gain</span>
                        <p className="text-sm text-muted-foreground">Build strength and muscle mass</p>
                      </Label>
                    </div>
                  </div>
                  <div className="flex items-start space-x-2 p-4 rounded-lg border hover:border-primary cursor-pointer">
                    <RadioGroupItem value="endurance" id="endurance" />
                    <div className="flex-1">
                      <Label htmlFor="endurance" className="cursor-pointer">
                        <span className="font-semibold">Endurance Training</span>
                        <p className="text-sm text-muted-foreground">Improve stamina and cardiovascular fitness</p>
                      </Label>
                    </div>
                  </div>
                  <div className="flex items-start space-x-2 p-4 rounded-lg border hover:border-primary cursor-pointer">
                    <RadioGroupItem value="performance" id="performance" />
                    <div className="flex-1">
                      <Label htmlFor="performance" className="cursor-pointer">
                        <span className="font-semibold">Athletic Performance</span>
                        <p className="text-sm text-muted-foreground">Compete better and reach peak performance</p>
                      </Label>
                    </div>
                  </div>
                  <div className="flex items-start space-x-2 p-4 rounded-lg border hover:border-primary cursor-pointer">
                    <RadioGroupItem value="wellness" id="wellness" />
                    <div className="flex-1">
                      <Label htmlFor="wellness" className="cursor-pointer">
                        <span className="font-semibold">General Wellness</span>
                        <p className="text-sm text-muted-foreground">Stay healthy and maintain fitness</p>
                      </Label>
                    </div>
                  </div>
                </div>
              </RadioGroup>
            </div>

            {formData.primaryGoal === 'weight_loss' && (
              <div>
                <Label htmlFor="targetWeight">Target Weight (kg)</Label>
                <Input
                  id="targetWeight"
                  type="number"
                  placeholder="65"
                  value={formData.targetWeight || ''}
                  onChange={(e) => updateFormData('targetWeight', e.target.value)}
                />
              </div>
            )}

            {formData.primaryGoal === 'endurance' && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="targetDistance">Target Distance (km)</Label>
                  <Input
                    id="targetDistance"
                    type="number"
                    placeholder="10"
                    value={formData.targetDistance || ''}
                    onChange={(e) => updateFormData('targetDistance', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="targetTime">Target Time (minutes)</Label>
                  <Input
                    id="targetTime"
                    type="number"
                    placeholder="45"
                    value={formData.targetTime || ''}
                    onChange={(e) => updateFormData('targetTime', e.target.value)}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Step 4: Dietary Preferences */}
        {step === 4 && (
          <div className="space-y-6 animate-fade-in">
            <div>
              <h2 className="text-2xl font-heading font-bold mb-2">
                Dietary Preferences
              </h2>
              <p className="text-muted-foreground">
                Help us create personalized nutrition recommendations
              </p>
            </div>

            <div>
              <Label>Diet Type</Label>
              <RadioGroup
                value={formData.dietType}
                onValueChange={(value) => updateFormData('dietType', value)}
              >
                <div className="grid grid-cols-2 gap-3 mt-2">
                  <div className="flex items-center space-x-2 p-3 rounded-lg border hover:border-primary cursor-pointer">
                    <RadioGroupItem value="omnivore" id="omnivore" />
                    <Label htmlFor="omnivore" className="cursor-pointer">Omnivore</Label>
                  </div>
                  <div className="flex items-center space-x-2 p-3 rounded-lg border hover:border-primary cursor-pointer">
                    <RadioGroupItem value="vegetarian" id="vegetarian" />
                    <Label htmlFor="vegetarian" className="cursor-pointer">Vegetarian</Label>
                  </div>
                  <div className="flex items-center space-x-2 p-3 rounded-lg border hover:border-primary cursor-pointer">
                    <RadioGroupItem value="vegan" id="vegan" />
                    <Label htmlFor="vegan" className="cursor-pointer">Vegan</Label>
                  </div>
                  <div className="flex items-center space-x-2 p-3 rounded-lg border hover:border-primary cursor-pointer">
                    <RadioGroupItem value="pescatarian" id="pescatarian" />
                    <Label htmlFor="pescatarian" className="cursor-pointer">Pescatarian</Label>
                  </div>
                </div>
              </RadioGroup>
            </div>

            <div>
              <Label>Allergies & Restrictions (Select all that apply)</Label>
              <div className="grid grid-cols-2 gap-3 mt-2">
                {allergyOptions.map((allergy) => (
                  <div key={allergy} className="flex items-center space-x-2">
                    <Checkbox
                      id={allergy}
                      checked={formData.allergies.includes(allergy)}
                      onCheckedChange={() => toggleArrayItem('allergies', allergy)}
                    />
                    <Label htmlFor={allergy} className="cursor-pointer">
                      {allergy}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label htmlFor="mealPreference">Meal Preference</Label>
              <Select
                value={formData.mealPreference}
                onValueChange={(value) => updateFormData('mealPreference', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select preference" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="3_meals">3 main meals</SelectItem>
                  <SelectItem value="5_meals">5-6 small meals</SelectItem>
                  <SelectItem value="intermittent">Intermittent fasting</SelectItem>
                  <SelectItem value="flexible">Flexible</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="hydrationGoal">Daily Hydration Goal (liters)</Label>
              <Input
                id="hydrationGoal"
                type="number"
                step="0.5"
                placeholder="2.5"
                value={formData.hydrationGoal}
                onChange={(e) => updateFormData('hydrationGoal', e.target.value)}
              />
            </div>
          </div>
        )}

        {/* Step 5: Health Information */}
        {step === 5 && (
          <div className="space-y-6 animate-fade-in">
            <div>
              <h2 className="text-2xl font-heading font-bold mb-2">
                Health Information
              </h2>
              <p className="text-muted-foreground">
                This helps us provide safer recommendations and injury prevention
              </p>
            </div>

            <div>
              <Label htmlFor="injuries">Current or Past Injuries</Label>
              <Input
                id="injuries"
                placeholder="e.g., knee pain, shoulder injury (optional)"
                value={formData.injuries}
                onChange={(e) => updateFormData('injuries', e.target.value)}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Leave blank if none
              </p>
            </div>

            <div>
              <Label htmlFor="medications">Current Medications or Supplements</Label>
              <Input
                id="medications"
                placeholder="e.g., vitamins, prescribed medications (optional)"
                value={formData.medications}
                onChange={(e) => updateFormData('medications', e.target.value)}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Leave blank if none
              </p>
            </div>

            <div className="bg-muted/50 p-4 rounded-lg border border-border">
              <h3 className="font-semibold mb-2 flex items-center gap-2">
                <Check className="h-5 w-5 text-success" />
                You're Almost Done!
              </h3>
              <p className="text-sm text-muted-foreground">
                By completing your profile, we'll generate:
              </p>
              <ul className="text-sm text-muted-foreground mt-2 space-y-1 ml-4">
                <li>• Personalized training plans</li>
                <li>• Custom nutrition recommendations</li>
                <li>• Performance analytics and insights</li>
                <li>• Sleep quality analysis</li>
                <li>• Injury risk predictions</li>
              </ul>
            </div>

            <div className="bg-accent/10 p-4 rounded-lg border border-accent/30">
              <p className="text-sm">
                <strong>Disclaimer:</strong> HealthTrack provides performance analytics 
                and wellness insights for informational purposes only. This is not medical 
                advice. Always consult healthcare professionals for medical conditions, 
                injuries, or before starting new exercise programs.
              </p>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex justify-between mt-8 pt-6 border-t">
          {step > 1 && (
            <Button
              variant="outline"
              onClick={handleBack}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Button>
          )}
          
          <div className={step === 1 ? "ml-auto" : ""}>
            {step < totalSteps ? (
              <Button
                onClick={handleNext}
                className="gradient-primary"
              >
                Continue
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                className="gradient-success"
              >
                Complete Setup
                <Check className="ml-2 h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
};

export default Onboarding;
