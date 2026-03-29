import { Star } from "lucide-react";

interface StarRatingProps {
  rating: number;
  reviewsCount?: number;
  size?: "sm" | "md";
}

const StarRating = ({ rating, reviewsCount, size = "md" }: StarRatingProps) => {
  const starSize = size === "sm" ? 14 : 18;

  return (
    <div className="flex items-center gap-1.5">
      <div className="flex">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={starSize}
            className={
              star <= Math.floor(rating)
                ? "fill-primary text-primary"
                : star <= rating
                ? "fill-primary/50 text-primary"
                : "text-muted-foreground/30"
            }
          />
        ))}
      </div>
      <span className="font-display font-semibold text-foreground">{rating}</span>
      {reviewsCount !== undefined && (
        <span className="text-muted-foreground text-sm">({reviewsCount} reviews)</span>
      )}
    </div>
  );
};

export default StarRating;
