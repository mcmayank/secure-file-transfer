import { db } from '../src/lib/db';
import { projects, projectMembers } from '../src/lib/db/schema';

async function migrateProjectMembers() {
  console.log('Starting migration of existing projects to project members...');
  
  try {
    // Get all existing projects
    const existingProjects = await db.select().from(projects);
    
    console.log(`Found ${existingProjects.length} existing projects to migrate`);
    
    // For each project, add the client as a member
    for (const project of existingProjects) {
      try {
        await db.insert(projectMembers).values({
          projectId: project.id,
          userId: project.clientId,
          addedBy: project.createdBy,
        }).onConflictDoNothing();
        
        console.log(`✓ Migrated project: ${project.name}`);
      } catch (error) {
        console.error(`✗ Failed to migrate project ${project.name}:`, error);
      }
    }
    
    console.log('Migration completed successfully!');
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  migrateProjectMembers().then(() => process.exit(0));
}

export { migrateProjectMembers };