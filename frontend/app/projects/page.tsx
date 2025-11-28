"use client";

import React, { useState, useEffect } from 'react';
import { ProtectedRoute } from '@/components/protected-route';
import { DashboardLayout } from '@/components/dashboard-layout';
import { useAuth } from '@/lib/auth-context';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  projectsStorage,
  assignmentsStorage,
  usersStorage,
  workHoursStorage,
  paymentsStorage,
} from '@/lib/storage';
import { Project, CreateProjectForm, User, PaymentRecord } from '@/lib/types';
import {
  generateId,
  formatDate,
  calculateProjectCompletion,
  calculateTotalHoursForProject,
  calculateAmountDue,
  calculateBudgetVariance,
  getProjectStatusColor,
  exportToCSV,
} from '@/lib/helpers';
import { toast } from 'sonner';
import {
  FolderKanban,
  Plus,
  Edit,
  Trash2,
  Download,
  Users as UsersIcon,
  DollarSign,
  Clock,
} from 'lucide-react';

export default function ProjectsPage() {
  return (
    <ProtectedRoute>
      <DashboardLayout>
        <ProjectsContent />
      </DashboardLayout>
    </ProtectedRoute>
  );
}

function ProjectsContent() {
  const { user, isManager } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  useEffect(() => {
    loadProjects();
  }, [user]);

  const loadProjects = () => {
    if (!user) return;

    const allProjects = projectsStorage.getAll();
    const allAssignments = assignmentsStorage.getAll();
    const allUsers = usersStorage.getAll();
    const allWorkHours = workHoursStorage.getAll();

    // Enrich projects with assignments and calculations
    const enrichedProjects = allProjects.map((project) => {
      const assignments = allAssignments.filter((a) => a.project_id === project.project_id);
      const engineerIds = assignments.map((a) => a.engineer_id);
      const engineers = engineerIds
        .map((id) => allUsers.find((u) => u.user_id === id))
        .filter((u): u is User => u !== undefined);

      const totalHours = calculateTotalHoursForProject(project.project_id, allWorkHours);
      const completion = calculateProjectCompletion(project.expected_hours, totalHours);

      return {
        ...project,
        assigned_engineers: engineerIds,
        assigned_engineer_names: engineers.map((e) => e.name),
        total_hours_logged: totalHours,
        completion_percentage: completion,
      };
    });

    // Filter based on role
    let filteredProjects = enrichedProjects;
    if (!isManager) {
      const myAssignments = allAssignments.filter((a) => a.engineer_id === user.user_id);
      const myProjectIds = myAssignments.map((a) => a.project_id);
      filteredProjects = enrichedProjects.filter((p) => myProjectIds.includes(p.project_id));
    }

    // Filter out archived unless manager
    if (!isManager) {
      filteredProjects = filteredProjects.filter((p) => p.status !== 'archived');
    }

    setProjects(filteredProjects);
  };

  const handleCreateProject = () => {
    setEditingProject(null);
    setShowCreateDialog(true);
  };

  const handleEditProject = (project: Project) => {
    setEditingProject(project);
    setShowCreateDialog(true);
  };

  const handleDeleteProject = (project: Project) => {
    if (!confirm('Are you sure you want to delete this project?')) return;

    const workHours = workHoursStorage.getAll();
    const hasHours = workHours.some((h) => h.project_id === project.project_id);

    if (hasHours) {
      // Archive instead of delete
      projectsStorage.update(project.project_id, { status: 'archived' });
      toast.success('Project archived (has logged hours)');
    } else {
      // Delete project and assignments
      projectsStorage.delete(project.project_id);
      const assignments = assignmentsStorage.getByProject(project.project_id);
      assignments.forEach((a) => assignmentsStorage.delete(a.assignment_id));
      toast.success('Project deleted');
    }

    loadProjects();
  };

  const handleExport = () => {
    const exportData = projects.map((p) => ({
      Name: p.name,
      Client: p.client_name,
      Status: p.status,
      'Expected Hours': p.expected_hours,
      'Hours Logged': p.total_hours_logged || 0,
      'Completion %': p.completion_percentage,
      Budget: p.budget,
      'Hourly Rate': p.hourly_rate,
    }));

    exportToCSV(exportData, 'projects');
    toast.success('Projects exported');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {isManager ? 'All Projects' : 'My Projects'}
          </h1>
          <p className="text-gray-600 mt-1">Manage project assignments and track progress</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExport}>
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          {isManager && (
            <Button onClick={handleCreateProject}>
              <Plus className="w-4 h-4 mr-2" />
              Create Project
            </Button>
          )}
        </div>
      </div>

      {/* Projects Grid */}
      {projects.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <ProjectCard
              key={project.project_id}
              project={project}
              onEdit={isManager ? () => handleEditProject(project) : undefined}
              onDelete={isManager ? () => handleDeleteProject(project) : undefined}
            />
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <FolderKanban className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600">No projects found</p>
            {isManager && (
              <Button onClick={handleCreateProject} className="mt-4">
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Project
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Create/Edit Dialog */}
      <ProjectFormDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
        project={editingProject}
        onSuccess={() => {
          loadProjects();
          setShowCreateDialog(false);
        }}
      />
    </div>
  );
}

function ProjectCard({
  project,
  onEdit,
  onDelete,
}: {
  project: Project;
  onEdit?: () => void;
  onDelete?: () => void;
}) {
  const workHours = workHoursStorage.getAll();
  const totalHours = project.total_hours_logged || 0;
  const completion = project.completion_percentage || 0;

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg">{project.name}</CardTitle>
            <p className="text-sm text-gray-600 mt-1">{project.client_name}</p>
          </div>
          <Badge className={getProjectStatusColor(project.status)}>{project.status}</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <p className="text-sm text-gray-700 line-clamp-2">{project.description}</p>

          {/* Progress */}
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-gray-600">Progress</span>
              <span className="font-medium">{completion}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-purple-600 to-pink-600 h-2 rounded-full transition-all"
                style={{ width: `${Math.min(completion, 100)}%` }}
              />
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-gray-400" />
              <span className="text-gray-600">
                {totalHours}/{project.expected_hours}h
              </span>
            </div>
            <div className="flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-gray-400" />
              <span className="text-gray-600">${project.budget}</span>
            </div>
          </div>

          {/* Engineers */}
          {project.assigned_engineer_names && project.assigned_engineer_names.length > 0 && (
            <div className="flex items-center gap-2">
              <UsersIcon className="w-4 h-4 text-gray-400" />
              <div className="flex flex-wrap gap-1">
                {project.assigned_engineer_names.slice(0, 2).map((name, i) => (
                  <Badge key={i} variant="secondary" className="text-xs">
                    {name}
                  </Badge>
                ))}
                {project.assigned_engineer_names.length > 2 && (
                  <Badge variant="secondary" className="text-xs">
                    +{project.assigned_engineer_names.length - 2}
                  </Badge>
                )}
              </div>
            </div>
          )}

          {/* Actions */}
          {(onEdit || onDelete) && (
            <div className="flex gap-2 pt-2 border-t">
              {onEdit && (
                <Button variant="outline" size="sm" onClick={onEdit} className="flex-1">
                  <Edit className="w-4 h-4 mr-2" />
                  Edit
                </Button>
              )}
              {onDelete && (
                <Button variant="outline" size="sm" onClick={onDelete}>
                  <Trash2 className="w-4 h-4 text-red-600" />
                </Button>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function ProjectFormDialog({
  open,
  onOpenChange,
  project,
  onSuccess,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project: Project | null;
  onSuccess: () => void;
}) {
  const { user } = useAuth();
  const [formData, setFormData] = useState<CreateProjectForm>({
    name: '',
    client_name: '',
    description: '',
    expected_hours: 0,
    budget: 0,
    hourly_rate: 0,
    assigned_engineers: [],
  });
  const [engineers, setEngineers] = useState<User[]>([]);

  useEffect(() => {
    // Load engineers
    const allUsers = usersStorage.getAll();
    const engineerUsers = allUsers.filter((u) => u.role === 'engineer' && u.status === 'active');
    setEngineers(engineerUsers);

    // Load project data if editing
    if (project) {
      setFormData({
        name: project.name,
        client_name: project.client_name,
        description: project.description,
        expected_hours: project.expected_hours,
        budget: project.budget,
        hourly_rate: project.hourly_rate,
        assigned_engineers: project.assigned_engineers || [],
      });
    } else {
      setFormData({
        name: '',
        client_name: '',
        description: '',
        expected_hours: 0,
        budget: 0,
        hourly_rate: 0,
        assigned_engineers: [],
      });
    }
  }, [project, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) return;

    if (formData.assigned_engineers.length === 0) {
      toast.error('Please assign at least one engineer');
      return;
    }

    if (project) {
      // Update existing project
      projectsStorage.update(project.project_id, {
        name: formData.name,
        client_name: formData.client_name,
        description: formData.description,
        expected_hours: formData.expected_hours,
        budget: formData.budget,
        hourly_rate: formData.hourly_rate,
      });

      // Update assignments
      const currentAssignments = assignmentsStorage.getByProject(project.project_id);
      const currentEngineerIds = currentAssignments.map((a) => a.engineer_id);

      // Remove engineers not in new list
      currentEngineerIds.forEach((id) => {
        if (!formData.assigned_engineers.includes(id)) {
          const assignment = currentAssignments.find((a) => a.engineer_id === id);
          if (assignment) {
            assignmentsStorage.delete(assignment.assignment_id);
          }
        }
      });

      // Add new engineers
      formData.assigned_engineers.forEach((id) => {
        if (!currentEngineerIds.includes(id)) {
          assignmentsStorage.add({
            assignment_id: generateId('asn'),
            project_id: project.project_id,
            engineer_id: id,
            assigned_date: new Date().toISOString(),
            assigned_by: user.user_id,
          });
        }
      });

      // Update payment record
      const payment = paymentsStorage.getByProject(project.project_id);
      if (payment) {
        // Payments are immutable, so we can't update them
        // In a real system, we might create a new payment record or handle this differently
      }

      toast.success('Project updated');
    } else {
      // Create new project
      const newProject: Project = {
        project_id: generateId('prj'),
        name: formData.name,
        client_name: formData.client_name,
        description: formData.description,
        expected_hours: formData.expected_hours,
        budget: formData.budget,
        hourly_rate: formData.hourly_rate,
        status: 'active',
        created_by: user.user_id,
        created_date: new Date().toISOString(),
        last_modified_date: new Date().toISOString(),
        completion_percentage: 0,
      };

      projectsStorage.add(newProject);

      // Create assignments
      formData.assigned_engineers.forEach((engineerId) => {
        assignmentsStorage.add({
          assignment_id: generateId('asn'),
          project_id: newProject.project_id,
          engineer_id: engineerId,
          assigned_date: new Date().toISOString(),
          assigned_by: user.user_id,
        });
      });

      // Create payment record
      const paymentRecord: PaymentRecord = {
        payment_id: generateId('pay'),
        project_id: newProject.project_id,
        budget_amount: formData.budget,
        hourly_rate: formData.hourly_rate,
        total_hours_logged: 0,
        amount_due: 0,
        payment_status: 'pending',
        variance: formData.budget,
        created_date: new Date().toISOString(),
      };
      paymentsStorage.add(paymentRecord);

      toast.success('Project created');
    }

    onSuccess();
  };

  const toggleEngineer = (engineerId: string) => {
    setFormData((prev) => ({
      ...prev,
      assigned_engineers: prev.assigned_engineers.includes(engineerId)
        ? prev.assigned_engineers.filter((id) => id !== engineerId)
        : [...prev.assigned_engineers, engineerId],
    }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{project ? 'Edit Project' : 'Create New Project'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name">Project Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div>
              <Label htmlFor="client_name">Client Name *</Label>
              <Input
                id="client_name"
                value={formData.client_name}
                onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                required
              />
            </div>
          </div>

          <div>
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
              required
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label htmlFor="expected_hours">Expected Hours *</Label>
              <Input
                id="expected_hours"
                type="number"
                min="1"
                step="0.5"
                value={formData.expected_hours}
                onChange={(e) =>
                  setFormData({ ...formData, expected_hours: parseFloat(e.target.value) || 0 })
                }
                required
              />
            </div>
            <div>
              <Label htmlFor="budget">Budget ($) *</Label>
              <Input
                id="budget"
                type="number"
                min="1"
                step="0.01"
                value={formData.budget}
                onChange={(e) => setFormData({ ...formData, budget: parseFloat(e.target.value) || 0 })}
                required
              />
            </div>
            <div>
              <Label htmlFor="hourly_rate">Hourly Rate ($) *</Label>
              <Input
                id="hourly_rate"
                type="number"
                min="1"
                step="0.01"
                value={formData.hourly_rate}
                onChange={(e) =>
                  setFormData({ ...formData, hourly_rate: parseFloat(e.target.value) || 0 })
                }
                required
              />
            </div>
          </div>

          <div>
            <Label>Assign Engineers *</Label>
            <div className="mt-2 max-h-48 overflow-y-auto border border-gray-200 rounded-lg p-3 space-y-2">
              {engineers.map((engineer) => (
                <label key={engineer.user_id} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.assigned_engineers.includes(engineer.user_id)}
                    onChange={() => toggleEngineer(engineer.user_id)}
                    className="rounded"
                  />
                  <span>{engineer.name}</span>
                  <span className="text-sm text-gray-500">({engineer.email})</span>
                </label>
              ))}
              {engineers.length === 0 && (
                <p className="text-sm text-gray-500">No engineers available</p>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">{project ? 'Update Project' : 'Create Project'}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
