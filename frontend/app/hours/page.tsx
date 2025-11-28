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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  workHoursStorage,
  projectsStorage,
  assignmentsStorage,
  usersStorage,
} from '@/lib/storage';
import { WorkHoursEntry, CreateWorkHoursForm, Project } from '@/lib/types';
import {
  generateId,
  formatDate,
  isWithin24Hours,
  validateHours,
  validateFutureDate,
  exportToCSV,
  filterByDateRange,
} from '@/lib/helpers';
import { toast } from 'sonner';
import { Clock, Plus, Edit, Trash2, Download, Filter } from 'lucide-react';

export default function HoursPage() {
  return (
    <ProtectedRoute>
      <DashboardLayout>
        <HoursContent />
      </DashboardLayout>
    </ProtectedRoute>
  );
}

function HoursContent() {
  const { user, isManager } = useAuth();
  const [hours, setHours] = useState<WorkHoursEntry[]>([]);
  const [filteredHours, setFilteredHours] = useState<WorkHoursEntry[]>([]);
  const [showLogDialog, setShowLogDialog] = useState(false);
  const [editingEntry, setEditingEntry] = useState<WorkHoursEntry | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<{
    project_id?: string;
    engineer_id?: string;
    date_from?: string;
    date_to?: string;
  }>({});
  const [summaryStats, setSummaryStats] = useState({
    total: 0,
    today: 0,
    week: 0,
    month: 0,
  });

  useEffect(() => {
    loadHours();
  }, [user]);

  useEffect(() => {
    applyFilters();
    calculateSummary();
  }, [hours, filters]);

  const loadHours = () => {
    if (!user) return;

    const allHours = workHoursStorage.getAll();
    const allProjects = projectsStorage.getAll();
    const allUsers = usersStorage.getAll();

    // Enrich hours with project and engineer names
    const enrichedHours = allHours.map((entry) => {
      const project = allProjects.find((p) => p.project_id === entry.project_id);
      const engineer = allUsers.find((u) => u.user_id === entry.engineer_id);
      return {
        ...entry,
        project_name: project?.name || 'Unknown',
        engineer_name: engineer?.name || 'Unknown',
      };
    });

    // Filter based on role
    const entries = isManager
      ? enrichedHours
      : enrichedHours.filter((e) => e.engineer_id === user.user_id);

    setHours(entries);
  };

  const applyFilters = () => {
    let filtered = [...hours];

    if (filters.project_id) {
      filtered = filtered.filter((h) => h.project_id === filters.project_id);
    }

    if (filters.engineer_id) {
      filtered = filtered.filter((h) => h.engineer_id === filters.engineer_id);
    }

    filtered = filterByDateRange(filtered, filters.date_from, filters.date_to);

    // Sort by date descending
    filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    setFilteredHours(filtered);
  };

  const calculateSummary = () => {
    const now = new Date();
    const today = now.toISOString().split('T')[0];

    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay());

    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const total = filteredHours.reduce((sum, h) => sum + h.hours_worked, 0);
    const todayHours = filteredHours
      .filter((h) => h.date.startsWith(today))
      .reduce((sum, h) => sum + h.hours_worked, 0);
    const weekHours = filteredHours
      .filter((h) => new Date(h.date) >= weekStart)
      .reduce((sum, h) => sum + h.hours_worked, 0);
    const monthHours = filteredHours
      .filter((h) => new Date(h.date) >= monthStart)
      .reduce((sum, h) => sum + h.hours_worked, 0);

    setSummaryStats({
      total: Math.round(total * 10) / 10,
      today: Math.round(todayHours * 10) / 10,
      week: Math.round(weekHours * 10) / 10,
      month: Math.round(monthHours * 10) / 10,
    });
  };

  const handleLogHours = () => {
    setEditingEntry(null);
    setShowLogDialog(true);
  };

  const handleEditEntry = (entry: WorkHoursEntry) => {
    // Check if user can edit
    const canEdit = isManager || (entry.engineer_id === user?.user_id && isWithin24Hours(entry.created_date));

    if (!canEdit) {
      toast.error('You can only edit entries created within the last 24 hours');
      return;
    }

    setEditingEntry(entry);
    setShowLogDialog(true);
  };

  const handleDeleteEntry = (entry: WorkHoursEntry) => {
    // Check if user can delete
    const canDelete = isManager || (entry.engineer_id === user?.user_id && isWithin24Hours(entry.created_date));

    if (!canDelete) {
      toast.error('You can only delete entries created within the last 24 hours');
      return;
    }

    if (!confirm('Are you sure you want to delete this work hours entry?')) return;

    workHoursStorage.delete(entry.entry_id);

    // Recalculate project totals
    const project = projectsStorage.getById(entry.project_id);
    if (project) {
      const allHours = workHoursStorage.getAll();
      const projectHours = allHours
        .filter((h) => h.project_id === entry.project_id)
        .reduce((sum, h) => sum + h.hours_worked, 0);

      const completion = (projectHours / project.expected_hours) * 100;
      projectsStorage.update(project.project_id, {
        total_hours_logged: projectHours,
        completion_percentage: Math.round(completion * 10) / 10,
      });
    }

    toast.success('Work hours entry deleted');
    loadHours();
  };

  const handleExport = () => {
    const exportData = filteredHours.map((h) => ({
      Date: formatDate(h.date),
      Project: h.project_name,
      Engineer: h.engineer_name,
      Hours: h.hours_worked,
      Notes: h.notes || '',
    }));

    exportToCSV(exportData, 'work-hours');
    toast.success('Work hours exported');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {isManager ? 'All Hours' : 'Log Hours'}
          </h1>
          <p className="text-gray-600 mt-1">Track work hours across projects</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowFilters(!showFilters)}>
            <Filter className="w-4 h-4 mr-2" />
            Filters
          </Button>
          <Button variant="outline" onClick={handleExport}>
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button onClick={handleLogHours}>
            <Plus className="w-4 h-4 mr-2" />
            Log Hours
          </Button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <SummaryCard title="Total Hours" value={`${summaryStats.total}h`} />
        <SummaryCard title="Today" value={`${summaryStats.today}h`} />
        <SummaryCard title="This Week" value={`${summaryStats.week}h`} />
        <SummaryCard title="This Month" value={`${summaryStats.month}h`} />
      </div>

      {/* Filters */}
      {showFilters && <HoursFilters filters={filters} setFilters={setFilters} />}

      {/* Hours Table */}
      <Card>
        <CardHeader>
          <CardTitle>Work Hours Entries</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredHours.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Project</TableHead>
                  {isManager && <TableHead>Engineer</TableHead>}
                  <TableHead>Hours</TableHead>
                  <TableHead>Notes</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredHours.map((entry) => {
                  const canModify =
                    isManager ||
                    (entry.engineer_id === user?.user_id && isWithin24Hours(entry.created_date));

                  return (
                    <TableRow key={entry.entry_id}>
                      <TableCell>{formatDate(entry.date)}</TableCell>
                      <TableCell>{entry.project_name}</TableCell>
                      {isManager && <TableCell>{entry.engineer_name}</TableCell>}
                      <TableCell>
                        <Badge variant="secondary">{entry.hours_worked}h</Badge>
                      </TableCell>
                      <TableCell className="max-w-xs truncate">{entry.notes || '-'}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEditEntry(entry)}
                            disabled={!canModify}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteEntry(entry)}
                            disabled={!canModify}
                          >
                            <Trash2 className="w-4 h-4 text-red-600" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-12">
              <Clock className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600">No work hours logged yet</p>
              <Button onClick={handleLogHours} className="mt-4">
                <Plus className="w-4 h-4 mr-2" />
                Log Your First Hours
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Log/Edit Dialog */}
      <LogHoursDialog
        open={showLogDialog}
        onOpenChange={setShowLogDialog}
        entry={editingEntry}
        onSuccess={() => {
          loadHours();
          setShowLogDialog(false);
        }}
      />
    </div>
  );
}

