import { Button } from "@/components/ui/button";
import { Activity, TrendingUp, Moon, Heart, Target, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Index = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: TrendingUp,
      title: "Performance Analytics",
      description: "Track your workouts across multiple sports with detailed metrics"
    },
    {
      icon: Moon,
      title: "Sleep Quality",
      description: "Analyze your sleep patterns and get personalized recommendations"
    },
    {
      icon: Heart,
      title: "Injury Prevention",
      description: "AI-powered risk prediction to keep you training safely"
    },
    {
      icon: Target,
      title: "Custom Plans",
      description: "Personalized training and nutrition plans tailored to your goals"
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-background to-accent/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32">
          <div className="text-center animate-fade-in">
            <div className="inline-flex items-center gap-2 mb-6 px-4 py-2 bg-primary/10 rounded-full">
              <Activity className="h-5 w-5 text-primary" />
              <span className="text-sm font-medium text-primary">Advanced Health Analytics</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-heading font-bold mb-6 bg-gradient-to-r from-primary via-primary to-accent bg-clip-text text-transparent">
              Train Smarter,
              <br />
              Perform Better
            </h1>
            
            <p className="text-xl md:text-2xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              AI-powered analytics for athletes. Track performance, optimize recovery, 
              and reach your peak potential.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg"
                className="gradient-primary text-lg"
                onClick={() => navigate("/auth/register")}
              >
                Get Started Free
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              
              <Button 
                size="lg"
                variant="outline"
                className="text-lg"
                onClick={() => navigate("/auth/login")}
              >
                Sign In
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-heading font-bold mb-4">
            Everything You Need to Excel
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Comprehensive tools to monitor, analyze, and optimize every aspect of your training
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => (
            <div 
              key={index}
              className="text-center p-6 rounded-2xl bg-card hover:shadow-lg transition-all animate-slide-up"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="inline-flex h-14 w-14 items-center justify-center rounded-full gradient-primary mb-4">
                <feature.icon className="h-7 w-7 text-primary-foreground" />
              </div>
              <h3 className="text-xl font-heading font-semibold mb-2">
                {feature.title}
              </h3>
              <p className="text-muted-foreground">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center gradient-primary rounded-3xl p-12">
          <h2 className="text-3xl md:text-4xl font-heading font-bold text-primary-foreground mb-4">
            Ready to Transform Your Training?
          </h2>
          <p className="text-lg text-primary-foreground/90 mb-8">
            Join thousands of athletes optimizing their performance with HealthTrack
          </p>
          <Button 
            size="lg"
            variant="secondary"
            className="text-lg"
            onClick={() => navigate("/auth/register")}
          >
            Start Your Free Trial
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8 px-4">
        <div className="max-w-7xl mx-auto text-center text-sm text-muted-foreground">
          <p className="mb-2">
            <strong className="text-foreground">Disclaimer:</strong> HealthTrack provides performance 
            analytics and insights for informational purposes only. Always consult healthcare 
            professionals for medical advice.
          </p>
          <p>© 2024 HealthTrack. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
