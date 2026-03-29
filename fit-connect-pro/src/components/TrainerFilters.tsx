import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { sportTypes, experienceLevels, ratingOptions } from "@/data/trainers";

interface TrainerFiltersProps {
  sportFilter: string;
  expFilter: string;
  ratingFilter: string;
  onSportChange: (v: string) => void;
  onExpChange: (v: string) => void;
  onRatingChange: (v: string) => void;
}

const TrainerFilters = ({
  sportFilter, expFilter, ratingFilter,
  onSportChange, onExpChange, onRatingChange,
}: TrainerFiltersProps) => {
  return (
    <div className="flex flex-wrap gap-3">
      <Select value={sportFilter} onValueChange={onSportChange}>
        <SelectTrigger className="w-[180px] bg-card">
          <SelectValue placeholder="Sport Type" />
        </SelectTrigger>
        <SelectContent>
          {sportTypes.map((s) => (
            <SelectItem key={s} value={s}>{s}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={expFilter} onValueChange={onExpChange}>
        <SelectTrigger className="w-[180px] bg-card">
          <SelectValue placeholder="Experience" />
        </SelectTrigger>
        <SelectContent>
          {experienceLevels.map((e) => (
            <SelectItem key={e} value={e}>{e}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={ratingFilter} onValueChange={onRatingChange}>
        <SelectTrigger className="w-[180px] bg-card">
          <SelectValue placeholder="Rating" />
        </SelectTrigger>
        <SelectContent>
          {ratingOptions.map((r) => (
            <SelectItem key={r} value={r}>{r}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export default TrainerFilters;
