-- Migration: Add project_members table for many-to-many relationships
CREATE TABLE IF NOT EXISTS "project_members" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"added_by" uuid NOT NULL,
	"added_at" timestamp DEFAULT now() NOT NULL
);

-- Add foreign key constraints
DO $$ BEGIN
 ALTER TABLE "project_members" ADD CONSTRAINT "project_members_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE cascade;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
 ALTER TABLE "project_members" ADD CONSTRAINT "project_members_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE cascade;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
 ALTER TABLE "project_members" ADD CONSTRAINT "project_members_added_by_users_id_fk" FOREIGN KEY ("added_by") REFERENCES "users"("id");
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;

-- Create unique constraint to prevent duplicate memberships
CREATE UNIQUE INDEX IF NOT EXISTS "project_members_project_user_unique" ON "project_members" ("project_id", "user_id");

-- Migrate existing projects to use the new system
-- For each existing project, add the current client as a member
INSERT INTO "project_members" ("project_id", "user_id", "added_by")
SELECT 
    p."id" as "project_id",
    p."client_id" as "user_id", 
    p."created_by" as "added_by"
FROM "projects" p
ON CONFLICT ("project_id", "user_id") DO NOTHING;