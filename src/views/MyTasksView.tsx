import { useMemo, useState } from 'react';
import { Inbox, Pencil, Plus, RotateCcw, Search, Trash2 } from 'lucide-react';
import { PriorityBadge, StatusBadge } from '../components/Badges';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useStudyFlow } from '../context/StudyFlowContext';
import { StudyTask, TaskPriority, TaskStatus } from '../types';
import { formatTime12h } from '../utils/dateUtils';

type FilterTab = 'All' | TaskStatus;
type SortOption = 'due-asc' | 'due-desc' | 'priority';

const FILTER_TABS: FilterTab[] = ['All', 'Pending', 'In Progress', 'Completed'];
const PRIORITY_RANK: Record<TaskPriority, number> = { High: 0, Medium: 1, Low: 2 };

export function MyTasksView() {
  const { tasks, openCreateTaskModal, openEditTaskModal, deleteTask } = useStudyFlow();

  const [statusFilter, setStatusFilter] = useState<FilterTab>('All');
  const [subjectFilter, setSubjectFilter] = useState<string>('All');
  const [priorityFilter, setPriorityFilter] = useState<'All' | TaskPriority>('All');
  const [sortBy, setSortBy] = useState<SortOption>('due-asc');
  const [searchQuery, setSearchQuery] = useState('');
  const [taskToDelete, setTaskToDelete] = useState<StudyTask | null>(null);

  const uniqueSubjects = useMemo(() => {
    const set = new Set<string>();
    tasks.forEach((t) => {
      if (t.subject.trim()) set.add(t.subject.trim());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [tasks]);

  const hasActiveFilters =
    statusFilter !== 'All' ||
    subjectFilter !== 'All' ||
    priorityFilter !== 'All' ||
    sortBy !== 'due-asc' ||
    searchQuery.trim() !== '';

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = tasks.filter((t) => {
      const matchStatus = statusFilter === 'All' || t.status === statusFilter;
      const matchSubject = subjectFilter === 'All' || t.subject === subjectFilter;
      const matchPriority = priorityFilter === 'All' || t.priority === priorityFilter;
      const matchQuery =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q) ||
        t.desc.toLowerCase().includes(q);
      return matchStatus && matchSubject && matchPriority && matchQuery;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'due-asc') {
        const dateCmp = a.dueDate.localeCompare(b.dueDate);
        return dateCmp !== 0 ? dateCmp : a.dueTime.localeCompare(b.dueTime);
      }
      if (sortBy === 'due-desc') {
        const dateCmp = b.dueDate.localeCompare(a.dueDate);
        return dateCmp !== 0 ? dateCmp : b.dueTime.localeCompare(a.dueTime);
      }
      const prioCmp = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
      return prioCmp !== 0 ? prioCmp : a.dueDate.localeCompare(b.dueDate);
    });
  }, [tasks, statusFilter, subjectFilter, priorityFilter, sortBy, searchQuery]);

  const resetFilters = () => {
    setSearchQuery('');
    setStatusFilter('All');
    setSubjectFilter('All');
    setPriorityFilter('All');
    setSortBy('due-asc');
  };

  return (
    <div className="max-w-[1360px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-page-margin py-gutter-lg lg:py-gutter-xl flex flex-col gap-gutter-lg">
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-light-on-surface">My Tasks</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Organize assignments, readings, and exam prep across your courses.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateTaskModal}
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-on-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-[18px] h-[18px]" aria-hidden="true" />
          <span className="font-label text-label-lg">Add New Task</span>
        </button>
      </header>

      {/* Filter & Search Bar */}
      <section className="flex flex-col gap-gutter-md bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md">
          <div
            role="tablist"
            aria-label="Filter tasks by status"
            className="flex flex-wrap items-center gap-1.5"
          >
            {FILTER_TABS.map((tab) => {
              const active = statusFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStatusFilter(tab)}
                  className={`px-3 py-1.5 rounded transition-colors duration-state-change cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-light-primary-container text-light-on-primary-container'
                      : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
                  }`}
                >
                  <span className="font-label text-label-md">
                    {tab === 'All' ? 'All Tasks' : tab}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72">
            <Search
              className="w-4 h-4 text-light-outline absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tasks by title or subject..."
              aria-label="Search tasks by title or subject"
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest pl-9 pr-3 py-2 text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
            />
          </div>
        </div>

        <div className="pt-gutter-sm border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <select
              aria-label="Filter by subject"
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5 text-body-sm text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
            >
              <option value="All">All Subjects</option>
              {uniqueSubjects.map((subj) => (
                <option key={subj} value={subj}>
                  {subj}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by priority"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value as 'All' | TaskPriority)}
              className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5 text-body-sm text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
            >
              <option value="All">All Priorities</option>
              <option value="High">High Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="Low">Low Priority</option>
            </select>

            <select
              aria-label="Sort tasks"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5 text-body-sm text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
            >
              <option value="due-asc">Due Date (Earliest)</option>
              <option value="due-desc">Due Date (Latest)</option>
              <option value="priority">Priority (High to Low)</option>
            </select>
          </div>

          <div className="flex items-center gap-gutter-sm">
            <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
              Showing {filteredTasks.length} of {tasks.length}
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="font-label text-label-md">Clear Filters</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Task Cards Grid or Empty State */}
      {filteredTasks.length === 0 ? (
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl text-center flex flex-col items-center justify-center gap-gutter-sm">
          <span className="w-12 h-12 rounded-full bg-light-primary-container text-light-on-primary-container inline-flex items-center justify-center mb-1">
            <Inbox className="w-6 h-6" aria-hidden="true" />
          </span>
          <h2 className="font-headline text-title-lg text-light-on-surface">
            No study tasks found
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
            {tasks.length === 0
              ? 'You have no saved study tasks yet. Create your first task to start organizing your week.'
              : 'No tasks match your current filters or search query. Clear filters or add a new study task.'}
          </p>
          {tasks.length === 0 ? (
            <button
              type="button"
              onClick={openCreateTaskModal}
              className="mt-2 px-gutter-md py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-on-primary-container cursor-pointer transition-colors duration-state-change"
            >
              <span className="font-label text-label-lg">Add New Task</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={resetFilters}
              className="mt-2 px-gutter-md py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low cursor-pointer transition-colors duration-state-change"
            >
              <span className="font-label text-label-lg">Clear Filters</span>
            </button>
          )}
        </section>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md items-stretch">
          {filteredTasks.map((task) => (
            <article
              key={task.id}
              className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md hover:border-light-outline transition-colors duration-state-change"
            >
              <div className="flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-label-sm text-light-primary truncate">
                    {task.subject}
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <PriorityBadge priority={task.priority} />
                    <StatusBadge status={task.status} />
                  </div>
                </div>
                <h2 className="font-headline text-title-lg text-light-on-surface">{task.title}</h2>
                <p className="font-body text-body-md text-light-on-surface-variant">{task.desc}</p>
              </div>

              <footer className="flex items-center justify-between pt-gutter-sm border-t border-light-outline-variant">
                <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  Due {task.dueDate} · {formatTime12h(task.dueTime)}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEditTaskModal(task)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface transition-colors duration-state-change cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="font-label text-label-md">Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTaskToDelete(task)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-light-error hover:bg-light-error-container transition-colors duration-state-change cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="font-label text-label-md">Delete</span>
                  </button>
                </div>
              </footer>
            </article>
          ))}
        </section>
      )}

      <ConfirmDialog
        open={Boolean(taskToDelete)}
        title="Delete Study Task"
        message={
          taskToDelete
            ? `Are you sure you want to permanently delete "${taskToDelete.title}"? This action cannot be undone.`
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
