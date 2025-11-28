"use client";

import React, { useState, useEffect } from 'react';
import { ProtectedRoute } from '@/components/protected-route';
import { DashboardLayout } from '@/components/dashboard-layout';
import { useAuth } from '@/lib/auth-context';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  FolderKanban,
  Users,
  ClipboardCheck,
  Clock,
  MessageSquare,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import {
  attendanceStorage,
  projectsStorage,
  assignmentsStorage,
  workHoursStorage,
  feedbackStorage,
  usersStorage,
} from '@/lib/storage';
import { AttendanceRecord, Project, WorkHoursEntry } from '@/lib/types';
import { formatDate, calculateTotalHoursForProject, isToday } from '@/lib/helpers';
import Link from 'next/link';

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardLayout>
        <DashboardContent />
      </DashboardLayout>
    </ProtectedRoute>
  );
}

function DashboardContent() {
  const { user, isManager } = useAuth();
  const [stats, setStats] = useState({
    activeProjects: 0,
    totalEngineers: 0,
    todayAttendance: 0,
    weekHours: 0,
    nearCompletion: 0,
    newFeedback: 0,
  });
  const [todayAttendance, setTodayAttendance] = useState<AttendanceRecord | null>(null);
  const [assignedProjects, setAssignedProjects] = useState<Project[]>([]);
  const [recentHours, setRecentHours] = useState<WorkHoursEntry[]>([]);

  useEffect(() => {
    loadDashboardData();
  }, [user]);

  const loadDashboardData = () => {
    if (!user) return;

    if (isManager) {
      loadManagerStats();
    } else {
      loadEngineerStats();
    }
  };

  const loadManagerStats = () => {
    const projects = projectsStorage.getAll();
    const users = usersStorage.getAll();
    const attendance = attendanceStorage.getAll();
    const feedback = feedbackStorage.getAll();
    const workHours = workHoursStorage.getAll();

    const activeProjects = projects.filter((p) => p.status === 'active').length;
    const engineers = users.filter((u) => u.role === 'engineer' && u.status === 'active').length;
    const todayAttendanceCount = attendance.filter(
      (a) => isToday(a.date) && a.status === 'checked_out'
    ).length;

    // Calculate week hours
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    const weekHoursTotal = workHours
      .filter((h) => new Date(h.date) >= weekStart)
      .reduce((sum, h) => sum + h.hours_worked, 0);

    // Projects near completion (>80%)
    const nearCompletion = projects.filter((p) => {
      const totalHours = calculateTotalHoursForProject(p.project_id, workHours);
      const completion = (totalHours / p.expected_hours) * 100;
      return completion >= 80 && completion < 100 && p.status === 'active';
    }).length;

    // New feedback (last 7 days)
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const newFeedbackCount = feedback.filter(
      (f) => new Date(f.created_date) >= weekAgo
    ).length;

    setStats({
      activeProjects,
      totalEngineers: engineers,
      todayAttendance: todayAttendanceCount,
      weekHours: Math.round(weekHoursTotal * 10) / 10,
      nearCompletion,
      newFeedback: newFeedbackCount,
    });
  };

  const loadEngineerStats = () => {
    if (!user) return;

    const attendance = attendanceStorage.getAll();
    const assignments = assignmentsStorage.getByEngineer(user.user_id);
    const projects = projectsStorage.getAll();
    const workHours = workHoursStorage.getAll();

    // Check today's attendance
    const todayRecord = attendance.find(
      (a) => a.engineer_id === user.user_id && isToday(a.date)
    );
    setTodayAttendance(todayRecord || null);

    // Get assigned projects
    const myProjects = assignments
      .map((a) => projects.find((p) => p.project_id === a.project_id))
      .filter((p): p is Project => p !== undefined && p.status !== 'archived');
    setAssignedProjects(myProjects);

    // Get recent work hours
    const myRecentHours = workHours
      .filter((h) => h.engineer_id === user.user_id)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5);
    setRecentHours(myRecentHours);

    // Calculate stats
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    const weekHoursTotal = workHours
      .filter((h) => h.engineer_id === user.user_id && new Date(h.date) >= weekStart)
      .reduce((sum, h) => sum + h.hours_worked, 0);

    setStats({
      activeProjects: myProjects.filter((p) => p.status === 'active').length,
      totalEngineers: 0,
      todayAttendance: todayRecord?.status === 'checked_out' ? 1 : 0,
      weekHours: Math.round(weekHoursTotal * 10) / 10,
      nearCompletion: 0,
      newFeedback: 0,
    });
  };

  if (isManager) {
    return <ManagerDashboard stats={stats} />;
  }

  return (
    <EngineerDashboard
      stats={stats}
      todayAttendance={todayAttendance}
      assignedProjects={assignedProjects}
      recentHours={recentHours}
    />
  );
}

