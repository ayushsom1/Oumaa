-- Prevent duplicate rooms: one active room per type per user.
-- First, remove duplicate rooms keeping only the oldest one per (created_by, type).

-- Delete room_members for duplicate rooms (keeping the oldest)
DELETE FROM room_members
WHERE room_id IN (
  SELECT r.id FROM rooms r
  WHERE r.id NOT IN (
    SELECT DISTINCT ON (created_by, type) id
    FROM rooms
    WHERE status = 'active'
    ORDER BY created_by, type, created_at ASC
  )
  AND r.status = 'active'
);

-- Delete messages for duplicate rooms
DELETE FROM messages
WHERE room_id IN (
  SELECT r.id FROM rooms r
  WHERE r.id NOT IN (
    SELECT DISTINCT ON (created_by, type) id
    FROM rooms
    WHERE status = 'active'
    ORDER BY created_by, type, created_at ASC
  )
  AND r.status = 'active'
);

-- Delete the duplicate rooms themselves
DELETE FROM rooms
WHERE id NOT IN (
  SELECT DISTINCT ON (created_by, type) id
  FROM rooms
  WHERE status = 'active'
  ORDER BY created_by, type, created_at ASC
)
AND status = 'active';

-- Add unique constraint: one active room per type per user
CREATE UNIQUE INDEX idx_unique_room_per_user_type
  ON rooms (created_by, type)
  WHERE status = 'active';
