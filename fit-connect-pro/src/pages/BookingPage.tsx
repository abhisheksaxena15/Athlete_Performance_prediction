import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, CalendarIcon, Clock } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { trainers } from "@/data/trainers";
import { useBookings } from "@/hooks/useBookings";
import { cn } from "@/lib/utils";

const timeSlots = [
  "06:00", "06:30", "07:00", "07:30", "08:00", "08:30",
  "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
  "12:00", "12:30", "13:00", "13:30", "14:00", "14:30",
  "15:00", "15:30", "16:00", "16:30", "17:00", "17:30",
  "18:00", "18:30", "19:00", "19:30", "20:00", "20:30",
  "21:00",
];

const BookingPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { addBooking } = useBookings();
  const trainer = trainers.find((t) => t.id === id);

  const [form, setForm] = useState({ userName: "", userEmail: "", userPhone: "", fitnessGoal: "" });
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!trainer) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <p className="text-muted-foreground text-lg">Trainer not found.</p>
        <Button asChild className="mt-4"><Link to="/">Back to Trainers</Link></Button>
      </div>
    );
  }

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.userName.trim()) errs.userName = "Name is required";
    if (!form.userEmail.trim() || !/\S+@\S+\.\S+/.test(form.userEmail)) errs.userEmail = "Valid email is required";
    if (!form.userPhone.trim() || form.userPhone.trim().length < 7) errs.userPhone = "Valid phone is required";
    if (!form.fitnessGoal.trim()) errs.fitnessGoal = "Please describe your goal";
    if (!selectedDate) errs.date = "Please select a date";
    if (!selectedTime) errs.time = "Please select a time";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const dateStr = format(selectedDate!, "yyyy-MM-dd");

    try {
      // 🔥 CALL BACKEND API
      const response = await fetch("http://localhost:3001/api/book", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: form.userName,
          email: form.userEmail,
          phone: form.userPhone,
          goal: form.fitnessGoal,
          date: dateStr,
          time: selectedTime,
          trainerId: trainer.id,
        }),
      });

      const data = await response.json();

      // ✅ OPTIONAL: keep local booking (for UI)
      const booking = addBooking({
        trainerId: trainer.id,
        trainerName: trainer.name,
        trainerPhoto: trainer.photo,
        userName: form.userName.trim(),
        userEmail: form.userEmail.trim(),
        userPhone: form.userPhone.trim(),
        fitnessGoal: form.fitnessGoal.trim(),
        slotId: `custom-${dateStr}-${selectedTime}`,
        date: dateStr,
        time: selectedTime,
      });

      toast({
        title: "Booking confirmed!",
        description: `Meeting link sent to email`,
      });

      navigate(`/booking-confirmation/${booking.id}`);

    } catch (error) {
      console.error(error);
      toast({
        title: "Error",
        description: "Booking failed",
      });
    }
  };;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <Button variant="ghost" asChild className="mb-6">
          <Link to={`/trainer/${trainer.id}`}><ArrowLeft size={16} className="mr-2" />Back to Profile</Link>
        </Button>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          {/* Trainer Summary */}
          <div className="flex items-center gap-4 bg-card border border-border rounded-lg p-4 mb-8">
            <img src={trainer.photo} alt={trainer.name} width={80} height={80} className="w-20 h-20 rounded-lg object-cover object-top" />
            <div>
              <h2 className="font-display text-xl font-bold text-card-foreground">{trainer.name}</h2>
              <p className="text-sm text-muted-foreground">{trainer.expertise.join(" · ")}</p>
              <p className="text-sm text-muted-foreground">⭐ {trainer.rating} ({trainer.reviewsCount} reviews)</p>
            </div>
          </div>

          <h1 className="font-display text-3xl font-bold text-foreground mb-6">Book a Session</h1>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="userName">Full Name</Label>
                <Input id="userName" value={form.userName} onChange={(e) => setForm({ ...form, userName: e.target.value })} placeholder="John Doe" className="bg-card" />
                {errors.userName && <p className="text-sm text-destructive">{errors.userName}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="userEmail">Email</Label>
                <Input id="userEmail" type="email" value={form.userEmail} onChange={(e) => setForm({ ...form, userEmail: e.target.value })} placeholder="john@example.com" className="bg-card" />
                {errors.userEmail && <p className="text-sm text-destructive">{errors.userEmail}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="userPhone">Phone Number</Label>
              <Input id="userPhone" value={form.userPhone} onChange={(e) => setForm({ ...form, userPhone: e.target.value })} placeholder="+1 234 567 8900" className="bg-card" />
              {errors.userPhone && <p className="text-sm text-destructive">{errors.userPhone}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="fitnessGoal">Fitness Goal / Problem Description</Label>
              <Textarea id="fitnessGoal" value={form.fitnessGoal} onChange={(e) => setForm({ ...form, fitnessGoal: e.target.value })} placeholder="Describe what you'd like to achieve..." rows={4} className="bg-card" />
              {errors.fitnessGoal && <p className="text-sm text-destructive">{errors.fitnessGoal}</p>}
            </div>

            {/* Customer picks their own date & time */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Preferred Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className={cn("w-full justify-start text-left font-normal bg-card", !selectedDate && "text-muted-foreground")}>
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {selectedDate ? format(selectedDate, "PPP") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={setSelectedDate}
                      disabled={(date) => date < today}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                {errors.date && <p className="text-sm text-destructive">{errors.date}</p>}
              </div>

              <div className="space-y-2">
                <Label>Preferred Time</Label>
                <Select value={selectedTime} onValueChange={setSelectedTime}>
                  <SelectTrigger className="bg-card">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <SelectValue placeholder="Pick a time" />
                    </div>
                  </SelectTrigger>
                  <SelectContent>
                    {timeSlots.map((time) => (
                      <SelectItem key={time} value={time}>{time}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.time && <p className="text-sm text-destructive">{errors.time}</p>}
              </div>
            </div>

            <Button type="submit" size="lg" className="w-full">
              Confirm Booking
            </Button>
          </form>
        </motion.div>
      </div>
    </div>
  );
};

export default BookingPage;
