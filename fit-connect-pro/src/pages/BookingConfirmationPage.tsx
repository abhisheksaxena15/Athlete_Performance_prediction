import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { CheckCircle2, Video, Calendar, Clock, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useBookings } from "@/hooks/useBookings";
import { useToast } from "@/hooks/use-toast";

const BookingConfirmationPage = () => {
  const { bookingId } = useParams();
  const { bookings } = useBookings();
  const { toast } = useToast();
  const booking = bookings.find((b) => b.id === bookingId);

  if (!booking) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <p className="text-muted-foreground text-lg">Booking not found.</p>
        <Button asChild className="mt-4"><Link to="/">Back to Trainers</Link></Button>
      </div>
    );
  }

  const copyLink = () => {
    navigator.clipboard.writeText(booking.meetingLink);
    toast({ title: "Link copied!", description: "Meeting link copied to clipboard" });
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-card border border-border rounded-lg shadow-elevated p-8 max-w-lg w-full text-center space-y-6"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", delay: 0.2 }}
        >
          <CheckCircle2 className="mx-auto text-primary" size={64} />
        </motion.div>

        <div>
          <h1 className="font-display text-3xl font-bold text-card-foreground">Booking Confirmed!</h1>
          <p className="text-muted-foreground mt-2">Your session has been booked successfully</p>
        </div>

        <div className="bg-muted rounded-lg p-5 space-y-3 text-left">
          <div className="flex items-center gap-3">
            <img src={booking.trainerPhoto} alt={booking.trainerName} width={48} height={48} className="w-12 h-12 rounded-lg object-cover object-top" />
            <div>
              <p className="font-display font-semibold text-card-foreground">{booking.trainerName}</p>
              <p className="text-sm text-muted-foreground">Trainer</p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-card-foreground">
            <Calendar size={16} className="text-primary" />
            {new Date(booking.date + "T00:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
          </div>

          <div className="flex items-center gap-2 text-card-foreground">
            <Clock size={16} className="text-primary" />
            {booking.time}
          </div>

          <div className="flex items-center gap-2">
            <Video size={16} className="text-primary shrink-0" />
            <span className="text-sm text-primary break-all">{booking.meetingLink}</span>
            <button onClick={copyLink} className="text-muted-foreground hover:text-foreground transition-colors shrink-0">
              <Copy size={14} />
            </button>
          </div>
        </div>

        <p className="text-sm text-muted-foreground">
          A confirmation email has been sent to <strong>{booking.userEmail}</strong> with session details and meeting instructions.
        </p>

        <div className="flex gap-3">
          <Button variant="outline" className="flex-1" asChild>
            <Link to="/my-bookings">My Bookings</Link>
          </Button>
          <Button className="flex-1" asChild>
            <Link to="/">Browse Trainers</Link>
          </Button>
        </div>
      </motion.div>
    </div>
  );
};

export default BookingConfirmationPage;
