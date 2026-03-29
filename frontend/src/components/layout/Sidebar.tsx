import { Home, Activity, BarChart3, Calendar, User, Settings, Bell, Upload, TrendingUp, Moon, Heart } from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { cn } from "@/lib/utils";

const mainNavItems = [
  { icon: Home, label: "Dashboard", path: "/dashboard" },
  { icon: Activity, label: "Data Entry", path: "/data/manual" },
  { icon: Upload, label: "Upload Data", path: "/data/upload" },
];

const analyticsItems = [
  { icon: TrendingUp, label: "Performance", path: "/analytics/performance" },
  { icon: Moon, label: "Sleep Analysis", path: "/analytics/sleep" },
  { icon: Heart, label: "Injury Risk", path: "/analytics/injury-risk" },
];

const planItems = [
  { icon: Calendar, label: "Training Plans", path: "/plans/training" },
  { icon: Activity, label: "Diet Plans", path: "/plans/diet" },
];

const bottomNavItems = [
  { icon: Bell, label: "Notifications", path: "/notifications" },
  { icon: User, label: "Profile", path: "/profile" },
  { icon: Settings, label: "Settings", path: "/settings" },
];

export const Sidebar = () => {
  return (
    <aside className="hidden md:flex md:flex-col md:w-64 bg-card border-r border-border h-screen sticky top-0">
      <div className="p-6 border-transparent border-border bg-slate-50">
        <h1 className="text-2xl font-heading font-bold gradient-primary bg-clip-text text-slate-800">
          Health-Track
        </h1>
        <p className="text-xs text-muted-foreground mt-1">Performance Analytics</p>
      </div>

      <nav className="flex-1 overflow-y-auto p-4 space-y-6">
        <div>
          <p className="text-xs font-semibold text-muted-foreground mb-2 px-3">MAIN</p>
          <div className="space-y-1">
            {mainNavItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className="flex items-center gap-3 px-3 py-2 rounded-lg text-foreground hover:bg-secondary transition-colors"
                activeClassName="bg-primary text-primary-foreground hover:bg-primary"
              >
                <item.icon className="h-5 w-5" />
                <span className="text-sm font-medium">{item.label}</span>
              </NavLink>
            ))}
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold text-muted-foreground mb-2 px-3">ANALYTICS</p>
          <div className="space-y-1">
            {analyticsItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className="flex items-center gap-3 px-3 py-2 rounded-lg text-foreground hover:bg-secondary transition-colors"
                activeClassName="bg-primary text-primary-foreground hover:bg-primary"
              >
                <item.icon className="h-5 w-5" />
                <span className="text-sm font-medium">{item.label}</span>
              </NavLink>
            ))}
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold text-muted-foreground mb-2 px-3">PLANS</p>
          <div className="space-y-1">
            {planItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className="flex items-center gap-3 px-3 py-2 rounded-lg text-foreground hover:bg-secondary transition-colors"
                activeClassName="bg-primary text-primary-foreground hover:bg-primary"
              >
                <item.icon className="h-5 w-5" />
                <span className="text-sm font-medium">{item.label}</span>
              </NavLink>
            ))}
          </div>
        </div>
      </nav>

      <div className="p-4 border-t border-border space-y-1">
        {bottomNavItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-foreground hover:bg-secondary transition-colors"
            activeClassName="bg-primary text-primary-foreground hover:bg-primary"
          >
            <item.icon className="h-5 w-5" />
            <span className="text-sm font-medium">{item.label}</span>
          </NavLink>
        ))}
      </div>
    </aside>
  );
};
