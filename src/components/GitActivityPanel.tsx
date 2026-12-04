import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  FolderGit2,
  GitBranch,
  GitCommitHorizontal,
  GitMerge,
  Plus,
} from 'lucide-react';
import { formatShortMonthDay, generateUniqueId, getLocalTodayISO } from '../utils/dateUtils';

export type GitActivityType = 'clone' | 'branch' | 'commit' | 'merge';
export type GitStepStatus = 'Completed' | 'Pending';

export interface GitWorkflowActivity {
  id: string;
  type: GitActivityType;
  title: string;
  description: string;
  branch: string;
  date: string;
  status: GitStepStatus;
}

const GIT_STORAGE_KEY = 'studyflow_git_activity_v1';
const PROJECT_NAME = 'StudyFlow';
const CURRENT_VERSION = 'v1.0.0';

function buildInitialGitActivities(): GitWorkflowActivity[] {
  const today = getLocalTodayISO();
  return [
    {
      id: 'git_seed_1',
      type: 'clone',
      title: 'Repository Cloned',
      description: 'Initialized local workspace from remote StudyFlow repository.',
      branch: 'main',
      date: today,
      status: 'Completed',
    },
    {
      id: 'git_seed_2',
      type: 'branch',
      title: 'Feature Branch Created',
      description: 'Branched off main to isolate the Git Activity Panel implementation.',
      branch: 'feature/git-activity-panel',
      date: today,
      status: 'Completed',
    },
    {
      id: 'git_seed_3',
      type: 'commit',
      title: 'Changes Committed',
      description: 'Staged and committed Git Activity Panel UI and Dashboard integration.',
      branch: 'feature/git-activity-panel',
      date: today,
      status: 'Completed',
    },
    {
      id: 'git_seed_4',
      type: 'merge',
      title: 'Changes Merged',
      description: 'Merged verified feature branch updates back into main.',
      branch: 'main',
      date: today,
      status: 'Pending',
    },
  ];
}

