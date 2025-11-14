import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, DollarSign } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import FinancialGoalForm from "./FinancialGoalForm";
import FinancialGoalCard from "./FinancialGoalCard";

interface FinancialGoal {
  id: string;
  goal_name: string;
  target_amount: number;
  current_amount: number;
  deadline: string | null;
  note: string | null;
}

interface FinancialTrackerProps {
  userId: string;
}

const FinancialTracker = ({ userId }: FinancialTrackerProps) => {
  const [goals, setGoals] = useState<FinancialGoal[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingGoal, setEditingGoal] = useState<FinancialGoal | null>(null);
  const { toast } = useToast();

  const fetchGoals = async () => {
    const { data, error } = await supabase
      .from("financial_goals")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      toast({
        title: "Error",
        description: "Failed to fetch financial goals",
        variant: "destructive",
      });
    } else {
      setGoals(data || []);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, [userId]);

  const handleEdit = (goal: FinancialGoal) => {
    setEditingGoal(goal);
    setShowForm(true);
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingGoal(null);
    fetchGoals();
  };

  return (
    <Card className="h-fit">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <DollarSign className="h-5 w-5 text-primary" />
            <CardTitle>Financial Goals</CardTitle>
          </div>
          <Button
            onClick={() => setShowForm(true)}
            size="sm"
            className="gap-1"
          >
            <Plus className="h-4 w-4" />
            Add Goal
          </Button>
        </div>
        <CardDescription>Track your savings and financial targets</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {goals.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <p>No financial goals yet.</p>
            <p className="text-sm mt-1">Click "Add Goal" to get started!</p>
          </div>
        ) : (
          goals.map((goal) => (
            <FinancialGoalCard
              key={goal.id}
              goal={goal}
              onEdit={handleEdit}
              onDelete={fetchGoals}
            />
          ))
        )}
      </CardContent>

      {showForm && (
        <FinancialGoalForm
          userId={userId}
          goal={editingGoal}
          onClose={handleFormClose}
        />
      )}
    </Card>
  );
};

export default FinancialTracker;
