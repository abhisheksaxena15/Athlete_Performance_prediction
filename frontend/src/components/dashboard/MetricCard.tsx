import { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface MetricCardProps {
  title: string;
  value: string | number;
  unit?: string;
  icon: LucideIcon;
  trend?: {
    value: number;
    label: string;
  };
  variant?: 'primary' | 'accent' | 'success' | 'default';
}

export const MetricCard = ({ 
  title, 
  value, 
  unit, 
  icon: Icon, 
  trend,
  variant = 'default'
}: MetricCardProps) => {
  const variantStyles = {
    primary: 'gradient-primary text-primary-foreground',
    accent: 'gradient-accent text-accent-foreground',
    success: 'gradient-success text-success-foreground',
    default: 'bg-card'
  };

  return (
    <Card className={cn(
      "p-4 transition-all hover:shadow-md",
      variantStyles[variant]
    )}>
      <div className="flex items-start justify-between mb-3">
        <p className={cn(
          "text-sm font-medium",
          variant === 'default' ? 'text-muted-foreground' : 'opacity-90'
        )}>
          {title}
        </p>
        <Icon className={cn(
          "h-5 w-5",
          variant === 'default' ? 'text-primary' : 'opacity-90'
        )} />
      </div>
      
      <div className="space-y-1">
        <div className="flex items-baseline gap-1">
          <p className="text-3xl font-heading font-bold">{value}</p>
          {unit && <span className="text-sm opacity-75">{unit}</span>}
        </div>
        
        {trend && (
          <p className={cn(
            "text-xs font-medium",
            variant === 'default' ? 'text-muted-foreground' : 'opacity-75'
          )}>
            <span className={trend.value >= 0 ? 'text-success' : 'text-destructive'}>
              {trend.value >= 0 ? '+' : ''}{trend.value}%
            </span>
            {' '}{trend.label}
          </p>
        )}
      </div>
    </Card>
  );
};