function loadGitActivities(): GitWorkflowActivity[] {
  try {
    const raw = localStorage.getItem(GIT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as GitWorkflowActivity[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fallback to initial Git workflow milestones
  }
  return buildInitialGitActivities();
}

function ActivityIcon({ type }: { type: GitActivityType }) {
  if (type === 'clone') {
    return <FolderGit2 className="w-4 h-4" aria-hidden="true" />;
  }
  if (type === 'branch') {
    return <GitBranch className="w-4 h-4" aria-hidden="true" />;
  }
  if (type === 'merge') {
    return <GitMerge className="w-4 h-4" aria-hidden="true" />;
  }
  return <GitCommitHorizontal className="w-4 h-4" aria-hidden="true" />;
}

export function GitActivityPanel() {
  const [activities, setActivities] = useState<GitWorkflowActivity[]>(() => loadGitActivities());
  const [statusFilter, setStatusFilter] = useState<'All' | GitStepStatus>('All');
  const [showAddForm, setShowAddForm] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newBranch, setNewBranch] = useState('feature/git-activity-panel');
  const [newType, setNewType] = useState<GitActivityType>('commit');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(GIT_STORAGE_KEY, JSON.stringify(activities));
    } catch {
      // Ignore storage quota errors
    }
  }, [activities]);

  const completedCount = useMemo(
    () => activities.filter((item) => item.status === 'Completed').length,
    [activities],
  );

  const filteredActivities = useMemo(() => {
    if (statusFilter === 'All') return activities;
    return activities.filter((item) => item.status === statusFilter);
  }, [activities, statusFilter]);

  const toggleStatus = (id: string) => {
    setActivities((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, status: item.status === 'Completed' ? 'Pending' : 'Completed' }
          : item,
      ),
    );
  };

  const handleAddActivity = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = newTitle.trim();
    const cleanBranch = newBranch.trim() || 'main';
    if (!cleanTitle) {
      setFormError('Please enter an activity title.');
      return;
    }

    const entry: GitWorkflowActivity = {
      id: generateUniqueId('git'),
      type: newType,
      title: cleanTitle,
      description: newDesc.trim() || 'Logged manual Git workflow step.',
      branch: cleanBranch,
      date: getLocalTodayISO(),
      status: 'Completed',
    };

    setActivities((prev) => [...prev, entry]);
    setNewTitle('');
    setNewDesc('');
    setFormError(null);
    setShowAddForm(false);
  };

  return (
    <section
      aria-label="Git Activity Panel"
      className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden"
    >
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md px-gutter-lg py-gutter-md border-b border-light-outline-variant">
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          <span className="w-9 h-9 rounded bg-light-primary-container text-light-on-primary-container inline-flex items-center justify-center shrink-0">
            <FolderGit2 className="w-[18px] h-[18px]" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Git Activity Panel
              </h2>
              <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                {PROJECT_NAME} · {CURRENT_VERSION}
              </span>
            </div>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Version control workflow log · {completedCount} of {activities.length} steps completed
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
          <div
            role="tablist"
            aria-label="Filter Git activities"
            className="inline-flex items-center gap-1 p-1 rounded bg-light-surface-container-low border border-light-outline-variant"
          >
            {(['All', 'Completed', 'Pending'] as const).map((tab) => {
              const active = statusFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStatusFilter(tab)}
                  className={`px-2.5 py-1 rounded text-label-md font-label transition-colors duration-state-change cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-light-surface-container-lowest text-light-on-primary-container shadow-xs'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              setShowAddForm((prev) => !prev);
              setFormError(null);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-state-change cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span className="font-label text-label-md">
              {showAddForm ? 'Cancel' : 'Log Step'}
            </span>
          </button>
        </div>
      </header>

      {/* Optional Log Step Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddActivity}
          noValidate
          className="px-gutter-lg py-gutter-md bg-light-surface-container-low border-b border-light-outline-variant flex flex-col gap-gutter-sm"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Activity
              </span>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => {
                  setNewTitle(e.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder="e.g. Hotfix Committed"
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5 text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Branch
              </span>
              <input
                type="text"
                value={newBranch}
                onChange={(e) => setNewBranch(e.target.value)}
                placeholder="main"
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5 font-mono text-mono-sm text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Event Type
              </span>
              <select
                value={newType}
                onChange={(e) => setNewType(e.target.value as GitActivityType)}
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5 text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
              >
                <option value="clone">Repository Cloned</option>
                <option value="branch">Branch Created</option>
                <option value="commit">Changes Committed</option>
                <option value="merge">Changes Merged</option>
              </select>
            </label>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
            <input
              type="text"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Short summary of the Git step..."
              aria-label="Activity summary"
              className="flex-1 rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5 text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
            />
            <button
              type="submit"
              className="px-gutter-md py-1.5 rounded bg-light-primary text-light-on-primary hover:bg-light-on-primary-container transition-colors duration-state-change cursor-pointer whitespace-nowrap shrink-0"
            >
              <span className="font-label text-label-md">Add Activity</span>
            </button>
          </div>
          {formError && <p className="font-body text-body-sm text-light-error">{formError}</p>}
        </form>
      )}

      {/* Activity List */}
      {filteredActivities.length === 0 ? (
        <div className="p-gutter-lg text-center">
          <p className="font-body text-body-md text-light-on-surface-variant">
            No Git workflow activities match the selected filter.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-light-outline-variant">
          {filteredActivities.map((item) => {
            const isCompleted = item.status === 'Completed';
            return (
              <li
                key={item.id}
                className="px-gutter-lg py-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md hover:bg-light-surface-container-low transition-colors duration-state-change"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <span
                    className={`w-8 h-8 rounded inline-flex items-center justify-center shrink-0 mt-0.5 ${
                      isCompleted
                        ? 'bg-light-primary-container text-light-on-primary-container'
                        : 'bg-light-surface-container-high text-light-on-surface-variant'
                    }`}
                  >
                    <ActivityIcon type={item.type} />
                  </span>

                  <div className="min-w-0 flex flex-col gap-0.5">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <p className="font-title text-title-sm text-light-on-surface">{item.title}</p>
                      <span className="font-mono text-mono-sm text-light-primary">
                        {item.branch}
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {item.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-gutter-md shrink-0">
                  <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    {formatShortMonthDay(item.date)}
                  </span>

                  <button
                    type="button"
                    onClick={() => toggleStatus(item.id)}
                    aria-label={`Toggle ${item.title} status (currently ${item.status})`}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border transition-colors duration-state-change cursor-pointer whitespace-nowrap shrink-0 ${
                      isCompleted
                        ? 'bg-success-container border-transparent text-on-success-container'
                        : 'bg-warning-container border-transparent text-on-warning-container'
                    }`}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span className="font-label text-label-sm">{item.status}</span>
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
