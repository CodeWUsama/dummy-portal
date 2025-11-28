// Core Entity Types

export type UserRole = 'manager' | 'engineer';
export type UserStatus = 'active' | 'inactive';

export interface User {
  user_id: string;
  email: string;
  password_hash?: string;
  name: string;
  role: UserRole;
  status: UserStatus;
  created_date: string;
  last_modified_date: string;
  last_login_date?: string;
}

export type AttendanceStatus = 'checked_in' | 'checked_out';

export interface AttendanceRecord {
  attendance_id: string;
  engineer_id: string;
  engineer_name?: string; // For display purposes
  date: string;
  check_in_time: string;
  check_in_signature: string; // base64 image data
  check_out_time?: string;
  check_out_signature?: string; // base64 image data
  total_hours?: number;
  status: AttendanceStatus;
  notes?: string;
  created_date: string;
  last_modified_date: string;
  modified_by?: string;
}

export type ProjectStatus = 'active' | 'completed' | 'on-hold' | 'archived';

export interface Project {
  project_id: string;
  name: string;
  client_name: string;
  description: string;
  expected_hours: number;
  budget: number;
  hourly_rate: number;
  status: ProjectStatus;
  created_by: string;
  created_date: string;
  last_modified_date: string;
  completion_percentage: number;
  total_hours_logged?: number;
  assigned_engineers?: string[]; // Array of engineer IDs
  assigned_engineer_names?: string[]; // For display purposes
}

export interface ProjectAssignment {
  assignment_id: string;
  project_id: string;
  engineer_id: string;
  assigned_date: string;
  assigned_by: string;
}

export interface WorkHoursEntry {
  entry_id: string;
  project_id: string;
  project_name?: string; // For display purposes
  engineer_id: string;
  engineer_name?: string; // For display purposes
  date: string;
  hours_worked: number;
  notes?: string;
  created_date: string;
  last_modified_date: string;
  modified_by?: string;
}

export type PaymentStatus = 'pending' | 'paid' | 'overdue';

export interface PaymentRecord {
  payment_id: string;
  project_id: string;
  project_name?: string; // For display purposes
  budget_amount: number;
  hourly_rate: number;
  total_hours_logged: number;
  amount_due: number;
  payment_status: PaymentStatus;
  variance: number;
  created_date: string;
  status_updated_date?: string;
}

export interface FeedbackEntry {
  feedback_id: string;
  project_id: string;
  project_name?: string; // For display purposes
  engineer_id?: string;
  engineer_name?: string; // For display purposes
  client_name?: string;
  rating: number; // 1-5
  comments: string;
  manager_response?: string;
  response_date?: string;
  responded_by?: string;
  created_date: string;
}

// Form Types for Create/Edit operations

export interface CreateProjectForm {
  name: string;
  client_name: string;
  description: string;
  expected_hours: number;
  budget: number;
  hourly_rate: number;
  assigned_engineers: string[];
}

export interface CreateWorkHoursForm {
  project_id: string;
  date: string;
  hours_worked: number;
  notes?: string;
}

export interface CreateFeedbackForm {
  project_id: string;
  engineer_id?: string;
  client_name?: string;
  rating: number;
  comments: string;
}

export interface CreateUserForm {
  email: string;
  password: string;
  name: string;
  role: UserRole;
}

// Filter/Search Types

export interface AttendanceFilters {
  engineer_id?: string;
  date_from?: string;
  date_to?: string;
  status?: AttendanceStatus;
}

export interface ProjectFilters {
  status?: ProjectStatus;
  engineer_id?: string;
  client_name?: string;
  date_from?: string;
  date_to?: string;
}

export interface WorkHoursFilters {
  project_id?: string;
  engineer_id?: string;
  date_from?: string;
  date_to?: string;
}

export interface PaymentFilters {
  project_id?: string;
  payment_status?: PaymentStatus;
  date_from?: string;
  date_to?: string;
}

export interface FeedbackFilters {
  project_id?: string;
  engineer_id?: string;
  rating?: number;
  date_from?: string;
  date_to?: string;
}

// Summary/Statistics Types

export interface DashboardStats {
  total_active_projects: number;
  total_engineers: number;
  today_attendance_count: number;
  week_total_hours: number;
  projects_nearing_completion: number;
  new_feedback_count: number;
}

export interface EngineerStats {
  total_hours_worked: number;
  hours_by_project: { project_id: string; project_name: string; hours: number }[];
  average_feedback_rating: number;
  attendance_rate: number;
}

export interface ProjectMetrics {
  total_hours_logged: number;
  completion_percentage: number;
  amount_due: number;
  budget_variance: number;
  average_feedback_rating: number;
}
