import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { CalendarCheck, Video, X, Clock, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useBookings } from "@/hooks/useBookings";
import { useToast } from "@/hooks/use-toast";

const MyBookingsPage = () => {
  const { bookings, cancelBooking } = useBookings();
  const { toast } = useToast();

  const upcoming = bookings.filter((b) => b.status === "upcoming");
  const past = bookings.filter((b) => b.status !== "upcoming");

  const handleCancel = (id: string) => {
    cancelBooking(id);
    toast({ title: "Session cancelled", description: "Your booking has been cancelled." });
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display text-3xl font-bold text-foreground mb-2 flex items-center gap-3">
            <CalendarCheck className="text-primary" />
            My Bookings
          </h1>
          <p className="text-muted-foreground mb-8">Manage your upcoming and past training sessions</p>

          {bookings.length === 0 ? (
            <div className="text-center py-20">
              <CalendarCheck size={48} className="mx-auto text-muted-foreground/30 mb-4" />
              <p className="text-muted-foreground text-lg mb-4">No bookings yet</p>
              <Button asChild><Link to="/">Find a Trainer</Link></Button>
            </div>
          ) : (
            <div className="space-y-8">
              {upcoming.length > 0 && (
                <section>
                  <h2 className="font-display text-xl font-bold text-foreground mb-4">Upcoming Sessions</h2>
                  <div className="space-y-4">
                    {upcoming.map((booking, i) => (
                      <motion.div
                        key={booking.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="bg-card border border-border rounded-lg p-5 flex flex-col md:flex-row md:items-center gap-4"
                      >
                        <img src={booking.trainerPhoto} alt={booking.trainerName} width={64} height={64} className="w-16 h-16 rounded-lg object-cover object-top" />
                        <div className="flex-1 space-y-1">
                          <p className="font-display font-bold text-card-foreground">{booking.trainerName}</p>
                          <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1"><Calendar size={14} />{new Date(booking.date + "T00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>
                            <span className="flex items-center gap-1"><Clock size={14} />{booking.time}</span>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" asChild>
                            <a href={booking.meetingLink} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5">
                              <Video size={14} /> Join
                            </a>
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => handleCancel(booking.id)} className="flex items-center gap-1.5 text-destructive hover:text-destructive">
                            <X size={14} /> Cancel
                          </Button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </section>
              )}

              {past.length > 0 && (
                <section>
                  <h2 className="font-display text-xl font-bold text-foreground mb-4">Past Sessions</h2>
                  <div className="space-y-3">
                    {past.map((booking) => (
                      <div key={booking.id} className="bg-card border border-border rounded-lg p-4 flex items-center gap-4 opacity-60">
                        <img src={booking.trainerPhoto} alt={booking.trainerName} width={48} height={48} className="w-12 h-12 rounded-lg object-cover object-top" />
                        <div className="flex-1">
                          <p className="font-display font-semibold text-card-foreground">{booking.trainerName}</p>
                          <p className="text-sm text-muted-foreground">{booking.date} at {booking.time}</p>
                        </div>
                        <Badge variant="secondary">{booking.status}</Badge>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default MyBookingsPage;
