import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Clock, Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import StarRating from "@/components/StarRating";
import type { Trainer } from "@/data/trainers";

interface TrainerCardProps {
  trainer: Trainer;
  index: number;
}

const TrainerCard = ({ trainer, index }: TrainerCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      className="group bg-card rounded-lg border border-border shadow-card hover:shadow-card-hover transition-all duration-300 overflow-hidden"
    >
      <div className="relative overflow-hidden">
        <img
          src={trainer.photo}
          alt={trainer.name}
          loading="lazy"
          width={512}
          height={512}
          className="w-full h-64 object-cover object-top group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 right-3 flex gap-1.5">
          {trainer.expertise.slice(0, 2).map((e) => (
            <Badge key={e} className="bg-primary text-primary-foreground text-xs font-medium">
              {e}
            </Badge>
          ))}
        </div>
      </div>

      <div className="p-5 space-y-3">
        <h3 className="font-display text-xl font-bold text-card-foreground">{trainer.name}</h3>

        <StarRating rating={trainer.rating} reviewsCount={trainer.reviewsCount} size="sm" />

        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock size={14} />
            {trainer.yearsExperience} yrs exp
          </span>
          <span className="flex items-center gap-1">
            <Award size={14} />
            {trainer.certifications.length} certs
          </span>
        </div>

        <p className="text-sm text-muted-foreground line-clamp-2">{trainer.shortDescription}</p>

        <div className="flex gap-2 pt-2">
          <Button variant="outline" className="flex-1" asChild>
            <Link to={`/trainer/${trainer.id}`}>View Profile</Link>
          </Button>
          <Button className="flex-1" asChild>
            <Link to={`/book/${trainer.id}`}>Book Session</Link>
          </Button>
        </div>
      </div>
    </motion.div>
  );
};

export default TrainerCard;
