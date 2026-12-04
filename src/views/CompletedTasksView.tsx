import { useMemo, useState } from 'react';
import { CheckCircle2, Pencil, RotateCcw, Trash2 } from 'lucide-react';
import { StatusBadge } from '../components/Badges';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useStudyFlow } from '../context/StudyFlowContext';
import { StudyTask } from '../types';
import { formatShortMonthDay } from '../utils/dateUtils';

export function CompletedTasksView() {
  const {
    tasks,
    completedCount,
    completionRate,
    toggleTaskCompletion,
    openEditTaskModal,
    deleteTask,
    setActivePage,
  } = useStudyFlow();

  const [taskToDelete, setTaskToDelete] = useState<StudyTask | null>(null);

  const completedTasks = useMemo(
    () =>
      tasks
        .filter((t) => t.status === 'Completed')
        .sort((a, b) => b.dueDate.localeCompare(a.dueDate)),
    [tasks],
  );

  return (
    <div className="max-w-[1360px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-page-margin py-gutter-lg lg:py-gutter-xl flex flex-col gap-gutter-lg">
      <header className="flex flex-col gap-1">
        <h1 className="font-headline text-headline-lg text-light-on-surface">
          Completed Tasks
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant">
          {completedCount} {completedCount === 1 ? 'task' : 'tasks'} finished · {completionRate}%
          of your study plan
        </p>
      </header>

      {/* Summary Progress Card */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <h2 className="font-headline text-title-lg text-light-on-surface">
            Weekly Completion Summary
          </h2>
          <span className="font-mono text-mono-sm text-light-primary tabular-nums">
            {completedCount} / {tasks.length} tasks ({completionRate}%)
          </span>
        </div>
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
      </section>

      {/* Completed Task List */}
      {completedTasks.length === 0 ? (
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
          <span className="w-12 h-12 rounded-full bg-light-primary-container text-light-on-primary-container inline-flex items-center justify-center mb-1">
            <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
          </span>
          <h2 className="font-headline text-title-lg text-light-on-surface">
            No completed tasks yet
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
            Check off study tasks on your Dashboard or update a task status in My Tasks to see your
            completed work here.
          </p>
          <button
            type="button"
            onClick={() => setActivePage('tasks')}
            className="mt-2 px-gutter-md py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg cursor-pointer"
          >
            Go to My Tasks
          </button>
        </section>
      ) : (
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
          <ul className="divide-y divide-light-outline-variant">
            {completedTasks.map((task) => (
              <li
                key={task.id}
                className="px-gutter-lg py-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md hover:bg-light-surface-container-low transition-colors duration-state-change"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => toggleTaskCompletion(task.id)}
                    aria-label={`Reopen ${task.title}`}
                    title="Reopen task"
                    className="mt-0.5 text-success hover:opacity-75 transition-opacity cursor-pointer shrink-0"
                  >
                    <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                  </button>
                  <div className="min-w-0">
                    <span className="font-label text-label-sm text-light-primary">
                      {task.subject}
                    </span>
                    <p className="font-title text-title-sm text-light-on-surface">{task.title}</p>
                    {task.desc && (
                      <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                        {task.desc}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-gutter-sm shrink-0">
                  <StatusBadge status="Completed" />
                  <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    {formatShortMonthDay(task.dueDate)}
                  </span>
                  <div className="flex items-center gap-1 ml-1">
                    <button
                      type="button"
                      onClick={() => toggleTaskCompletion(task.id)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span className="font-label text-label-md">Reopen</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditTaskModal(task)}
                      aria-label={`Edit ${task.title}`}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface transition-colors cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setTaskToDelete(task)}
                      aria-label={`Delete ${task.title}`}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded text-light-error hover:bg-light-error-container transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <ConfirmDialog
        open={Boolean(taskToDelete)}
        title="Delete Completed Task"
        message={
          taskToDelete
            ? `Permanently delete "${taskToDelete.title}" from your history? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Task"
        onConfirm={() => {
          if (taskToDelete) {
            deleteTask(taskToDelete.id);
            setTaskToDelete(null);
          }
        }}
        onCancel={() => setTaskToDelete(null)}
      />
    </div>
  );
}
