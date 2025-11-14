import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

interface CharacterHabit {
  id: string;
  habit_name: string;
  goal: string | null;
}

interface CharacterHabitFormProps {
  userId: string;
  habit: CharacterHabit | null;
  onClose: () => void;
}

const CharacterHabitForm = ({ userId, habit, onClose }: CharacterHabitFormProps) => {
  const [habitName, setHabitName] = useState(habit?.habit_name || "");
  const [goal, setGoal] = useState(habit?.goal || "");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = {
        user_id: userId,
        habit_name: habitName,
        goal: goal || null,
      };

      if (habit) {
        const { error } = await supabase
          .from("character_habits")
          .update(data)
          .eq("id", habit.id);

        if (error) throw error;

        toast({
          title: "Habit updated!",
          description: "Your habit has been updated.",
        });
      } else {
        const { error } = await supabase
          .from("character_habits")
          .insert([data]);

        if (error) throw error;

        toast({
          title: "Habit created!",
          description: "Your new habit has been added.",
        });
      }

      onClose();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{habit ? "Edit Habit" : "Add Character Habit"}</DialogTitle>
          <DialogDescription>
            {habit ? "Update your habit details" : "Create a new habit to track your growth"}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="habitName">Habit Name</Label>
            <Input
              id="habitName"
              placeholder="e.g., Daily Meditation"
              value={habitName}
              onChange={(e) => setHabitName(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="goal">Goal (Optional)</Label>
            <Textarea
              id="goal"
              placeholder="Describe your goal for this habit..."
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              rows={3}
            />
          </div>
          <div className="flex gap-2 justify-end">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : habit ? "Update Habit" : "Create Habit"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CharacterHabitForm;
