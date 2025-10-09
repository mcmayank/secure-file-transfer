-- Migrate existing projects to use the new project_members system
-- This adds the current client of each project as a member

INSERT INTO project_members (project_id, user_id, added_by)
SELECT 
    p.id as project_id,
    p.client_id as user_id, 
    p.created_by as added_by
FROM projects p
ON CONFLICT (project_id, user_id) DO NOTHING;

-- Add a unique constraint to prevent duplicate memberships (if not already exists)
CREATE UNIQUE INDEX IF NOT EXISTS project_members_project_user_unique 
ON project_members (project_id, user_id);