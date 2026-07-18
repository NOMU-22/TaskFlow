/*
# Task Management App — Initial Schema

Multi-user task management with per-user isolation via Row Level Security.
Tables: profiles, tasks, subtasks, task_notes, task_activity.
RLS enabled on every table; owner-scoped via auth.uid().
*/

CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text DEFAULT '',
  avatar_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_login_at timestamptz
);
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_profile" ON profiles;
CREATE POLICY "select_own_profile" ON profiles FOR SELECT
  TO authenticated USING (auth.uid() = id);
DROP POLICY IF EXISTS "insert_own_profile" ON profiles;
CREATE POLICY "insert_own_profile" ON profiles FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = id);
DROP POLICY IF EXISTS "update_own_profile" ON profiles;
CREATE POLICY "update_own_profile" ON profiles FOR UPDATE
  TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

CREATE TABLE IF NOT EXISTS tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  due_date timestamptz,
  priority text NOT NULL DEFAULT 'medium' CHECK (priority IN ('low','medium','high','critical')),
  category text NOT NULL DEFAULT 'personal',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','in_progress','completed','archived')),
  tags text[] NOT NULL DEFAULT '{}',
  color text,
  attachment_url text,
  is_recurring boolean NOT NULL DEFAULT false,
  recurrence text CHECK (recurrence IS NULL OR recurrence IN ('daily','weekly','monthly','yearly')),
  sort_order integer NOT NULL DEFAULT 0,
  completed_at timestamptz,
  archived_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_tasks" ON tasks;
CREATE POLICY "select_own_tasks" ON tasks FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_tasks" ON tasks;
CREATE POLICY "insert_own_tasks" ON tasks FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "update_own_tasks" ON tasks;
CREATE POLICY "update_own_tasks" ON tasks FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "delete_own_tasks" ON tasks;
CREATE POLICY "delete_own_tasks" ON tasks FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON tasks(user_id);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_due_date ON tasks(due_date);
CREATE INDEX IF NOT EXISTS idx_tasks_priority ON tasks(priority);
CREATE INDEX IF NOT EXISTS idx_tasks_created_at ON tasks(created_at DESC);

CREATE OR REPLACE FUNCTION trg_set_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
DROP TRIGGER IF EXISTS tasks_set_updated_at ON tasks;
CREATE TRIGGER tasks_set_updated_at
  BEFORE UPDATE ON tasks
  FOR EACH ROW EXECUTE FUNCTION trg_set_updated_at();

CREATE TABLE IF NOT EXISTS subtasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id uuid NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  title text NOT NULL,
  is_completed boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE subtasks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_subtasks" ON subtasks;
CREATE POLICY "select_own_subtasks" ON subtasks FOR SELECT
  TO authenticated USING (EXISTS (SELECT 1 FROM tasks t WHERE t.id = subtasks.task_id AND t.user_id = auth.uid()));
DROP POLICY IF EXISTS "insert_own_subtasks" ON subtasks;
CREATE POLICY "insert_own_subtasks" ON subtasks FOR INSERT
  TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM tasks t WHERE t.id = subtasks.task_id AND t.user_id = auth.uid()));
DROP POLICY IF EXISTS "update_own_subtasks" ON subtasks;
CREATE POLICY "update_own_subtasks" ON subtasks FOR UPDATE
  TO authenticated USING (EXISTS (SELECT 1 FROM tasks t WHERE t.id = subtasks.task_id AND t.user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM tasks t WHERE t.id = subtasks.task_id AND t.user_id = auth.uid()));
DROP POLICY IF EXISTS "delete_own_subtasks" ON subtasks;
CREATE POLICY "delete_own_subtasks" ON subtasks FOR DELETE
  TO authenticated USING (EXISTS (SELECT 1 FROM tasks t WHERE t.id = subtasks.task_id AND t.user_id = auth.uid()));
CREATE INDEX IF NOT EXISTS idx_subtasks_task_id ON subtasks(task_id);

CREATE TABLE IF NOT EXISTS task_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id uuid NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  content text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE task_notes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_task_notes" ON task_notes;
CREATE POLICY "select_own_task_notes" ON task_notes FOR SELECT
  TO authenticated USING (EXISTS (SELECT 1 FROM tasks t WHERE t.id = task_notes.task_id AND t.user_id = auth.uid()));
DROP POLICY IF EXISTS "insert_own_task_notes" ON task_notes;
CREATE POLICY "insert_own_task_notes" ON task_notes FOR INSERT
  TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM tasks t WHERE t.id = task_notes.task_id AND t.user_id = auth.uid()));
DROP POLICY IF EXISTS "update_own_task_notes" ON task_notes;
CREATE POLICY "update_own_task_notes" ON task_notes FOR UPDATE
  TO authenticated USING (EXISTS (SELECT 1 FROM tasks t WHERE t.id = task_notes.task_id AND t.user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM tasks t WHERE t.id = task_notes.task_id AND t.user_id = auth.uid()));
DROP POLICY IF EXISTS "delete_own_task_notes" ON task_notes;
CREATE POLICY "delete_own_task_notes" ON task_notes FOR DELETE
  TO authenticated USING (EXISTS (SELECT 1 FROM tasks t WHERE t.id = task_notes.task_id AND t.user_id = auth.uid()));
CREATE INDEX IF NOT EXISTS idx_task_notes_task_id ON task_notes(task_id);

CREATE TABLE IF NOT EXISTS task_activity (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id uuid NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  action text NOT NULL,
  detail text,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE task_activity ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_task_activity" ON task_activity;
CREATE POLICY "select_own_task_activity" ON task_activity FOR SELECT
  TO authenticated USING (EXISTS (SELECT 1 FROM tasks t WHERE t.id = task_activity.task_id AND t.user_id = auth.uid()));
DROP POLICY IF EXISTS "insert_own_task_activity" ON task_activity;
CREATE POLICY "insert_own_task_activity" ON task_activity FOR INSERT
  TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM tasks t WHERE t.id = task_activity.task_id AND t.user_id = auth.uid()));
CREATE INDEX IF NOT EXISTS idx_task_activity_task_id ON task_activity(task_id);
CREATE INDEX IF NOT EXISTS idx_task_activity_created_at ON task_activity(created_at DESC);

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO profiles (id, full_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', ''))
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();