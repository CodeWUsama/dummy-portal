"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { feedbackStorage, projectsStorage, usersStorage } from '@/lib/storage';
import { Project, User, FeedbackEntry } from '@/lib/types';
import { generateId } from '@/lib/helpers';
import { toast } from 'sonner';
import { MessageSquare, Star, CheckCircle } from 'lucide-react';

export default function PublicFeedbackPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [engineers, setEngineers] = useState<User[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    project_id: '',
    engineer_id: '',
    client_name: '',
    rating: 5,
    comments: '',
  });

  useEffect(() => {
    // Load projects and engineers
    const allProjects = projectsStorage.getAll().filter((p) => p.status !== 'archived');
    const allEngineers = usersStorage.getAll().filter((u) => u.role === 'engineer' && u.status === 'active');
    setProjects(allProjects);
    setEngineers(allEngineers);

    if (allProjects.length > 0) {
      setFormData((prev) => ({ ...prev, project_id: allProjects[0].project_id }));
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.project_id) {
      toast.error('Please select a project');
      return;
    }

    if (!formData.comments.trim()) {
      toast.error('Please provide your comments');
      return;
    }

    const newFeedback: FeedbackEntry = {
      feedback_id: generateId('fbk'),
      project_id: formData.project_id,
      engineer_id: formData.engineer_id || undefined,
      client_name: formData.client_name || undefined,
      rating: formData.rating,
      comments: formData.comments,
      created_date: new Date().toISOString(),
    };

    feedbackStorage.add(newFeedback);
    setSubmitted(true);
    toast.success('Thank you for your feedback!');
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 flex items-center justify-center p-4">
        <Card className="w-full max-w-md shadow-2xl">
          <CardContent className="pt-12 pb-12 text-center">
            <div className="bg-green-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-12 h-12 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">Thank You!</h2>
            <p className="text-gray-600 mb-6">
              Your feedback has been submitted successfully. We appreciate your input and will use it
              to improve our services.
            </p>
            <Button onClick={() => setSubmitted(false)} variant="outline">
              Submit Another Feedback
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl shadow-2xl">
        <CardHeader className="text-center">
          <div className="bg-gradient-to-br from-purple-600 to-pink-600 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <MessageSquare className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-3xl">Client Feedback</CardTitle>
          <p className="text-gray-600 mt-2">
            We value your feedback! Please share your experience with our team.
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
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
                {projects.map((project) => (
                  <option key={project.project_id} value={project.project_id}>
                    {project.name} - {project.client_name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <Label htmlFor="engineer_id">Engineer (Optional)</Label>
              <select
                id="engineer_id"
                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md"
                value={formData.engineer_id}
                onChange={(e) => setFormData({ ...formData, engineer_id: e.target.value })}
              >
                <option value="">General feedback (not specific to an engineer)</option>
                {engineers.map((engineer) => (
                  <option key={engineer.user_id} value={engineer.user_id}>
                    {engineer.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <Label htmlFor="client_name">Your Name (Optional)</Label>
              <Input
                id="client_name"
                value={formData.client_name}
                onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                placeholder="John Doe"
              />
            </div>

            <div>
              <Label className="mb-2 block">Rating *</Label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setFormData({ ...formData, rating: star })}
                    className="focus:outline-none transition-transform hover:scale-110"
                  >
                    <Star
                      className={`w-10 h-10 ${
                        star <= formData.rating
                          ? 'fill-yellow-400 text-yellow-400'
                          : 'text-gray-300'
                      }`}
                    />
                  </button>
                ))}
                <span className="ml-2 text-lg font-medium text-gray-700">
                  {formData.rating} / 5
                </span>
              </div>
            </div>

            <div>
              <Label htmlFor="comments">Comments *</Label>
              <Textarea
                id="comments"
                value={formData.comments}
                onChange={(e) => setFormData({ ...formData, comments: e.target.value })}
                rows={5}
                placeholder="Tell us about your experience..."
                required
              />
            </div>

            <Button type="submit" className="w-full" size="lg">
              Submit Feedback
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
