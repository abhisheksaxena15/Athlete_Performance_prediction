import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

export const Header = () => {
  const navigate = useNavigate();

  return (
    <header className="md:hidden sticky top-0 bg-card border-b border-border z-40 px-4 py-3">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-heading font-bold gradient-primary bg-clip-text text-transparent">
            Health-Track
          </h1>
        </div>
        <Button 
          variant="ghost" 
          size="icon"
          onClick={() => navigate('/notifications')}
          className="relative"
        >
          <Bell className="h-5 w-5" />
          <span className="absolute top-1 right-1 h-2 w-2 bg-accent rounded-full"></span>
        </Button>
      </div>
    </header>
  );
};