function ManagerDashboard({ stats }: { stats: any }) {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Manager Dashboard</h1>
        <p className="text-gray-600 mt-1">Overview of support engineer operations</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatsCard
          title="Active Projects"
          value={stats.activeProjects}
          icon={FolderKanban}
          color="blue"
          href="/projects"
        />
        <StatsCard
          title="Total Engineers"
          value={stats.totalEngineers}
          icon={Users}
          color="purple"
          href="/users"
        />
        <StatsCard
          title="Today's Attendance"
          value={stats.todayAttendance}
          icon={ClipboardCheck}
          color="green"
          href="/attendance"
        />
        <StatsCard
          title="Week Total Hours"
          value={`${stats.weekHours}h`}
          icon={Clock}
          color="orange"
          href="/hours"
        />
        <StatsCard
          title="Near Completion"
          value={stats.nearCompletion}
          icon={TrendingUp}
          color="pink"
          href="/projects"
        />
        <StatsCard
          title="New Feedback"
          value={stats.newFeedback}
          icon={MessageSquare}
          color="indigo"
          href="/feedback"
        />
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link href="/projects?action=create">
              <Button className="w-full" variant="outline">
                <FolderKanban className="w-4 h-4 mr-2" />
                Create New Project
              </Button>
            </Link>
            <Link href="/attendance">
              <Button className="w-full" variant="outline">
                <ClipboardCheck className="w-4 h-4 mr-2" />
                View All Attendance
              </Button>
            </Link>
            <Link href="/feedback">
              <Button className="w-full" variant="outline">
                <MessageSquare className="w-4 h-4 mr-2" />
                Review Feedback
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function EngineerDashboard({
  stats,
  todayAttendance,
  assignedProjects,
  recentHours,
}: {
  stats: any;
  todayAttendance: AttendanceRecord | null;
  assignedProjects: Project[];
  recentHours: WorkHoursEntry[];
}) {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Engineer Dashboard</h1>
        <p className="text-gray-600 mt-1">Your work overview and quick actions</p>
      </div>

      {/* Attendance Status */}
      <Card className="border-l-4 border-l-purple-600">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Today's Attendance</p>
              {todayAttendance ? (
                <div className="flex items-center gap-2">
                  {todayAttendance.status === 'checked_in' ? (
                    <>
                      <CheckCircle2 className="w-5 h-5 text-blue-600" />
                      <span className="text-lg font-semibold text-gray-900">
                        Checked In at {new Date(todayAttendance.check_in_time).toLocaleTimeString()}
                      </span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-5 h-5 text-green-600" />
                      <span className="text-lg font-semibold text-gray-900">
                        Checked Out ({todayAttendance.total_hours}h)
                      </span>
                    </>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-orange-600" />
                  <span className="text-lg font-semibold text-gray-900">Not Checked In</span>
                </div>
              )}
            </div>
            <Link href="/attendance">
              <Button>
                {todayAttendance?.status === 'checked_in' ? 'Sign Out' : 'Sign In'}
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatsCard
          title="Assigned Projects"
          value={stats.activeProjects}
          icon={FolderKanban}
          color="blue"
          href="/projects"
        />
        <StatsCard
          title="Week Total Hours"
          value={`${stats.weekHours}h`}
          icon={Clock}
          color="orange"
          href="/hours"
        />
        <StatsCard
          title="Log Hours"
          value="Quick Action"
          icon={Clock}
          color="green"
          href="/hours"
          isAction
        />
      </div>

      {/* Assigned Projects */}
      <Card>
        <CardHeader>
          <CardTitle>My Projects</CardTitle>
        </CardHeader>
        <CardContent>
          {assignedProjects.length > 0 ? (
            <div className="space-y-3">
              {assignedProjects.slice(0, 5).map((project) => (
                <Link key={project.project_id} href={`/projects/${project.project_id}`}>
                  <div className="flex items-center justify-between p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
                    <div>
                      <p className="font-medium text-gray-900">{project.name}</p>
                      <p className="text-sm text-gray-600">{project.client_name}</p>
                    </div>
                    <Badge variant="secondary">{project.status}</Badge>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-gray-600 text-center py-4">No projects assigned yet</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function StatsCard({
  title,
  value,
  icon: Icon,
  color,
  href,
  isAction = false,
}: {
  title: string;
  value: string | number;
  icon: any;
  color: string;
  href?: string;
  isAction?: boolean;
}) {
  const colorClasses = {
    blue: 'bg-blue-100 text-blue-700',
    purple: 'bg-purple-100 text-purple-700',
    green: 'bg-green-100 text-green-700',
    orange: 'bg-orange-100 text-orange-700',
    pink: 'bg-pink-100 text-pink-700',
    indigo: 'bg-indigo-100 text-indigo-700',
  }[color];

  const content = (
    <Card className="hover:shadow-md transition-shadow cursor-pointer">
      <CardContent className="pt-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600 mb-1">{title}</p>
            <p className="text-3xl font-bold text-gray-900">
              {isAction ? '' : value}
            </p>
          </div>
          <div className={`p-3 rounded-xl ${colorClasses}`}>
            <Icon className="w-6 h-6" />
          </div>
        </div>
      </CardContent>
    </Card>
  );

  if (href) {
    return <Link href={href}>{content}</Link>;
  }

  return content;
}
