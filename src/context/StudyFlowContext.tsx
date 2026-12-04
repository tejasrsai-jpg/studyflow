import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  buildInitialActivity,
  buildInitialSessions,
  buildInitialTasks,
  INITIAL_SETTINGS,
} from '../data/seed';
import {
  ActivityEntry,
  NavPage,
  StudySession,
  StudyTask,
  UserSettings,
} from '../types';
import { generateUniqueId, getLocalTodayISO } from '../utils/dateUtils';

const KEYS = {
  INITIALIZED: 'studyflow_initialized_v2',
  TASKS: 'studyflow_tasks_v2',
  SESSIONS: 'studyflow_sessions_v2',
  SETTINGS: 'studyflow_settings_v2',
  ACTIVITY: 'studyflow_activity_v2',
};

export type TaskFormPayload = Omit<StudyTask, 'id' | 'createdAt' | 'updatedAt'>;
export type SessionFormPayload = Omit<StudySession, 'id'>;

interface StudyFlowContextValue {
  activePage: NavPage;
  setActivePage: (page: NavPage) => void;
  todayISO: string;
  tasks: StudyTask[];
  sessions: StudySession[];
  settings: UserSettings;
  activities: ActivityEntry[];
  pendingCount: number;
  completedCount: number;
  inProgressCount: number;
  completionRate: number;
  subjectCount: number;
  toggleTaskCompletion: (id: string) => void;
  addTask: (task: TaskFormPayload) => void;
  updateTask: (id: string, updates: TaskFormPayload) => void;
  deleteTask: (id: string) => void;
  addSession: (session: SessionFormPayload) => void;
  updateSession: (id: string, updates: SessionFormPayload) => void;
  deleteSession: (id: string) => void;
  updateSettings: (next: UserSettings) => void;
  clearAllData: () => void;
  restoreSampleData: () => void;
  taskModalOpen: boolean;
  editingTask: StudyTask | null;
  openCreateTaskModal: () => void;
  openEditTaskModal: (task: StudyTask) => void;
  closeTaskModal: () => void;
  sessionModalOpen: boolean;
  editingSession: StudySession | null;
  defaultSessionDate: string;
  openCreateSessionModal: (defaultDate?: string) => void;
  openEditSessionModal: (session: StudySession) => void;
  closeSessionModal: () => void;
}

const StudyFlowContext = createContext<StudyFlowContextValue | null>(null);

function safeReadJSON<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function loadInitialData(todayISO: string): {
  tasks: StudyTask[];
  sessions: StudySession[];
  settings: UserSettings;
  activities: ActivityEntry[];
} {
  let isInitialized = false;
  try {
    isInitialized = localStorage.getItem(KEYS.INITIALIZED) === 'true';
  } catch {
    isInitialized = false;
  }

  if (!isInitialized) {
    const seedTasks = buildInitialTasks(todayISO);
    const seedSessions = buildInitialSessions(todayISO);
    const seedSettings = INITIAL_SETTINGS;
    const seedActivity = buildInitialActivity();
    try {
      localStorage.setItem(KEYS.INITIALIZED, 'true');
      localStorage.setItem(KEYS.TASKS, JSON.stringify(seedTasks));
      localStorage.setItem(KEYS.SESSIONS, JSON.stringify(seedSessions));
      localStorage.setItem(KEYS.SETTINGS, JSON.stringify(seedSettings));
      localStorage.setItem(KEYS.ACTIVITY, JSON.stringify(seedActivity));
    } catch {
      // Ignore storage errors
    }
    return {
      tasks: seedTasks,
      sessions: seedSessions,
      settings: seedSettings,
      activities: seedActivity,
    };
  }

  const storedTasks = safeReadJSON<StudyTask[]>(KEYS.TASKS);
  const storedSessions = safeReadJSON<StudySession[]>(KEYS.SESSIONS);
  const storedSettings = safeReadJSON<Partial<UserSettings>>(KEYS.SETTINGS);
  const storedActivity = safeReadJSON<ActivityEntry[]>(KEYS.ACTIVITY);

  return {
    tasks: Array.isArray(storedTasks) ? storedTasks : [],
    sessions: Array.isArray(storedSessions) ? storedSessions : [],
    settings: storedSettings ? { ...INITIAL_SETTINGS, ...storedSettings } : INITIAL_SETTINGS,
    activities: Array.isArray(storedActivity) ? storedActivity : [],
  };
}

