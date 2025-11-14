-- Create profiles table for user data
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

-- Create financial goals table
CREATE TABLE public.financial_goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  goal_name TEXT NOT NULL,
  target_amount DECIMAL(12, 2) NOT NULL,
  current_amount DECIMAL(12, 2) NOT NULL DEFAULT 0,
  deadline DATE,
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.financial_goals ENABLE ROW LEVEL SECURITY;

-- Financial goals policies
CREATE POLICY "Users can view own financial goals"
  ON public.financial_goals FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own financial goals"
  ON public.financial_goals FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own financial goals"
  ON public.financial_goals FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own financial goals"
  ON public.financial_goals FOR DELETE
  USING (auth.uid() = user_id);

-- Create character habits table
CREATE TABLE public.character_habits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  habit_name TEXT NOT NULL,
  goal TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.character_habits ENABLE ROW LEVEL SECURITY;

-- Character habits policies
CREATE POLICY "Users can view own character habits"
  ON public.character_habits FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own character habits"
  ON public.character_habits FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own character habits"
  ON public.character_habits FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own character habits"
  ON public.character_habits FOR DELETE
  USING (auth.uid() = user_id);

-- Create habit ratings table for daily tracking
CREATE TABLE public.habit_ratings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  habit_id UUID NOT NULL REFERENCES public.character_habits(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  reflection TEXT,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(habit_id, date)
);

-- Enable RLS
ALTER TABLE public.habit_ratings ENABLE ROW LEVEL SECURITY;

-- Habit ratings policies
CREATE POLICY "Users can view own habit ratings"
  ON public.habit_ratings FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.character_habits
      WHERE id = habit_ratings.habit_id AND user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create own habit ratings"
  ON public.habit_ratings FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.character_habits
      WHERE id = habit_ratings.habit_id AND user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update own habit ratings"
  ON public.habit_ratings FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.character_habits
      WHERE id = habit_ratings.habit_id AND user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete own habit ratings"
  ON public.habit_ratings FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.character_habits
      WHERE id = habit_ratings.habit_id AND user_id = auth.uid()
    )
  );

-- Create function to automatically create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, name, email)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'name', 'User'),
    new.email
  );
  RETURN new;
END;
$$;

-- Trigger to create profile on user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- Add triggers for updated_at
CREATE TRIGGER update_financial_goals_updated_at
  BEFORE UPDATE ON public.financial_goals
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_character_habits_updated_at
  BEFORE UPDATE ON public.character_habits
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();