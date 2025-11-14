import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { DollarSign, Target, TrendingUp } from "lucide-react";

interface DashboardStatsProps {
  userId: string;
}

const DashboardStats = ({ userId }: DashboardStatsProps) => {
  const [totalSaved, setTotalSaved] = useState(0);
  const [totalGoals, setTotalGoals] = useState(0);
  const [activeHabits, setActiveHabits] = useState(0);

  useEffect(() => {
    const fetchStats = async () => {
      const { data: financialGoals } = await supabase
        .from("financial_goals")
        .select("current_amount")
        .eq("user_id", userId);

      const { data: habits } = await supabase
        .from("character_habits")
        .select("id")
        .eq("user_id", userId);

      if (financialGoals) {
        const total = financialGoals.reduce((sum, goal) => sum + Number(goal.current_amount), 0);
        setTotalSaved(total);
        setTotalGoals(financialGoals.length);
      }

      if (habits) {
        setActiveHabits(habits.length);
      }
    };

    fetchStats();
  }, [userId]);

  const stats = [
    {
      title: "Total Saved",
      value: `$${totalSaved.toLocaleString()}`,
      icon: DollarSign,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      title: "Financial Goals",
      value: totalGoals,
      icon: Target,
      color: "text-secondary",
      bgColor: "bg-secondary/10",
    },
    {
      title: "Active Habits",
      value: activeHabits,
      icon: TrendingUp,
      color: "text-accent",
      bgColor: "bg-accent/10",
    },
  ];

  return (
    <div className="grid md:grid-cols-3 gap-6">
      {stats.map((stat) => (
        <Card key={stat.title} className="hover:shadow-lg transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                <h3 className="text-3xl font-bold mt-2">{stat.value}</h3>
              </div>
              <div className={`${stat.bgColor} p-3 rounded-lg`}>
                <stat.icon className={`h-6 w-6 ${stat.color}`} />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default DashboardStats;
