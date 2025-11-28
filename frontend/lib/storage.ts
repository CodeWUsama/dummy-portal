// Local storage utilities for frontend-only data persistence

import {
  User,
  AttendanceRecord,
  Project,
  ProjectAssignment,
  WorkHoursEntry,
  PaymentRecord,
  FeedbackEntry,
} from './types';

// Storage keys
const STORAGE_KEYS = {
  USERS: 'semp_users',
  CURRENT_USER: 'semp_current_user',
  ATTENDANCE: 'semp_attendance',
  PROJECTS: 'semp_projects',
  ASSIGNMENTS: 'semp_assignments',
  WORK_HOURS: 'semp_work_hours',
  PAYMENTS: 'semp_payments',
  FEEDBACK: 'semp_feedback',
} as const;

// Generic storage functions
export function getFromStorage<T>(key: string): T[] {
  if (typeof window === 'undefined') return [];
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error(`Error reading from storage (${key}):`, error);
    return [];
  }
}

export function saveToStorage<T>(key: string, data: T[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error(`Error saving to storage (${key}):`, error);
  }
}

export function getItemFromStorage<T>(key: string): T | null {
  if (typeof window === 'undefined') return null;
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error(`Error reading item from storage (${key}):`, error);
    return null;
  }
}

export function saveItemToStorage<T>(key: string, data: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error(`Error saving item to storage (${key}):`, error);
  }
}

export function removeFromStorage(key: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.error(`Error removing from storage (${key}):`, error);
  }
}

// Entity-specific functions

// Users
export const usersStorage = {
  getAll: (): User[] => getFromStorage<User>(STORAGE_KEYS.USERS),
  save: (users: User[]) => saveToStorage(STORAGE_KEYS.USERS, users),
  add: (user: User) => {
    const users = usersStorage.getAll();
    users.push(user);
    usersStorage.save(users);
  },
  update: (userId: string, updates: Partial<User>) => {
    const users = usersStorage.getAll();
    const index = users.findIndex((u) => u.user_id === userId);
    if (index !== -1) {
      users[index] = { ...users[index], ...updates, last_modified_date: new Date().toISOString() };
      usersStorage.save(users);
    }
  },
  delete: (userId: string) => {
    const users = usersStorage.getAll();
    const filtered = users.filter((u) => u.user_id !== userId);
    usersStorage.save(filtered);
  },
  getById: (userId: string): User | undefined => {
    return usersStorage.getAll().find((u) => u.user_id === userId);
  },
};

// Current User (session)
export const currentUserStorage = {
  get: (): User | null => getItemFromStorage<User>(STORAGE_KEYS.CURRENT_USER),
  set: (user: User) => saveItemToStorage(STORAGE_KEYS.CURRENT_USER, user),
  clear: () => removeFromStorage(STORAGE_KEYS.CURRENT_USER),
};

// Attendance
export const attendanceStorage = {
  getAll: (): AttendanceRecord[] => getFromStorage<AttendanceRecord>(STORAGE_KEYS.ATTENDANCE),
  save: (records: AttendanceRecord[]) => saveToStorage(STORAGE_KEYS.ATTENDANCE, records),
  add: (record: AttendanceRecord) => {
    const records = attendanceStorage.getAll();
    records.push(record);
    attendanceStorage.save(records);
  },
  update: (attendanceId: string, updates: Partial<AttendanceRecord>) => {
    const records = attendanceStorage.getAll();
    const index = records.findIndex((r) => r.attendance_id === attendanceId);
    if (index !== -1) {
      records[index] = { ...records[index], ...updates, last_modified_date: new Date().toISOString() };
      attendanceStorage.save(records);
    }
  },
  delete: (attendanceId: string) => {
    const records = attendanceStorage.getAll();
    const filtered = records.filter((r) => r.attendance_id !== attendanceId);
    attendanceStorage.save(filtered);
  },
  getById: (attendanceId: string): AttendanceRecord | undefined => {
    return attendanceStorage.getAll().find((r) => r.attendance_id === attendanceId);
  },
};

// Projects
export const projectsStorage = {
  getAll: (): Project[] => getFromStorage<Project>(STORAGE_KEYS.PROJECTS),
  save: (projects: Project[]) => saveToStorage(STORAGE_KEYS.PROJECTS, projects),
  add: (project: Project) => {
    const projects = projectsStorage.getAll();
    projects.push(project);
    projectsStorage.save(projects);
  },
  update: (projectId: string, updates: Partial<Project>) => {
    const projects = projectsStorage.getAll();
    const index = projects.findIndex((p) => p.project_id === projectId);
    if (index !== -1) {
      projects[index] = { ...projects[index], ...updates, last_modified_date: new Date().toISOString() };
      projectsStorage.save(projects);
    }
  },
  delete: (projectId: string) => {
    const projects = projectsStorage.getAll();
    const filtered = projects.filter((p) => p.project_id !== projectId);
    projectsStorage.save(filtered);
  },
  getById: (projectId: string): Project | undefined => {
    return projectsStorage.getAll().find((p) => p.project_id === projectId);
  },
};