export function StudyFlowProvider({ children }: { children: React.ReactNode }) {
  const todayISO = useMemo(() => getLocalTodayISO(), []);
  const initial = useMemo(() => loadInitialData(todayISO), [todayISO]);

  const [activePage, setActivePage] = useState<NavPage>('dashboard');
  const [tasks, setTasks] = useState<StudyTask[]>(initial.tasks);
  const [sessions, setSessions] = useState<StudySession[]>(initial.sessions);
  const [settings, setSettings] = useState<UserSettings>(initial.settings);
  const [activities, setActivities] = useState<ActivityEntry[]>(initial.activities);

  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<StudyTask | null>(null);

  const [sessionModalOpen, setSessionModalOpen] = useState(false);
  const [editingSession, setEditingSession] = useState<StudySession | null>(null);
  const [defaultSessionDate, setDefaultSessionDate] = useState<string>(todayISO);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.TASKS, JSON.stringify(tasks));
    } catch {
      // Ignore storage quota errors
    }
  }, [tasks]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.SESSIONS, JSON.stringify(sessions));
    } catch {
      // Ignore storage quota errors
    }
  }, [sessions]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.ACTIVITY, JSON.stringify(activities));
    } catch {
      // Ignore storage quota errors
    }
  }, [activities]);

  const recordActivity = (
    action: ActivityEntry['action'],
    label: string,
    subject?: string,
  ) => {
    const entry: ActivityEntry = {
      id: generateUniqueId('act'),
      action,
      label,
      subject,
      timestamp: new Date().toISOString(),
    };
    setActivities((prev) => [entry, ...prev].slice(0, 20));
  };

  const completedCount = useMemo(
    () => tasks.filter((t) => t.status === 'Completed').length,
    [tasks],
  );
  const pendingCount = tasks.length - completedCount;
  const inProgressCount = useMemo(
    () => tasks.filter((t) => t.status === 'In Progress').length,
    [tasks],
  );
  const completionRate = useMemo(
    () => (tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0),
    [completedCount, tasks.length],
  );
  const subjectCount = useMemo(() => {
    const codes = new Set(
      tasks.map((t) => t.subject.split('·')[0].trim()).filter(Boolean),
    );
    return codes.size;
  }, [tasks]);

  const toggleTaskCompletion = (id: string) => {
    const target = tasks.find((t) => t.id === id);
    if (!target) return;
    const nextStatus = target.status === 'Completed' ? 'Pending' : 'Completed';
    const now = new Date().toISOString();
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: nextStatus, updatedAt: now } : t)),
    );
    recordActivity(
      nextStatus === 'Completed' ? 'completed' : 'reopened',
      target.title,
      target.subject,
    );
  };

  const addTask = (payload: TaskFormPayload) => {
    const now = new Date().toISOString();
    const newTask: StudyTask = {
      id: generateUniqueId('task'),
      ...payload,
      createdAt: now,
      updatedAt: now,
    };
    setTasks((prev) => [newTask, ...prev]);
    recordActivity('created', newTask.title, newTask.subject);
  };

  const updateTask = (id: string, updates: TaskFormPayload) => {
    const now = new Date().toISOString();
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...updates, updatedAt: now } : t)),
    );
    recordActivity('updated', updates.title, updates.subject);
  };

  const deleteTask = (id: string) => {
    const target = tasks.find((t) => t.id === id);
    setTasks((prev) => prev.filter((t) => t.id !== id));
    if (target) {
      recordActivity('deleted', target.title, target.subject);
    }
  };

  const addSession = (payload: SessionFormPayload) => {
    const newSession: StudySession = {
      id: generateUniqueId('session'),
      ...payload,
    };
    setSessions((prev) => [...prev, newSession]);
    recordActivity('session_added', newSession.title, newSession.subject);
  };

  const updateSession = (id: string, updates: SessionFormPayload) => {
    setSessions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...updates } : s)),
    );
    recordActivity('session_updated', updates.title, updates.subject);
  };

  const deleteSession = (id: string) => {
    const target = sessions.find((s) => s.id === id);
    setSessions((prev) => prev.filter((s) => s.id !== id));
    if (target) {
      recordActivity('session_deleted', target.title, target.subject);
    }
  };

  const updateSettings = (next: UserSettings) => {
    setSettings(next);
  };

  const clearAllData = () => {
    setTasks([]);
    setSessions([]);
    setActivities([]);
    setSettings(INITIAL_SETTINGS);
    try {
      localStorage.setItem(KEYS.INITIALIZED, 'true');
      localStorage.setItem(KEYS.TASKS, JSON.stringify([]));
      localStorage.setItem(KEYS.SESSIONS, JSON.stringify([]));
      localStorage.setItem(KEYS.ACTIVITY, JSON.stringify([]));
      localStorage.setItem(KEYS.SETTINGS, JSON.stringify(INITIAL_SETTINGS));
    } catch {
      // Ignore storage errors
    }
  };

  const restoreSampleData = () => {
    const seedTasks = buildInitialTasks(todayISO);
    const seedSessions = buildInitialSessions(todayISO);
    const seedActivity = buildInitialActivity();
    setTasks(seedTasks);
    setSessions(seedSessions);
    setActivities(seedActivity);
    setSettings(INITIAL_SETTINGS);
  };

  const openCreateTaskModal = () => {
    setEditingTask(null);
    setTaskModalOpen(true);
  };

  const openEditTaskModal = (task: StudyTask) => {
    setEditingTask(task);
    setTaskModalOpen(true);
  };

  const closeTaskModal = () => {
    setTaskModalOpen(false);
    setEditingTask(null);
  };

  const openCreateSessionModal = (defaultDate?: string) => {
    setEditingSession(null);
    setDefaultSessionDate(defaultDate || todayISO);
    setSessionModalOpen(true);
  };

  const openEditSessionModal = (session: StudySession) => {
    setEditingSession(session);
    setDefaultSessionDate(session.date);
    setSessionModalOpen(true);
  };

  const closeSessionModal = () => {
    setSessionModalOpen(false);
    setEditingSession(null);
  };

  const value: StudyFlowContextValue = {
    activePage,
    setActivePage,
    todayISO,
    tasks,
    sessions,
    settings,
    activities,
    pendingCount,
    completedCount,
    inProgressCount,
    completionRate,
    subjectCount,
    toggleTaskCompletion,
    addTask,
    updateTask,
    deleteTask,
    addSession,
    updateSession,
    deleteSession,
    updateSettings,
    clearAllData,
    restoreSampleData,
    taskModalOpen,
    editingTask,
    openCreateTaskModal,
    openEditTaskModal,
    closeTaskModal,
    sessionModalOpen,
    editingSession,
    defaultSessionDate,
    openCreateSessionModal,
    openEditSessionModal,
    closeSessionModal,
  };

  return (
    <StudyFlowContext.Provider value={value}>
      {children}
    </StudyFlowContext.Provider>
  );
}

export function useStudyFlow() {
  const ctx = useContext(StudyFlowContext);
  if (!ctx) {
    throw new Error('useStudyFlow must be used within a StudyFlowProvider');
  }
  return ctx;
}
