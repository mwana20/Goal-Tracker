import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Heart } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import CharacterHabitForm from "./CharacterHabitForm";
import CharacterHabitCard from "./CharacterHabitCard";

interface CharacterHabit {
  id: string;
  habit_name: string;
  goal: string | null;
}

interface CharacterTrackerProps {
  userId: string;
}

const CharacterTracker = ({ userId }: CharacterTrackerProps) => {
  const [habits, setHabits] = useState<CharacterHabit[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingHabit, setEditingHabit] = useState<CharacterHabit | null>(null);
  const { toast } = useToast();

  const fetchHabits = async () => {
    const { data, error } = await supabase
      .from("character_habits")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      toast({
        title: "Error",
        description: "Failed to fetch habits",
        variant: "destructive",
      });
    } else {
      setHabits(data || []);
    }
  };

  useEffect(() => {
    fetchHabits();
  }, [userId]);

  const handleEdit = (habit: CharacterHabit) => {
    setEditingHabit(habit);
    setShowForm(true);
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingHabit(null);
    fetchHabits();
  };

  return (
    <Card className="h-fit">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="h-5 w-5 text-accent" />
            <CardTitle>Character Habits</CardTitle>
          </div>
          <Button
            onClick={() => setShowForm(true)}
            size="sm"
            className="gap-1"
          >
            <Plus className="h-4 w-4" />
            Add Habit
          </Button>
        </div>
        <CardDescription>Build positive habits and track your growth</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {habits.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <p>No habits yet.</p>
            <p className="text-sm mt-1">Click "Add Habit" to start your journey!</p>
          </div>
        ) : (
          habits.map((habit) => (
            <CharacterHabitCard
              key={habit.id}
              habit={habit}
              onEdit={handleEdit}
              onDelete={fetchHabits}
            />
          ))
        )}
      </CardContent>

      {showForm && (
        <CharacterHabitForm
          userId={userId}
          habit={editingHabit}
          onClose={handleFormClose}
        />
      )}
    </Card>
  );
};

export default CharacterTracker;
