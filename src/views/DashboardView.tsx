import { useMemo } from 'react';
import {
  Activity,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock,
  Pencil,
  Plus,
  TrendingUp,
} from 'lucide-react';
import { PriorityBadge } from '../components/Badges';
import { GitActivityPanel } from '../components/GitActivityPanel';
import { useStudyFlow } from '../context/StudyFlowContext';
import {
  formatLongDate,
  formatRelativeTime,
  formatShortMonthDay,
  formatTime12h,
  formatWeekdayShortDate,
  getWeekDaysForDate,
} from '../utils/dateUtils';

const ACTION_LABELS: Record<string, string> = {
  created: 'Created task',
  updated: 'Updated task',
  completed: 'Completed task',
  reopened: 'Reopened task',
  deleted: 'Deleted task',
  session_added: 'Scheduled session',
  session_updated: 'Updated session',
  session_deleted: 'Removed session',
};

export function DashboardView() {
  const {
    todayISO,
    tasks,
    sessions,
    settings,
    activities,
    completedCount,
    pendingCount,
    inProgressCount,
    completionRate,
    subjectCount,
    toggleTaskCompletion,
    openCreateTaskModal,
    openEditTaskModal,
    setActivePage,
  } = useStudyFlow();

  const todayTasks = useMemo(
    () =>
      tasks
        .filter((t) => t.dueDate === todayISO)
        .sort((a, b) => a.dueTime.localeCompare(b.dueTime)),
    [tasks, todayISO],
  );

  const weekDays = useMemo(
    () => getWeekDaysForDate(todayISO, settings.weekStartsOn),
    [todayISO, settings.weekStartsOn],
  );

  const weeklyStats = useMemo(() => {
    const weekISOSet = new Set(weekDays.map((d) => d.iso));
    const weekTasks = tasks.filter((t) => weekISOSet.has(t.dueDate));
    const weekCompleted = weekTasks.filter((t) => t.status === 'Completed').length;
    return {
      total: weekTasks.length,
      completed: weekCompleted,
    };
  }, [tasks, weekDays]);

  const weeklyBars = useMemo(() => {
    return weekDays.map((day) => {
      const dayTasks = tasks.filter((t) => t.dueDate === day.iso);
      const daySessions = sessions.filter((s) => s.date === day.iso);
      const totalItems = Math.max(dayTasks.length, daySessions.length, 1);
      const doneItems = dayTasks.filter((t) => t.status === 'Completed').length;

      const plannedPx = Math.min(80, Math.max(24, totalItems * 22));
      const ratio = dayTasks.length > 0 ? doneItems / dayTasks.length : 0;
      const fillPx = day.iso > todayISO ? 0 : Math.round(plannedPx * ratio);

      return {
        iso: day.iso,
        letter: day.dayLetter,
        isToday: day.isToday,
        isFuture: day.iso > todayISO,
        doneCount: doneItems,
        totalCount: dayTasks.length,
        plannedPx,
        fillPx,
      };
    });
  }, [weekDays, tasks, sessions, todayISO]);

  const subjectDistribution = useMemo(() => {
    const map = new Map<string, { subject: string; total: number; completed: number }>();
    tasks.forEach((task) => {
      const code = task.subject.split('·')[0].trim() || task.subject;
      const existing = map.get(code) || { subject: code, total: 0, completed: 0 };
      existing.total += 1;
      if (task.status === 'Completed') existing.completed += 1;
      map.set(code, existing);
    });
    return Array.from(map.values()).sort((a, b) => b.total - a.total);
  }, [tasks]);

  const upcomingDeadlines = useMemo(
    () =>
      tasks
        .filter((t) => t.status !== 'Completed' && t.dueDate >= todayISO)
        .sort((a, b) => {
          const dateCmp = a.dueDate.localeCompare(b.dueDate);
          return dateCmp !== 0 ? dateCmp : a.dueTime.localeCompare(b.dueTime);
        })
        .slice(0, 4),
    [tasks, todayISO],
  );

  const upcomingSessions = useMemo(
    () =>
      sessions
        .filter((s) => s.date > todayISO)
        .sort((a, b) => {
          const dateCmp = a.date.localeCompare(b.date);
          return dateCmp !== 0 ? dateCmp : a.startTime.localeCompare(b.startTime);
        })
        .slice(0, 2),
    [sessions, todayISO],
  );

  const targetCount = Math.ceil((settings.weeklyTarget / 100) * tasks.length);
  const remainingToGoal = Math.max(0, targetCount - completedCount);

  return (
    <div className="max-w-[1360px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-page-margin py-gutter-lg lg:py-gutter-xl flex flex-col gap-gutter-xl">
      {/* Header Row */}
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-display-md-mobile lg:text-display-md text-light-on-surface">
            Welcome back!
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {formatLongDate(todayISO)} · {todayTasks.length} study{' '}
            {todayTasks.length === 1 ? 'task' : 'tasks'} scheduled today
          </p>
        </div>
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={openCreateTaskModal}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-on-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-[18px] h-[18px]" aria-hidden="true" />
            <span className="font-label text-label-lg">Add New Task</span>
          </button>
        </div>
      </header>

      {/* Overview KPI Cards */}
      <section
        aria-label="Task overview"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md items-stretch"
      >
        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-label text-label-md text-light-on-surface-variant">Total Tasks</h2>
            <span className="w-8 h-8 rounded bg-light-primary-container text-light-on-primary-container inline-flex items-center justify-center">
              <ClipboardList className="w-[18px] h-[18px]" aria-hidden="true" />
            </span>
          </header>
          <div className="flex items-baseline justify-between gap-gutter-sm">
            <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
              {tasks.length}
            </p>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Across {subjectCount} {subjectCount === 1 ? 'subject' : 'subjects'}
            </span>
          </div>
        </article>

        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-label text-label-md text-light-on-surface-variant">
              Completed Tasks
            </h2>
            <span className="w-8 h-8 rounded bg-success-container text-on-success-container inline-flex items-center justify-center">
              <CheckCircle2 className="w-[18px] h-[18px]" aria-hidden="true" />
            </span>
          </header>
          <div className="flex items-baseline justify-between gap-gutter-sm">
            <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
              {completedCount}
            </p>
            <span className="font-body text-body-sm text-on-success-container">
              {weeklyStats.completed} this week
            </span>
          </div>
        </article>

        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-label text-label-md text-light-on-surface-variant">Pending Tasks</h2>
            <span className="w-8 h-8 rounded bg-warning-container text-on-warning-container inline-flex items-center justify-center">
              <Clock className="w-[18px] h-[18px]" aria-hidden="true" />
            </span>
          </header>
          <div className="flex items-baseline justify-between gap-gutter-sm">
            <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
              {pendingCount}
            </p>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              {inProgressCount} in progress
            </span>
          </div>
        </article>

        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-label text-label-md text-light-on-surface-variant">
              Completion Rate
            </h2>
            <span className="w-8 h-8 rounded bg-light-primary-container text-light-on-primary-container inline-flex items-center justify-center">
              <TrendingUp className="w-[18px] h-[18px]" aria-hidden="true" />
            </span>
          </header>
          <div className="flex items-baseline justify-between gap-gutter-sm">
            <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
              {completionRate}%
            </p>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Target: {settings.weeklyTarget}%
            </span>
          </div>
        </article>
      </section>

      {/* Main Grid: Today's Study Plan + Progress & Mini Schedule */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg items-start">
        {/* Today's Study Plan (8 cols) */}
        <section className="xl:col-span-8 bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
          <header className="flex flex-wrap items-center justify-between gap-gutter-sm px-gutter-lg py-gutter-md border-b border-light-outline-variant">
            <div className="flex flex-col">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Today&apos;s Study Plan
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Check off tasks as you complete them.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActivePage('tasks')}
              className="inline-flex items-center gap-1 text-light-primary hover:underline cursor-pointer whitespace-nowrap shrink-0"
            >
              <span className="font-label text-label-md">View all tasks</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </header>

          {todayTasks.length === 0 ? (
            <div className="p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
              <p className="font-title text-title-sm text-light-on-surface">
                No study tasks scheduled for today
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Add a task due today or manage your backlog in My Tasks.
              </p>
              <button
                type="button"
                onClick={openCreateTaskModal}
                className="mt-1 px-gutter-md py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md cursor-pointer"
              >
                Add New Task
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-light-outline-variant">
              {todayTasks.map((task) => {
                const done = task.status === 'Completed';
                return (
                  <li
                    key={task.id}
                    className="px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-md hover:bg-light-surface-container-low transition-colors duration-state-change"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <input
                        type="checkbox"
                        checked={done}
                        onChange={() => toggleTaskCompletion(task.id)}
                        aria-label={`Mark ${task.title} as completed`}
                        className="w-4 h-4 rounded border-light-outline text-light-primary focus:ring-light-primary cursor-pointer shrink-0 accent-[#55448E]"
                      />
                      <div className="min-w-0 flex flex-col gap-0.5">
                        <span className="font-label text-label-sm text-light-primary">
                          {task.subject}
                        </span>
                        <p
                          className={`font-title text-title-sm ${
                            done
                              ? 'line-through text-light-on-surface-variant'
                              : 'text-light-on-surface'
                          }`}
                        >
                          {task.title}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-gutter-sm sm:gap-gutter-md shrink-0">
                      <PriorityBadge priority={task.priority} />
                      <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums hidden sm:inline">
                        {formatTime12h(task.dueTime)}
                      </span>
                      <button
                        type="button"
                        onClick={() => openEditTaskModal(task)}
                        aria-label={`Edit ${task.title}`}
                        className="p-1.5 rounded text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Right Column: Weekly Progress & Upcoming Schedule (4 cols) */}
        <div className="xl:col-span-4 flex flex-col gap-gutter-lg">
          {/* Progress Section */}
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Weekly Progress
              </h2>
              <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                {completionRate}%
              </span>
            </header>

            <div className="flex flex-col gap-2">
              <div
                className="w-full h-2.5 rounded-full bg-light-surface-container-high overflow-hidden"
                role="progressbar"
                aria-valuenow={completionRate}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className="h-full rounded-full bg-light-primary transition-all duration-surface-enter"
                  style={{ width: `${completionRate}%` }}
                />
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {tasks.length === 0
                  ? 'No tasks added yet. Create a task to track progress.'
                  : `${completedCount} of ${tasks.length} tasks completed (${pendingCount} pending). ${
                      remainingToGoal === 0
                        ? 'Target reached.'
                        : `${remainingToGoal} more to hit ${settings.weeklyTarget}%.`
                    }`}
              </p>
            </div>

            <div className="grid grid-cols-7 gap-1.5 pt-gutter-sm border-t border-light-outline-variant items-end h-28">
              {weeklyBars.map((bar) => (
                <div
                  key={bar.iso}
                  title={`${bar.doneCount}/${bar.totalCount} completed`}
                  className="flex flex-col items-center gap-1 h-full justify-end"
                >
                  <div
                    className={`w-full max-w-[20px] rounded-sm flex items-end overflow-hidden ${
                      bar.isFuture
                        ? 'bg-light-surface-container-high'
                        : 'bg-light-primary-container'
                    }`}
                    style={{ height: `${bar.plannedPx}px` }}
                  >
                    {!bar.isFuture && bar.fillPx > 0 && (
                      <div
                        className="w-full bg-light-primary rounded-sm transition-all duration-surface-enter"
                        style={{ height: `${bar.fillPx}px` }}
                      />
                    )}
                  </div>
                  <span
                    className={`font-label text-label-sm ${
                      bar.isToday
                        ? 'text-light-primary font-semibold'
                        : 'text-light-on-surface-variant'
                    }`}
                  >
                    {bar.letter}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Upcoming Schedule Card */}
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between">
              <h2 className="font-headline text-title-lg text-light-on-surface">
                Upcoming Schedule
              </h2>
              <button
                type="button"
                onClick={() => setActivePage('schedule')}
                className="text-light-primary hover:underline cursor-pointer whitespace-nowrap shrink-0"
              >
                <span className="font-label text-label-md">Full week</span>
              </button>
            </header>

            {upcomingSessions.length === 0 ? (
              <p className="font-body text-body-sm text-light-on-surface-variant">
                No upcoming study sessions scheduled later this week.
              </p>
            ) : (
              <div className="flex flex-col gap-gutter-sm">
                {upcomingSessions.map((session) => (
                  <div
                    key={session.id}
                    className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-gutter-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-title text-title-sm text-light-on-surface truncate">
                        {session.title}
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {formatWeekdayShortDate(session.date)} · {session.subject}
                      </p>
                    </div>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums shrink-0">
                      {formatTime12h(session.startTime)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Bottom Row: Subject-Wise Progress, Upcoming Deadlines & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-stretch">
        {/* Subject-wise Distribution & Progress */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-headline text-title-lg text-light-on-surface">
              Subject Progress
            </h2>
            <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
              {completedCount} completed · {pendingCount} pending
            </span>
          </header>

          {tasks.length > 0 && (
            <div className="flex flex-col gap-1.5 pb-gutter-sm border-b border-light-outline-variant">
              <div className="w-full h-2.5 rounded-full bg-warning-container overflow-hidden flex">
                <div
                  className="h-full bg-success transition-all duration-surface-enter"
                  style={{ width: `${completionRate}%` }}
                  aria-label={`${completionRate}% completed`}
                />
              </div>
              <div className="flex items-center justify-between font-body text-body-sm text-light-on-surface-variant tabular-nums">
                <span>Completed ({completedCount})</span>
                <span>Pending ({pendingCount})</span>
              </div>
            </div>
          )}

          {subjectDistribution.length === 0 ? (
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Add tasks with course subjects to see completion breakdown by subject.
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {subjectDistribution.map((item) => {
                const pct = item.total > 0 ? Math.round((item.completed / item.total) * 100) : 0;
                return (
                  <div key={item.subject} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-label text-label-md text-light-on-surface truncate">
                        {item.subject}
                      </span>
                      <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums shrink-0">
                        {item.completed}/{item.total} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-light-surface-container-high overflow-hidden">
                      <div
                        className="h-full rounded-full bg-light-primary transition-all duration-surface-enter"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Upcoming Deadlines */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-headline text-title-lg text-light-on-surface">
              Upcoming Deadlines
            </h2>
            <CalendarClock className="w-[18px] h-[18px] text-light-on-surface-variant" aria-hidden="true" />
          </header>

          {upcomingDeadlines.length === 0 ? (
            <p className="font-body text-body-sm text-light-on-surface-variant">
              All upcoming deadlines are cleared.
            </p>
          ) : (
            <ul className="flex flex-col divide-y divide-light-outline-variant">
              {upcomingDeadlines.map((task) => (
                <li key={task.id} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-gutter-sm">
                  <button
                    type="button"
                    onClick={() => openEditTaskModal(task)}
                    className="min-w-0 text-left hover:text-light-primary transition-colors cursor-pointer"
                  >
                    <p className="font-title text-title-sm text-light-on-surface truncate">
                      {task.title}
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                      {task.subject}
                    </p>
                  </button>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                      {formatShortMonthDay(task.dueDate)}
                    </span>
                    <PriorityBadge priority={task.priority} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Recent Activity */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-headline text-title-lg text-light-on-surface">
              Recent Activity
            </h2>
            <Activity className="w-[18px] h-[18px] text-light-on-surface-variant" aria-hidden="true" />
          </header>

          {activities.length === 0 ? (
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Activity will appear here as you create, edit, and complete tasks.
            </p>
          ) : (
            <ul className="flex flex-col divide-y divide-light-outline-variant">
              {activities.slice(0, 5).map((entry) => (
                <li key={entry.id} className="py-2.5 first:pt-0 last:pb-0 flex items-start justify-between gap-gutter-sm">
                  <div className="min-w-0">
                    <p className="font-label text-label-sm text-light-primary">
                      {ACTION_LABELS[entry.action] || 'Activity'}
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface truncate">
                      {entry.label}
                    </p>
                  </div>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums shrink-0">
                    {formatRelativeTime(entry.timestamp)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Git Version Control Activity Panel */}
      <GitActivityPanel />
    </div>
  );
}
