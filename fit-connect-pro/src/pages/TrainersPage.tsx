import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import TrainerCard from "@/components/TrainerCard";
import TrainerFilters from "@/components/TrainerFilters";
import { trainers } from "@/data/trainers";
import heroBanner from "@/assets/hero-banner.jpg";

const TrainersPage = () => {
  const [search, setSearch] = useState("");
  const [sportFilter, setSportFilter] = useState("All");
  const [expFilter, setExpFilter] = useState("All");
  const [ratingFilter, setRatingFilter] = useState("All");

  const filtered = useMemo(() => {
    return trainers.filter((t) => {
      if (search && !t.name.toLowerCase().includes(search.toLowerCase()) && !t.expertise.some((e) => e.toLowerCase().includes(search.toLowerCase()))) return false;
      if (sportFilter !== "All" && !t.expertise.some((e) => e.toLowerCase().includes(sportFilter.toLowerCase()))) return false;
      if (expFilter === "1-3 years" && t.yearsExperience > 3) return false;
      if (expFilter === "4-7 years" && (t.yearsExperience < 4 || t.yearsExperience > 7)) return false;
      if (expFilter === "8+ years" && t.yearsExperience < 8) return false;
      if (ratingFilter === "4.5+" && t.rating < 4.5) return false;
      if (ratingFilter === "4.7+" && t.rating < 4.7) return false;
      if (ratingFilter === "4.9+" && t.rating < 4.9) return false;
      return true;
    });
  }, [search, sportFilter, expFilter, ratingFilter]);

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <div className="relative h-72 md:h-80 overflow-hidden">
        <img src={heroBanner} alt="Fitness training" className="w-full h-full object-cover" width={1920} height={600} />
        <div className="absolute inset-0 bg-foreground/60" />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-display text-4xl md:text-5xl font-bold text-card mb-3"
          >
            Find Your Perfect <span className="text-gradient">Trainer</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-card/80 text-lg max-w-xl"
          >
            Book live consultations with certified fitness professionals
          </motion.p>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between mb-8">
          <div className="relative w-full md:w-80">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search trainers or expertise..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 bg-card"
            />
          </div>
          <TrainerFilters
            sportFilter={sportFilter}
            expFilter={expFilter}
            ratingFilter={ratingFilter}
            onSportChange={setSportFilter}
            onExpChange={setExpFilter}
            onRatingChange={setRatingFilter}
          />
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            <p className="text-lg">No trainers found matching your criteria.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((trainer, i) => (
              <TrainerCard key={trainer.id} trainer={trainer} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TrainersPage;
