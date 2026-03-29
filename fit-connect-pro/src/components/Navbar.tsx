import { Link, useLocation } from "react-router-dom";
import { Dumbbell, CalendarCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

const Navbar = () => {
  const { pathname } = useLocation();

  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-card/80 backdrop-blur-lg">
      <div className="container mx-auto flex items-center justify-between h-16 px-4">
        <Link to="/" className="flex items-center gap-2 font-display text-xl font-bold text-foreground">
          <Dumbbell className="text-primary" size={24} />
          FitConnect
        </Link>
        <div className="flex items-center gap-2">
          <Button
            variant={pathname === "/" ? "default" : "ghost"}
            size="sm"
            asChild
          >
            <Link to="/">Trainers</Link>
          </Button>
          <Button
            variant={pathname === "/my-bookings" ? "default" : "ghost"}
            size="sm"
            asChild
          >
            <Link to="/my-bookings" className="flex items-center gap-1.5">
              <CalendarCheck size={16} />
              My Bookings
            </Link>
          </Button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