function SummaryCard({ title, value }: { title: string; value: string }) {
  return (
    <Card>
      <CardContent className="pt-6">
        <p className="text-sm text-gray-600 mb-1">{title}</p>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
      </CardContent>
    </Card>
  );
}

function HoursFilters({
  filters,
  setFilters,
}: {
  filters: any;
  setFilters: (filters: any) => void;
}) {
  const { isManager } = useAuth();
  const projects = projectsStorage.getAll();
  const users = usersStorage.getAll().filter((u) => u.role === 'engineer');

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <Label>Project</Label>
            <select
              className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md"
              value={filters.project_id || ''}
              onChange={(e) => setFilters({ ...filters, project_id: e.target.value || undefined })}
            >
              <option value="">All Projects</option>
              {projects.map((project) => (
                <option key={project.project_id} value={project.project_id}>
                  {project.name}
                </option>
              ))}
            </select>
          </div>
          {isManager && (
            <div>
              <Label>Engineer</Label>
              <select
                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md"
                value={filters.engineer_id || ''}
                onChange={(e) => setFilters({ ...filters, engineer_id: e.target.value || undefined })}
              >
                <option value="">All Engineers</option>
                {users.map((user) => (
                  <option key={user.user_id} value={user.user_id}>
                    {user.name}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div>
            <Label>From Date</Label>
            <Input
              type="date"
              value={filters.date_from || ''}
              onChange={(e) => setFilters({ ...filters, date_from: e.target.value || undefined })}
            />
          </div>
          <div>
            <Label>To Date</Label>
            <Input
              type="date"
              value={filters.date_to || ''}
              onChange={(e) => setFilters({ ...filters, date_to: e.target.value || undefined })}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function LogHoursDialog({
  open,
  onOpenChange,
  entry,
  onSuccess,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  entry: WorkHoursEntry | null;
  onSuccess: () => void;
}) {
  const { user } = useAuth();
  const [formData, setFormData] = useState<CreateWorkHoursForm>({
    project_id: '',
    date: new Date().toISOString().split('T')[0],
    hours_worked: 0,
    notes: '',
  });
  const [assignedProjects, setAssignedProjects] = useState<Project[]>([]);

  useEffect(() => {
    if (!user) return;

    // Load assigned projects
    const assignments = assignmentsStorage.getByEngineer(user.user_id);
    const projects = projectsStorage.getAll();
    const myProjects = assignments
      .map((a) => projects.find((p) => p.project_id === a.project_id))
      .filter((p): p is Project => p !== undefined && p.status !== 'archived');

    setAssignedProjects(myProjects);

    // Load entry data if editing
    if (entry) {
      setFormData({
        project_id: entry.project_id,
        date: entry.date.split('T')[0],
        hours_worked: entry.hours_worked,
        notes: entry.notes || '',
      });
    } else {
      setFormData({
        project_id: myProjects[0]?.project_id || '',
        date: new Date().toISOString().split('T')[0],
        hours_worked: 0,
        notes: '',
      });
    }
  }, [user, entry, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) return;

    // Validate
    if (!formData.project_id) {
      toast.error('Please select a project');
      return;
    }

    if (!validateHours(formData.hours_worked)) {
      toast.error('Hours must be between 0 and 24');
      return;
    }

    if (!validateFutureDate(formData.date)) {
      toast.error('Cannot log hours for future dates');
      return;
    }

    // Check if engineer is assigned to project
    const assignments = assignmentsStorage.getByEngineer(user.user_id);
    const isAssigned = assignments.some((a) => a.project_id === formData.project_id);

    if (!isAssigned) {
      toast.error('You are not assigned to this project');
      return;
    }

    if (entry) {
      // Update existing entry
      workHoursStorage.update(entry.entry_id, {
        project_id: formData.project_id,
        date: formData.date,
        hours_worked: formData.hours_worked,
        notes: formData.notes,
        modified_by: user.user_id,
      });

      toast.success('Work hours updated');
    } else {
      // Create new entry
      const newEntry: WorkHoursEntry = {
        entry_id: generateId('hrs'),
        project_id: formData.project_id,
        engineer_id: user.user_id,
        date: formData.date,
        hours_worked: formData.hours_worked,
        notes: formData.notes,
        created_date: new Date().toISOString(),
        last_modified_date: new Date().toISOString(),
      };

      workHoursStorage.add(newEntry);

      toast.success('Work hours logged');
    }

    // Recalculate project totals
    const project = projectsStorage.getById(formData.project_id);
    if (project) {
      const allHours = workHoursStorage.getAll();
      const projectHours = allHours
        .filter((h) => h.project_id === formData.project_id)
        .reduce((sum, h) => sum + h.hours_worked, 0);

      const completion = (projectHours / project.expected_hours) * 100;
      projectsStorage.update(project.project_id, {
        total_hours_logged: projectHours,
        completion_percentage: Math.round(completion * 10) / 10,
      });
    }

    onSuccess();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{entry ? 'Edit Work Hours' : 'Log Work Hours'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="project_id">Project *</Label>
            <select
              id="project_id"
              className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md"
              value={formData.project_id}
              onChange={(e) => setFormData({ ...formData, project_id: e.target.value })}
              required
            >
              <option value="">Select a project</option>
              {assignedProjects.map((project) => (
                <option key={project.project_id} value={project.project_id}>
                  {project.name} - {project.client_name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="date">Date *</Label>
              <Input
                id="date"
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                max={new Date().toISOString().split('T')[0]}
                required
              />
            </div>
            <div>
              <Label htmlFor="hours_worked">Hours Worked *</Label>
              <Input
                id="hours_worked"
                type="number"
                min="0.5"
                max="24"
                step="0.5"
                value={formData.hours_worked}
                onChange={(e) =>
                  setFormData({ ...formData, hours_worked: parseFloat(e.target.value) || 0 })
                }
                required
              />
            </div>
          </div>

          <div>
            <Label htmlFor="notes">Notes (Optional)</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={3}
              placeholder="What did you work on?"
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">{entry ? 'Update Hours' : 'Log Hours'}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
