import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Edit2, Trash2, Star } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import HabitRatingDialog from "./HabitRatingDialog";

interface CharacterHabit {
  id: string;
  habit_name: string;
  goal: string | null;
}

interface CharacterHabitCardProps {
  habit: CharacterHabit;
  onEdit: (habit: CharacterHabit) => void;
  onDelete: () => void;
}

const CharacterHabitCard = ({ habit, onEdit, onDelete }: CharacterHabitCardProps) => {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showRatingDialog, setShowRatingDialog] = useState(false);
  const [todayRating, setTodayRating] = useState<number | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchTodayRating();
  }, [habit.id]);

  const fetchTodayRating = async () => {
    const today = new Date().toISOString().split('T')[0];
    const { data } = await supabase
      .from("habit_ratings")
      .select("rating")
      .eq("habit_id", habit.id)
      .eq("date", today)
      .maybeSingle();

    setTodayRating(data?.rating || null);
  };

  const handleDelete = async () => {
    const { error } = await supabase
      .from("character_habits")
      .delete()
      .eq("id", habit.id);

    if (error) {
      toast({
        title: "Error",
        description: "Failed to delete habit",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Habit deleted",
        description: "Your habit has been removed.",
      });
      onDelete();
    }
    setShowDeleteDialog(false);
  };

  return (
    <>
      <Card className="border-l-4 border-l-accent hover:shadow-md transition-shadow">
        <CardContent className="p-4">
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1">
              <h4 className="font-semibold text-lg">{habit.habit_name}</h4>
              {habit.goal && (
                <p className="text-sm text-muted-foreground mt-1">{habit.goal}</p>
              )}
            </div>
            <div className="flex gap-1 ml-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onEdit(habit)}
              >
                <Edit2 className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowDeleteDialog(true)}
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              <Star className="h-4 w-4 text-accent fill-accent" />
              <span className="text-sm font-medium">
                {todayRating ? `Today: ${todayRating}/5` : "Not rated today"}
              </span>
            </div>
            <Button
              size="sm"
              variant={todayRating ? "outline" : "default"}
              onClick={() => setShowRatingDialog(true)}
            >
              {todayRating ? "Update Rating" : "Rate Today"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Habit?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{habit.habit_name}"? This will also delete all ratings for this habit. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {showRatingDialog && (
        <HabitRatingDialog
          habitId={habit.id}
          habitName={habit.habit_name}
          onClose={() => {
            setShowRatingDialog(false);
            fetchTodayRating();
          }}
        />
      )}
    </>
  );
};

export default CharacterHabitCard;
