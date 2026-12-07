CREATE TABLE IF NOT EXISTS public.task_audit (
  task_id integer PRIMARY KEY REFERENCES public.tasks(id) ON DELETE CASCADE,
  source text NOT NULL CONSTRAINT task_audit_source_check CHECK (source IN ('api', 'demo')),
  created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP
);
