// Helper functions for business logic calculations

import {
  Project,
  WorkHoursEntry,
  AttendanceRecord,
  FeedbackEntry,
  PaymentRecord,
} from './types';

// Generate unique IDs
export function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// Date formatting
export function formatDate(date: string | Date): string {
  const d = new Date(date);
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

export function formatDateTime(date: string | Date): string {
  const d = new Date(date);
  return d.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatTime(date: string | Date): string {
  const d = new Date(date);
  return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

export function isToday(date: string | Date): boolean {
  const d = new Date(date);
  const today = new Date();
  return (
    d.getDate() === today.getDate() &&
    d.getMonth() === today.getMonth() &&
    d.getFullYear() === today.getFullYear()
  );
}

// Calculate hours between two timestamps
export function calculateHoursBetween(start: string | Date, end: string | Date): number {
  const startTime = new Date(start).getTime();
  const endTime = new Date(end).getTime();
  const hours = (endTime - startTime) / (1000 * 60 * 60);
  return Math.round(hours * 100) / 100; // Round to 2 decimal places
}

// Project calculations
export function calculateProjectCompletion(expectedHours: number, loggedHours: number): number {
  if (expectedHours === 0) return 0;
  const percentage = (loggedHours / expectedHours) * 100;
  return Math.round(percentage * 10) / 10; // Round to 1 decimal place
}

export function calculateTotalHoursForProject(
  projectId: string,
  workHours: WorkHoursEntry[]
): number {
  const projectHours = workHours.filter((entry) => entry.project_id === projectId);
  const total = projectHours.reduce((sum, entry) => sum + entry.hours_worked, 0);
  return Math.round(total * 100) / 100;
}

export function calculateAmountDue(hoursLogged: number, hourlyRate: number): number {
  return Math.round(hoursLogged * hourlyRate * 100) / 100;
}

export function calculateBudgetVariance(budget: number, amountDue: number): number {
  return Math.round((budget - amountDue) * 100) / 100;
}

// Engineer calculations
export function calculateTotalHoursForEngineer(
  engineerId: string,
  workHours: WorkHoursEntry[]
): number {
  const engineerHours = workHours.filter((entry) => entry.engineer_id === engineerId);
  const total = engineerHours.reduce((sum, entry) => sum + entry.hours_worked, 0);
  return Math.round(total * 100) / 100;
}

export function calculateAttendanceRate(
  engineerId: string,
  attendance: AttendanceRecord[],
  totalWorkDays: number
): number {
  const engineerAttendance = attendance.filter(
    (record) => record.engineer_id === engineerId && record.status === 'checked_out'
  );
  if (totalWorkDays === 0) return 0;
  const rate = (engineerAttendance.length / totalWorkDays) * 100;
  return Math.round(rate * 10) / 10;
}

// Feedback calculations
export function calculateAverageRating(feedback: FeedbackEntry[]): number {
  if (feedback.length === 0) return 0;
  const total = feedback.reduce((sum, entry) => sum + entry.rating, 0);
  const average = total / feedback.length;
  return Math.round(average * 10) / 10;
}

export function calculateAverageRatingForEngineer(
  engineerId: string,
  feedback: FeedbackEntry[]
): number {
  const engineerFeedback = feedback.filter((entry) => entry.engineer_id === engineerId);
  return calculateAverageRating(engineerFeedback);
}

export function calculateAverageRatingForProject(
  projectId: string,
  feedback: FeedbackEntry[]
): number {
  const projectFeedback = feedback.filter((entry) => entry.project_id === projectId);
  return calculateAverageRating(projectFeedback);
}

// Time period helpers
export function getStartOfWeek(): Date {
  const now = new Date();
  const day = now.getDay();
  const diff = now.getDate() - day + (day === 0 ? -6 : 1); // Adjust for Sunday
  return new Date(now.setDate(diff));
}

export function getStartOfMonth(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1);
}

export function isWithin24Hours(date: string | Date): boolean {
  const created = new Date(date).getTime();
  const now = Date.now();
  const hoursDiff = (now - created) / (1000 * 60 * 60);
  return hoursDiff <= 24;
}

// Validation helpers
export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function validateHours(hours: number): boolean {
  return hours > 0 && hours <= 24;
}

export function validateRating(rating: number): boolean {
  return rating >= 1 && rating <= 5 && Number.isInteger(rating);
}

export function validateFutureDate(date: string | Date): boolean {
  const inputDate = new Date(date);
  const today = new Date();
  today.setHours(23, 59, 59, 999); // End of today
  return inputDate <= today;
}

// Export to CSV helper
export function exportToCSV(data: any[], filename: string) {
  if (data.length === 0) return;

  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map((row) =>
      headers.map((header) => {
        const value = row[header];
        // Handle values that contain commas or quotes
        if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
          return `"${value.replace(/"/g, '""')}"`;
        }
        return value;
      }).join(',')
    ),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}-${Date.now()}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// Filter helpers
export function filterByDateRange<T extends { date?: string; created_date?: string }>(
  items: T[],
  dateFrom?: string,
  dateTo?: string
): T[] {
  if (!dateFrom && !dateTo) return items;

  return items.filter((item) => {
    const itemDate = new Date(item.date || item.created_date || '');
    const from = dateFrom ? new Date(dateFrom) : null;
    const to = dateTo ? new Date(dateTo) : null;

    if (from && itemDate < from) return false;
    if (to && itemDate > to) return false;
    return true;
  });
}

// Status badge helpers
export function getProjectStatusColor(status: string): string {
  switch (status) {
    case 'active':
      return 'bg-green-100 text-green-800';
    case 'completed':
      return 'bg-blue-100 text-blue-800';
    case 'on-hold':
      return 'bg-yellow-100 text-yellow-800';
    case 'archived':
      return 'bg-gray-100 text-gray-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
}

export function getPaymentStatusColor(status: string): string {
  switch (status) {
    case 'paid':
      return 'bg-green-100 text-green-800';
    case 'pending':
      return 'bg-yellow-100 text-yellow-800';
    case 'overdue':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
}

export function getAttendanceStatusColor(status: string): string {
  switch (status) {
    case 'checked_in':
      return 'bg-blue-100 text-blue-800';
    case 'checked_out':
      return 'bg-green-100 text-green-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
}
