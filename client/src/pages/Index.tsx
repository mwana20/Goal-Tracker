import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Truck, DollarSign, Heart, TrendingUp, ArrowRight } from "lucide-react";
import type { Session } from "@supabase/supabase-js";

const Index = () => {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }: { data: { session: Session | null } }) => {
      if (session) {
        setIsAuthenticated(true);
      }
    });
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 via-background to-accent/10">
      <header className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Truck className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Truck & Track
            </h1>
          </div>
          <Button
            onClick={() => navigate(isAuthenticated ? "/dashboard" : "/auth")}
          >
            {isAuthenticated ? "Go to Dashboard" : "Get Started"}
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-16">
        <section className="text-center mb-20">
          <h2 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
            Track Your Financial & Personal Growth
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
            Take control of your life with Truck & Track. Monitor your savings goals and build
            positive habits all in one beautiful, easy-to-use platform.
          </p>
          <Button
            size="lg"
            onClick={() => navigate(isAuthenticated ? "/dashboard" : "/auth")}
            className="text-lg px-8 py-6"
          >
            {isAuthenticated ? "Open Dashboard" : "Start Tracking Now"}
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </section>

        <section className="grid md:grid-cols-3 gap-8 mb-20">
          <div className="bg-card p-8 rounded-xl shadow-lg border border-primary/20 hover:shadow-xl transition-shadow">
            <div className="bg-primary/10 w-14 h-14 rounded-lg flex items-center justify-center mb-4">
              <DollarSign className="h-7 w-7 text-primary" />
            </div>
            <h3 className="text-2xl font-bold mb-3">Financial Goals</h3>
            <p className="text-muted-foreground">
              Set and track your savings targets. Watch your progress grow with visual indicators
              and stay motivated to reach your financial dreams.
            </p>
          </div>

          <div className="bg-card p-8 rounded-xl shadow-lg border border-accent/20 hover:shadow-xl transition-shadow">
            <div className="bg-accent/10 w-14 h-14 rounded-lg flex items-center justify-center mb-4">
              <Heart className="h-7 w-7 text-accent" />
            </div>
            <h3 className="text-2xl font-bold mb-3">Character Habits</h3>
            <p className="text-muted-foreground">
              Build positive habits and track your daily progress. Rate yourself and add
              reflections to foster personal growth and self-awareness.
            </p>
          </div>

          <div className="bg-card p-8 rounded-xl shadow-lg border border-secondary/20 hover:shadow-xl transition-shadow">
            <div className="bg-secondary/10 w-14 h-14 rounded-lg flex items-center justify-center mb-4">
              <TrendingUp className="h-7 w-7 text-secondary" />
            </div>
            <h3 className="text-2xl font-bold mb-3">Track Progress</h3>
            <p className="text-muted-foreground">
              Visualize your journey with intuitive charts and progress bars. See how far you've
              come and stay inspired for the road ahead.
            </p>
          </div>
        </section>

        <section className="text-center bg-gradient-to-r from-primary/10 to-secondary/10 rounded-2xl p-12">
          <h2 className="text-4xl font-bold mb-4">Ready to Transform Your Life?</h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join Truck & Track today and start your journey towards financial freedom and personal
            excellence.
          </p>
          <Button
            size="lg"
            onClick={() => navigate("/auth")}
            className="text-lg px-8 py-6"
          >
            Create Your Free Account
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </section>
      </main>

      <footer className="container mx-auto px-4 py-8 mt-20 border-t">
        <div className="flex items-center justify-center gap-2 text-muted-foreground">
          <Truck className="h-5 w-5" />
          <p>© 2025 Truck & Track. Empowering your growth journey.</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;