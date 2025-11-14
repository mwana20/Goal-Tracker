import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Star } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface HabitRatingDialogProps {
  habitId: string;
  habitName: string;
  onClose: () => void;
}

const HabitRatingDialog = ({ habitId, habitName, onClose }: HabitRatingDialogProps) => {
  const [rating, setRating] = useState(0);
  const [reflection, setReflection] = useState("");
  const [loading, setLoading] = useState(false);
  const [hoveredRating, setHoveredRating] = useState(0);
  const { toast } = useToast();

  useEffect(() => {
    fetchTodayRating();
  }, [habitId]);

  const fetchTodayRating = async () => {
    const today = new Date().toISOString().split('T')[0];
    const { data } = await supabase
      .from("habit_ratings")
      .select("*")
      .eq("habit_id", habitId)
      .eq("date", today)
      .maybeSingle();

    if (data) {
      setRating(data.rating);
      setReflection(data.reflection || "");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      toast({
        title: "Please select a rating",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      const today = new Date().toISOString().split('T')[0];
      const data = {
        habit_id: habitId,
        rating,
        reflection: reflection || null,
        date: today,
      };

      const { error } = await supabase
        .from("habit_ratings")
        .upsert(data, { onConflict: 'habit_id,date' });

      if (error) throw error;

      toast({
        title: "Rating saved!",
        description: "Your habit has been rated for today.",
      });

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
          <DialogTitle>Rate: {habitName}</DialogTitle>
          <DialogDescription>
            How did you do with this habit today? (1 = Poor, 5 = Excellent)
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Rating</Label>
            <div className="flex gap-2 justify-center py-4">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRating(value)}
                  onMouseEnter={() => setHoveredRating(value)}
                  onMouseLeave={() => setHoveredRating(0)}
                  className="transition-transform hover:scale-110"
                >
                  <Star
                    className={`h-10 w-10 ${
                      value <= (hoveredRating || rating)
                        ? "fill-accent text-accent"
                        : "text-muted-foreground"
                    }`}
                  />
                </button>
              ))}
            </div>
            {rating > 0 && (
              <p className="text-center text-sm text-muted-foreground">
                Selected: {rating} / 5
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="reflection">Reflection (Optional)</Label>
            <Textarea
              id="reflection"
              placeholder="Add notes about your progress today..."
              value={reflection}
              onChange={(e) => setReflection(e.target.value)}
              rows={3}
            />
          </div>
          <div className="flex gap-2 justify-end">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : "Save Rating"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default HabitRatingDialog;
