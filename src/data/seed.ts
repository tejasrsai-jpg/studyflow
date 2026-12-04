import { ActivityEntry, StudySession, StudyTask, UserSettings } from '../types';
import { addDaysISO, getLocalTodayISO } from '../utils/dateUtils';

export function buildInitialTasks(todayISO: string = getLocalTodayISO()): StudyTask[] {
  const now = new Date().toISOString();
  const mondayOffset = (() => {
    const d = new Date(`${todayISO}T12:00:00`).getDay();
    return d === 0 ? -6 : 1 - d;
  })();

  const day = (weekIndex: number) => addDaysISO(todayISO, mondayOffset + weekIndex);

  return [
    {
      id: 'task_seed_1',
      title: "Implement Dijkstra's shortest path lab",
      subject: 'CS 320 · Algorithms',
      desc: 'Complete priority-queue implementation and run benchmark tests.',
      dueDate: todayISO,
      dueTime: '10:30',
      priority: 'High',
      status: 'In Progress',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'task_seed_2',
      title: 'Problem Set 4: Eigenvalues & diagonalization',
      subject: 'MATH 240 · Linear Algebra',
      desc: 'Solve exercises 1–8 and verify orthogonal matrix proofs.',
      dueDate: todayISO,
      dueTime: '14:00',
      priority: 'High',
      status: 'Pending',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'task_seed_3',
      title: 'Review titration lab safety & procedure',
      subject: 'CHEM 202 · Organic Chemistry',
      desc: 'Read pre-lab handout and prepare reagent calculation table.',
      dueDate: todayISO,
      dueTime: '16:30',
      priority: 'Medium',
      status: 'Completed',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'task_seed_4',
      title: 'Annotate primary sources on 1920s economics',
      subject: 'HIST 215 · Modern History',
      desc: 'Highlight key policy arguments in the three assigned excerpts.',
      dueDate: todayISO,
      dueTime: '18:00',
      priority: 'Low',
      status: 'Pending',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'task_seed_5',
      title: 'Read Chapter 7: Working memory models',
      subject: 'PSYC 101 · Cognitive Psych',
      desc: 'Summarize Baddeley model diagram for Monday discussion.',
      dueDate: day(6),
      dueTime: '16:00',
      priority: 'Medium',
      status: 'In Progress',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'task_seed_6',
      title: 'Review lecture 12 dynamic programming slides',
      subject: 'CS 320 · Algorithms',
      desc: 'Rework knapsack and edit distance recurrence relations.',
      dueDate: day(3),
      dueTime: '15:00',
      priority: 'Medium',
      status: 'Completed',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'task_seed_7',
      title: 'Flashcard Deck 6: Sensory memory & attention',
      subject: 'PSYC 101 · Cognitive Psych',
      desc: 'Complete spaced-repetition review of selective attention studies.',
      dueDate: day(2),
      dueTime: '16:30',
      priority: 'Medium',
      status: 'Completed',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'task_seed_8',
      title: 'Draft comparative essay outline & thesis',
      subject: 'HIST 215 · Modern History',
      desc: 'Structure argument comparing postwar industrial policies.',
      dueDate: day(2),
      dueTime: '13:30',
      priority: 'Medium',
      status: 'Completed',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'task_seed_9',
      title: 'Summarize vector spaces & basis theorems',
      subject: 'MATH 240 · Linear Algebra',
      desc: 'Consolidate rank-nullity proofs and spanning set examples.',
      dueDate: day(0),
      dueTime: '14:00',
      priority: 'Medium',
      status: 'Completed',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'task_seed_10',
      title: 'Graph traversal BFS & DFS practice set',
      subject: 'CS 320 · Algorithms',
      desc: 'Trace topological sort and connected component runtimes.',
      dueDate: day(0),
      dueTime: '09:00',
      priority: 'High',
      status: 'Completed',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'task_seed_11',
      title: 'Algorithms Seminar Prep',
      subject: 'CS 320 · Algorithms',
      desc: 'Prepare two discussion questions on amortized analysis.',
      dueDate: day(5),
      dueTime: '09:30',
      priority: 'High',
      status: 'In Progress',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'task_seed_12',
      title: 'Linear Algebra Mock Quiz',
      subject: 'MATH 240 · Linear Algebra',
      desc: 'Timed 45-minute practice quiz covering determinants and eigenvalues.',
      dueDate: day(6),
      dueTime: '14:00',
      priority: 'High',
      status: 'Pending',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'task_seed_13',
      title: 'Reaction mechanisms practice worksheet',
      subject: 'CHEM 202 · Organic Chemistry',
      desc: 'Draw arrow-pushing steps for nucleophilic substitution problems.',
      dueDate: day(5),
      dueTime: '11:00',
      priority: 'Medium',
      status: 'Pending',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'task_seed_14',
      title: 'Cognitive bias lab report outline',
      subject: 'PSYC 101 · Cognitive Psych',
      desc: 'Draft methods and hypothesis section from seminar notes.',
      dueDate: day(6),
      dueTime: '17:00',
      priority: 'Low',
      status: 'Pending',
      createdAt: now,
      updatedAt: now,
    },
  ];
}

