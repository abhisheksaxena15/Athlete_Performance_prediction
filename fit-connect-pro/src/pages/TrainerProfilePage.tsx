import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Clock, Award, MapPin, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import StarRating from "@/components/StarRating";
import { trainers } from "@/data/trainers";

const TrainerProfilePage = () => {
  const { id } = useParams();
  const trainer = trainers.find((t) => t.id === id);

  if (!trainer) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <p className="text-muted-foreground text-lg">Trainer not found.</p>
        <Button asChild className="mt-4"><Link to="/">Back to Trainers</Link></Button>
      </div>
    );
  }

  const slotsByDate = trainer.availableSlots.reduce<Record<string, typeof trainer.availableSlots>>((acc, slot) => {
    if (!acc[slot.date]) acc[slot.date] = [];
    acc[slot.date].push(slot);
    return acc;
  }, {});

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <Button variant="ghost" asChild className="mb-6">
          <Link to="/"><ArrowLeft size={16} className="mr-2" />Back to Trainers</Link>
        </Button>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
          {/* Header */}
          <div className="flex flex-col md:flex-row gap-8 items-start">
            <img src={trainer.photo} alt={trainer.name} width={512} height={512} className="w-full md:w-72 h-72 object-cover object-top rounded-lg shadow-elevated" />
            <div className="flex-1 space-y-4">
              <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground">{trainer.name}</h1>
              <StarRating rating={trainer.rating} reviewsCount={trainer.reviewsCount} />
              <div className="flex flex-wrap gap-2">
                {trainer.expertise.map((e) => (
                  <Badge key={e} variant="secondary">{e}</Badge>
                ))}
              </div>
              <div className="flex items-center gap-6 text-muted-foreground">
                <span className="flex items-center gap-1.5"><Clock size={16} />{trainer.yearsExperience} years experience</span>
                <span className="flex items-center gap-1.5"><Award size={16} />{trainer.certifications.length} certifications</span>
              </div>
              <p className="text-muted-foreground leading-relaxed">{trainer.bio}</p>
              <Button size="lg" asChild>
                <Link to={`/book/${trainer.id}`}>Book a Session</Link>
              </Button>
            </div>
          </div>

          {/* Certifications */}
          <section>
            <h2 className="font-display text-2xl font-bold text-foreground mb-4">Certifications</h2>
            <div className="flex flex-wrap gap-2">
              {trainer.certifications.map((c) => (
                <Badge key={c} variant="outline" className="py-1.5 px-3">{c}</Badge>
              ))}
            </div>
          </section>

          {/* Timeline */}
          <section>
            <h2 className="font-display text-2xl font-bold text-foreground mb-4">Experience Timeline</h2>
            <div className="space-y-4">
              {trainer.experienceTimeline.map((item, i) => (
                <div key={i} className="flex gap-4 items-start">
                  <div className="w-16 shrink-0 font-display font-bold text-primary">{item.year}</div>
                  <div className="flex-1 pb-4 border-b border-border last:border-0">
                    <p className="text-card-foreground">{item.event}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Available Slots */}
          <section>
            <h2 className="font-display text-2xl font-bold text-foreground mb-4 flex items-center gap-2">
              <Calendar size={22} /> Available Time Slots
            </h2>
            <div className="grid gap-4">
              {Object.entries(slotsByDate).slice(0, 5).map(([date, slots]) => (
                <div key={date} className="bg-card rounded-lg border border-border p-4">
                  <p className="font-display font-semibold text-card-foreground mb-3">
                    {new Date(date + "T00:00").toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {slots.map((slot) => (
                      <Badge
                        key={slot.id}
                        variant={slot.available ? "default" : "secondary"}
                        className={!slot.available ? "opacity-40 line-through" : "cursor-pointer"}
                      >
                        {slot.time}
                      </Badge>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Reviews */}
          <section>
            <h2 className="font-display text-2xl font-bold text-foreground mb-4">Reviews</h2>
            <div className="space-y-4">
              {trainer.reviews.map((review) => (
                <div key={review.id} className="bg-card rounded-lg border border-border p-5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-display font-semibold text-card-foreground">{review.userName}</span>
                    <span className="text-sm text-muted-foreground">{new Date(review.date).toLocaleDateString()}</span>
                  </div>
                  <StarRating rating={review.rating} size="sm" />
                  <p className="text-muted-foreground mt-2">{review.comment}</p>
                </div>
              ))}
            </div>
          </section>
        </motion.div>
      </div>
    </div>
  );
};

export default TrainerProfilePage;
