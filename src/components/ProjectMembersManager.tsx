'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface User {
  id: string;
  name: string;
  email: string;
}

interface ProjectMember {
  id: string;
  user: User;
  addedAt: Date;
}

interface ProjectMembersManagerProps {
  projectId: string;
  members: ProjectMember[];
  availableUsers: User[];
  isAdmin: boolean;
}

export default function ProjectMembersManager({
  projectId,
  members,
  availableUsers,
  isAdmin,
}: ProjectMembersManagerProps) {
  const [loading, setLoading] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState('');
  const router = useRouter();

  const addMember = async () => {
    if (!selectedUserId || !isAdmin) return;

    setLoading(true);
    try {
      const response = await fetch('/api/projects/members', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          projectId,
          userId: selectedUserId,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to add member');
      }

      setSelectedUserId('');
      router.refresh();
    } catch (error) {
      console.error('Error adding member:', error);
      alert('Failed to add member. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const removeMember = async (userId: string) => {
    if (!isAdmin) return;

    setLoading(true);
    try {
      const response = await fetch('/api/projects/members', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          projectId,
          userId,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to remove member');
      }

      router.refresh();
    } catch (error) {
      console.error('Error removing member:', error);
      alert('Failed to remove member. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const currentMemberIds = members.map(m => m.user.id);
  const usersNotInProject = availableUsers.filter(user => !currentMemberIds.includes(user.id));

  return (
    <div className="space-y-6">
      {/* Current Members */}
      <div>
        <h4 className="text-lg font-semibold text-foreground mb-4">Project Members ({members.length})</h4>
        <div className="space-y-3">
          {members.map((member) => (
            <div
              key={member.id}
              className="flex items-center justify-between p-3 bg-white/30 dark:bg-dark-bg/30 rounded-xl"
            >
              <div>
                <p className="text-sm font-semibold text-foreground">{member.user.name}</p>
                <p className="text-xs text-foreground/60">{member.user.email}</p>
                <p className="text-xs text-foreground/50">
                  Added {new Date(member.addedAt).toLocaleDateString()}
                </p>
              </div>
              {isAdmin && (
                <button
                  onClick={() => removeMember(member.user.id)}
                  disabled={loading}
                  className="text-red-500 hover:text-red-700 disabled:opacity-50 p-2 rounded-lg hover:bg-red-50 transition-colors"
                  title="Remove member"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              )}
            </div>
          ))}
          {members.length === 0 && (
            <p className="text-foreground/50 text-center py-4">No members assigned to this project</p>
          )}
        </div>
      </div>

      {/* Add New Member */}
      {isAdmin && usersNotInProject.length > 0 && (
        <div>
          <h4 className="text-lg font-semibold text-foreground mb-4">Add New Member</h4>
          <div className="flex gap-3">
            <select
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
              disabled={loading}
              className="flex-1 border-2 border-foreground/20 focus:border-primary rounded-lg py-2 px-3 text-foreground bg-white/50 dark:bg-dark-bg/50"
            >
              <option value="">Select a user to add...</option>
              {usersNotInProject.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name} ({user.email})
                </option>
              ))}
            </select>
            <button
              onClick={addMember}
              disabled={!selectedUserId || loading}
              className="bg-primary hover:bg-primary/90 disabled:bg-foreground/20 disabled:text-foreground/50 text-white px-4 py-2 rounded-lg font-semibold transition-all hover:scale-105"
            >
              {loading ? 'Adding...' : 'Add Member'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}