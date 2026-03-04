-- Enable RLS on tables that were missing it.
-- No policies = no access for anon/authenticated roles.
-- The backend uses SUPABASE_SERVICE_ROLE_KEY which bypasses RLS.

ALTER TABLE knowledge_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge_chunks ENABLE ROW LEVEL SECURITY;
ALTER TABLE system_prompts ENABLE ROW LEVEL SECURITY;
ALTER TABLE coaches ENABLE ROW LEVEL SECURITY;
ALTER TABLE coach_assignments ENABLE ROW LEVEL SECURITY;
