export type TaskPriority = 'High' | 'Medium' | 'Low';
export type TaskStatus = 'Pending' | 'In Progress' | 'Completed';
export type NavPage = 'dashboard' | 'tasks' | 'schedule' | 'completed' | 'settings';

export interface StudyTask {
  id: string;
  title: string;
  subject: string;
  desc: string;
  dueDate: string; // YYYY-MM-DD
  dueTime: string; // HH:mm (24h, e.g. '10:30')
  priority: TaskPriority;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
}

export interface StudySession {
  id: string;
  date: string; // YYYY-MM-DD
  subject: string;
  title: string;
  startTime: string; // HH:mm (24h)
  endTime: string; // HH:mm (24h)
  highlighted?: boolean;
}

export interface UserSettings {
  fullName: string;
  program: string;
  weeklyTarget: number;
  weekStartsOn: 'Monday' | 'Sunday';
  dailyDigest: boolean;
  highPriorityAlerts: boolean;
}

export interface ActivityEntry {
  id: string;
  action: 'created' | 'updated' | 'completed' | 'reopened' | 'deleted' | 'session_added' | 'session_updated' | 'session_deleted';
  label: string;
  subject?: string;
  timestamp: string; // ISO string
}