export function buildInitialSessions(todayISO: string = getLocalTodayISO()): StudySession[] {
  const mondayOffset = (() => {
    const d = new Date(`${todayISO}T12:00:00`).getDay();
    return d === 0 ? -6 : 1 - d;
  })();
  const day = (weekIndex: number) => addDaysISO(todayISO, mondayOffset + weekIndex);

  return [
    {
      id: 'session_seed_1',
      date: day(0),
      subject: 'CS 320',
      title: 'Graph Traversal Review',
      startTime: '09:00',
      endTime: '10:30',
    },
    {
      id: 'session_seed_2',
      date: day(0),
      subject: 'MATH 240',
      title: 'Vector Spaces Notes',
      startTime: '14:00',
      endTime: '15:30',
    },
    {
      id: 'session_seed_3',
      date: day(1),
      subject: 'CHEM 202',
      title: 'Reaction Mechanisms',
      startTime: '11:00',
      endTime: '12:30',
    },
    {
      id: 'session_seed_4',
      date: day(2),
      subject: 'HIST 215',
      title: 'Essay Outline Draft',
      startTime: '13:30',
      endTime: '15:00',
    },
    {
      id: 'session_seed_5',
      date: day(2),
      subject: 'PSYC 101',
      title: 'Flashcard Deck 6',
      startTime: '16:30',
      endTime: '17:30',
    },
    {
      id: 'session_seed_6',
      date: day(3),
      subject: 'CS 320',
      title: 'Dynamic Programming',
      startTime: '15:00',
      endTime: '16:30',
    },
    {
      id: 'session_seed_7',
      date: todayISO,
      subject: 'CS 320',
      title: "Dijkstra's Lab",
      startTime: '10:30',
      endTime: '12:00',
      highlighted: true,
    },
    {
      id: 'session_seed_8',
      date: todayISO,
      subject: 'MATH 240',
      title: 'Problem Set 4',
      startTime: '14:00',
      endTime: '15:30',
    },
    {
      id: 'session_seed_9',
      date: day(5),
      subject: 'CS 320',
      title: 'Seminar Prep',
      startTime: '09:30',
      endTime: '11:00',
    },
    {
      id: 'session_seed_10',
      date: day(6),
      subject: 'MATH 240',
      title: 'Mock Quiz Review',
      startTime: '14:00',
      endTime: '15:30',
    },
  ];
}

export const INITIAL_SETTINGS: UserSettings = {
  fullName: 'Maya Lin',
  program: 'Computer Science · Fall 2026',
  weeklyTarget: 80,
  weekStartsOn: 'Monday',
  dailyDigest: true,
  highPriorityAlerts: true,
};

export function buildInitialActivity(): ActivityEntry[] {
  const now = Date.now();
  return [
    {
      id: 'act_seed_1',
      action: 'completed',
      label: 'Review titration lab safety & procedure',
      subject: 'CHEM 202 · Organic Chemistry',
      timestamp: new Date(now - 35 * 60 * 1000).toISOString(),
    },
    {
      id: 'act_seed_2',
      action: 'updated',
      label: "Implement Dijkstra's shortest path lab",
      subject: 'CS 320 · Algorithms',
      timestamp: new Date(now - 2 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'act_seed_3',
      action: 'completed',
      label: 'Review lecture 12 dynamic programming slides',
      subject: 'CS 320 · Algorithms',
      timestamp: new Date(now - 18 * 60 * 60 * 1000).toISOString(),
    },
  ];
}
