-- =============================================
-- Per Room-Type System Prompts & Knowledge Base
-- =============================================

-- 1. Add room_type column to system_prompts
ALTER TABLE system_prompts ADD COLUMN room_type room_type;

-- Create a unique partial index: only one active prompt per room_type
CREATE UNIQUE INDEX idx_system_prompts_active_per_type
  ON system_prompts (room_type)
  WHERE is_active = true AND room_type IS NOT NULL;

-- Also enforce only one active global prompt (room_type IS NULL)
CREATE UNIQUE INDEX idx_system_prompts_active_global
  ON system_prompts ((true))
  WHERE is_active = true AND room_type IS NULL;

-- Seed per-type prompts from the existing global default
INSERT INTO system_prompts (name, prompt_text, is_active, room_type)
SELECT 'Me Room Default', prompt_text, true, 'me'
FROM system_prompts WHERE is_active = true AND room_type IS NULL
LIMIT 1;

INSERT INTO system_prompts (name, prompt_text, is_active, room_type)
SELECT 'Us Room Default', prompt_text, true, 'us'
FROM system_prompts WHERE is_active = true AND room_type IS NULL
LIMIT 1;

-- 2. Add room_type column to knowledge_documents
ALTER TABLE knowledge_documents ADD COLUMN room_type room_type;

-- 3. Drop old function signature and replace with room_type-aware version
DROP FUNCTION IF EXISTS search_knowledge(vector(1536), int, float);

CREATE OR REPLACE FUNCTION search_knowledge(
  query_embedding vector(1536),
  match_count int DEFAULT 5,
  match_threshold float DEFAULT 0.7,
  target_room_type room_type DEFAULT NULL
)
RETURNS TABLE (
  id uuid,
  content text,
  document_id uuid,
  similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    kc.id,
    kc.content,
    kc.document_id,
    1 - (kc.embedding <=> query_embedding) AS similarity
  FROM knowledge_chunks kc
  JOIN knowledge_documents kd ON kd.id = kc.document_id
  WHERE 1 - (kc.embedding <=> query_embedding) > match_threshold
    AND (target_room_type IS NULL OR kd.room_type = target_room_type OR kd.room_type IS NULL)
  ORDER BY kc.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;
