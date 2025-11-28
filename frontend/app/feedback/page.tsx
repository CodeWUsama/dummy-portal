"use client";

import React, { useState, useEffect } from 'react';
import { ProtectedRoute } from '@/components/protected-route';
import { DashboardLayout } from '@/components/dashboard-layout';
import { useAuth } from '@/lib/auth-context';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  feedbackStorage,
  projectsStorage,
  usersStorage,
} from '@/lib/storage';
import { FeedbackEntry } from '@/lib/types';
import {
  formatDate,
  calculateAverageRating,
  exportToCSV,
} from '@/lib/helpers';
import { toast } from 'sonner';
import { MessageSquare, Star, Download, Filter } from 'lucide-react';

export default function FeedbackPage() {
  return (
    <ProtectedRoute>
      <DashboardLayout>
        <FeedbackContent />
      </DashboardLayout>
    </ProtectedRoute>
  );
}

function FeedbackContent() {
  const { user, isManager } = useAuth();
  const [feedback, setFeedback] = useState<FeedbackEntry[]>([]);
  const [filteredFeedback, setFilteredFeedback] = useState<FeedbackEntry[]>([]);
  const [selectedFeedback, setSelectedFeedback] = useState<FeedbackEntry | null>(null);
  const [showResponseDialog, setShowResponseDialog] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<{
    project_id?: string;
    engineer_id?: string;
    rating?: number;
  }>({});
  const [averageRating, setAverageRating] = useState(0);

  useEffect(() => {
    loadFeedback();
  }, [user]);

  useEffect(() => {
    applyFilters();
  }, [feedback, filters]);

  const loadFeedback = () => {
    if (!user) return;

    const allFeedback = feedbackStorage.getAll();
    const allProjects = projectsStorage.getAll();
    const allUsers = usersStorage.getAll();

    // Enrich feedback with project and engineer names
    const enrichedFeedback = allFeedback.map((entry) => {
      const project = allProjects.find((p) => p.project_id === entry.project_id);
      const engineer = entry.engineer_id
        ? allUsers.find((u) => u.user_id === entry.engineer_id)
        : null;

      return {
        ...entry,
        project_name: project?.name || 'Unknown',
        engineer_name: engineer?.name || 'General',
      };
    });

    // Filter based on role
    const entries = isManager
      ? enrichedFeedback
      : enrichedFeedback.filter((f) => f.engineer_id === user.user_id);

    setFeedback(entries);
  };

  const applyFilters = () => {
    let filtered = [...feedback];

    if (filters.project_id) {
      filtered = filtered.filter((f) => f.project_id === filters.project_id);
    }

    if (filters.engineer_id) {
      filtered = filtered.filter((f) => f.engineer_id === filters.engineer_id);
    }

    if (filters.rating) {
      filtered = filtered.filter((f) => f.rating === filters.rating);
    }

    // Sort by date descending
    filtered.sort((a, b) => new Date(b.created_date).getTime() - new Date(a.created_date).getTime());

    setFilteredFeedback(filtered);
    setAverageRating(calculateAverageRating(filtered));
  };

  const handleAddResponse = (entry: FeedbackEntry) => {
    setSelectedFeedback(entry);
    setShowResponseDialog(true);
  };

  const handleSaveResponse = (response: string) => {
    if (!selectedFeedback || !user) return;

    feedbackStorage.update(selectedFeedback.feedback_id, {
      manager_response: response,
      response_date: new Date().toISOString(),
      responded_by: user.user_id,
    });

    toast.success('Response added to feedback');
    loadFeedback();
    setShowResponseDialog(false);
  };

  const handleExport = () => {
    const exportData = filteredFeedback.map((f) => ({
      Date: formatDate(f.created_date),
      Project: f.project_name,
      Engineer: f.engineer_name,
      Rating: f.rating,
      Comments: f.comments,
      'Manager Response': f.manager_response || 'N/A',
    }));

    exportToCSV(exportData, 'feedback');
    toast.success('Feedback exported');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {isManager ? 'All Feedback' : 'My Feedback'}
          </h1>
          <p className="text-gray-600 mt-1">Client feedback and satisfaction tracking</p>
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
        </div>
      </div>

      {/* Average Rating */}
      <Card className="border-l-4 border-l-purple-600">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Average Rating</p>
              <div className="flex items-center gap-2">
                <p className="text-3xl font-bold text-gray-900">{averageRating}</p>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-5 h-5 ${
                        star <= averageRating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
            <div className="bg-purple-100 p-3 rounded-xl">
              <MessageSquare className="w-8 h-8 text-purple-700" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Filters */}
      {showFilters && <FeedbackFilters filters={filters} setFilters={setFilters} />}

      {/* Feedback List */}
      {filteredFeedback.length > 0 ? (
        <div className="space-y-4">
          {filteredFeedback.map((entry) => (
            <FeedbackCard
              key={entry.feedback_id}
              feedback={entry}
              onAddResponse={isManager ? () => handleAddResponse(entry) : undefined}
            />
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600">No feedback found</p>
          </CardContent>
        </Card>
      )}

      {/* Response Dialog */}
      <ResponseDialog
        open={showResponseDialog}
        onOpenChange={setShowResponseDialog}
        feedback={selectedFeedback}
        onSave={handleSaveResponse}
      />
    </div>
  );
}

function FeedbackCard({
  feedback,
  onAddResponse,
}: {
  feedback: FeedbackEntry;
  onAddResponse?: () => void;
}) {
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="space-y-4">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <p className="font-medium text-gray-900">{feedback.project_name}</p>
                {feedback.engineer_name && (
                  <>
                    <span className="text-gray-400">•</span>
                    <p className="text-sm text-gray-600">{feedback.engineer_name}</p>
                  </>
                )}
              </div>
              <p className="text-sm text-gray-500">{formatDate(feedback.created_date)}</p>
              {feedback.client_name && (
                <p className="text-sm text-gray-500">Client: {feedback.client_name}</p>
              )}
            </div>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`w-5 h-5 ${
                    star <= feedback.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Comments */}
          <div className="border-l-4 border-gray-200 pl-4">
            <p className="text-gray-700">{feedback.comments}</p>
          </div>

          {/* Manager Response */}
          {feedback.manager_response && (
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="secondary">Manager Response</Badge>
                {feedback.response_date && (
                  <span className="text-sm text-gray-500">{formatDate(feedback.response_date)}</span>
                )}
              </div>
              <p className="text-gray-700">{feedback.manager_response}</p>
            </div>
          )}

          {/* Add Response Button */}
          {onAddResponse && !feedback.manager_response && (
            <Button variant="outline" size="sm" onClick={onAddResponse}>
              <MessageSquare className="w-4 h-4 mr-2" />
              Add Response
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function FeedbackFilters({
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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Project</label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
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
              <label className="block text-sm font-medium mb-1">Engineer</label>
              <select
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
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
            <label className="block text-sm font-medium mb-1">Rating</label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              value={filters.rating || ''}
              onChange={(e) =>
                setFilters({ ...filters, rating: e.target.value ? parseInt(e.target.value) : undefined })
              }
            >
              <option value="">All Ratings</option>
              <option value="5">5 Stars</option>
              <option value="4">4 Stars</option>
              <option value="3">3 Stars</option>
              <option value="2">2 Stars</option>
              <option value="1">1 Star</option>
            </select>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function ResponseDialog({
  open,
  onOpenChange,
  feedback,
  onSave,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  feedback: FeedbackEntry | null;
  onSave: (response: string) => void;
}) {
  const [response, setResponse] = useState('');

  useEffect(() => {
    if (open) {
      setResponse('');
    }
  }, [open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (response.trim()) {
      onSave(response);
      setResponse('');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Manager Response</DialogTitle>
        </DialogHeader>
        {feedback && (
          <div className="space-y-4">
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <p className="font-medium">{feedback.project_name}</p>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-4 h-4 ${
                        star <= feedback.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <p className="text-sm text-gray-700">{feedback.comments}</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Your Response</label>
                <Textarea
                  value={response}
                  onChange={(e) => setResponse(e.target.value)}
                  rows={4}
                  placeholder="Thank you for your feedback..."
                  required
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                  Cancel
                </Button>
                <Button type="submit">Save Response</Button>
              </div>
            </form>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