// Project Assignments
export const assignmentsStorage = {
  getAll: (): ProjectAssignment[] => getFromStorage<ProjectAssignment>(STORAGE_KEYS.ASSIGNMENTS),
  save: (assignments: ProjectAssignment[]) => saveToStorage(STORAGE_KEYS.ASSIGNMENTS, assignments),
  add: (assignment: ProjectAssignment) => {
    const assignments = assignmentsStorage.getAll();
    assignments.push(assignment);
    assignmentsStorage.save(assignments);
  },
  delete: (assignmentId: string) => {
    const assignments = assignmentsStorage.getAll();
    const filtered = assignments.filter((a) => a.assignment_id !== assignmentId);
    assignmentsStorage.save(filtered);
  },
  getByProject: (projectId: string): ProjectAssignment[] => {
    return assignmentsStorage.getAll().filter((a) => a.project_id === projectId);
  },
  getByEngineer: (engineerId: string): ProjectAssignment[] => {
    return assignmentsStorage.getAll().filter((a) => a.engineer_id === engineerId);
  },
};

// Work Hours
export const workHoursStorage = {
  getAll: (): WorkHoursEntry[] => getFromStorage<WorkHoursEntry>(STORAGE_KEYS.WORK_HOURS),
  save: (entries: WorkHoursEntry[]) => saveToStorage(STORAGE_KEYS.WORK_HOURS, entries),
  add: (entry: WorkHoursEntry) => {
    const entries = workHoursStorage.getAll();
    entries.push(entry);
    workHoursStorage.save(entries);
  },
  update: (entryId: string, updates: Partial<WorkHoursEntry>) => {
    const entries = workHoursStorage.getAll();
    const index = entries.findIndex((e) => e.entry_id === entryId);
    if (index !== -1) {
      entries[index] = { ...entries[index], ...updates, last_modified_date: new Date().toISOString() };
      workHoursStorage.save(entries);
    }
  },
  delete: (entryId: string) => {
    const entries = workHoursStorage.getAll();
    const filtered = entries.filter((e) => e.entry_id !== entryId);
    workHoursStorage.save(filtered);
  },
  getById: (entryId: string): WorkHoursEntry | undefined => {
    return workHoursStorage.getAll().find((e) => e.entry_id === entryId);
  },
};

// Payments
export const paymentsStorage = {
  getAll: (): PaymentRecord[] => getFromStorage<PaymentRecord>(STORAGE_KEYS.PAYMENTS),
  save: (payments: PaymentRecord[]) => saveToStorage(STORAGE_KEYS.PAYMENTS, payments),
  add: (payment: PaymentRecord) => {
    const payments = paymentsStorage.getAll();
    payments.push(payment);
    paymentsStorage.save(payments);
  },
  // Note: No update or delete - payments are immutable
  getById: (paymentId: string): PaymentRecord | undefined => {
    return paymentsStorage.getAll().find((p) => p.payment_id === paymentId);
  },
  getByProject: (projectId: string): PaymentRecord | undefined => {
    return paymentsStorage.getAll().find((p) => p.project_id === projectId);
  },
};

// Feedback
export const feedbackStorage = {
  getAll: (): FeedbackEntry[] => getFromStorage<FeedbackEntry>(STORAGE_KEYS.FEEDBACK),
  save: (feedback: FeedbackEntry[]) => saveToStorage(STORAGE_KEYS.FEEDBACK, feedback),
  add: (entry: FeedbackEntry) => {
    const feedback = feedbackStorage.getAll();
    feedback.push(entry);
    feedbackStorage.save(feedback);
  },
  update: (feedbackId: string, updates: Partial<FeedbackEntry>) => {
    const feedback = feedbackStorage.getAll();
    const index = feedback.findIndex((f) => f.feedback_id === feedbackId);
    if (index !== -1) {
      // Only allow adding manager response, not editing original feedback
      feedback[index] = { ...feedback[index], ...updates };
      feedbackStorage.save(feedback);
    }
  },
  // Note: No delete - feedback is permanent
  getById: (feedbackId: string): FeedbackEntry | undefined => {
    return feedbackStorage.getAll().find((f) => f.feedback_id === feedbackId);
  },
};

// Initialize with demo data if empty
export function initializeDemoData() {
  const users = usersStorage.getAll();
  
  if (users.length === 0) {
    // Create demo manager
    const demoManager: User = {
      user_id: 'user-manager-1',
      email: 'manager@example.com',
      password_hash: 'demo123', // In production, this would be hashed
      name: 'Sarah Chen',
      role: 'manager',
      status: 'active',
      created_date: new Date().toISOString(),
      last_modified_date: new Date().toISOString(),
    };

    // Create demo engineers
    const demoEngineer1: User = {
      user_id: 'user-engineer-1',
      email: 'mike@example.com',
      password_hash: 'demo123',
      name: 'Mike Rodriguez',
      role: 'engineer',
      status: 'active',
      created_date: new Date().toISOString(),
      last_modified_date: new Date().toISOString(),
    };

    const demoEngineer2: User = {
      user_id: 'user-engineer-2',
      email: 'jane@example.com',
      password_hash: 'demo123',
      name: 'Jane Smith',
      role: 'engineer',
      status: 'active',
      created_date: new Date().toISOString(),
      last_modified_date: new Date().toISOString(),
    };

    usersStorage.save([demoManager, demoEngineer1, demoEngineer2]);
  }
}
