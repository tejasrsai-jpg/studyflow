import React, { useEffect, useState } from 'react';
import { RotateCcw, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useStudyFlow } from '../context/StudyFlowContext';

export function SettingsView() {
  const {
    settings,
    tasks,
    sessions,
    activities,
    updateSettings,
    clearAllData,
    restoreSampleData,
  } = useStudyFlow();

  const [fullName, setFullName] = useState(settings.fullName);
  const [program, setProgram] = useState(settings.program);
  const [weeklyTarget, setWeeklyTarget] = useState(settings.weeklyTarget);
  const [weekStartsOn, setWeekStartsOn] = useState<'Monday' | 'Sunday'>(settings.weekStartsOn);
  const [dailyDigest, setDailyDigest] = useState(settings.dailyDigest);
  const [highPriorityAlerts, setHighPriorityAlerts] = useState(settings.highPriorityAlerts);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const [clearDialogOpen, setClearDialogOpen] = useState(false);

  useEffect(() => {
    setFullName(settings.fullName);
    setProgram(settings.program);
    setWeeklyTarget(settings.weeklyTarget);
    setWeekStartsOn(settings.weekStartsOn);
    setDailyDigest(settings.dailyDigest);
    setHighPriorityAlerts(settings.highPriorityAlerts);
  }, [settings]);

  const showNotice = (msg: string) => {
    setSavedMessage(msg);
    window.setTimeout(() => setSavedMessage(null), 2800);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      fullName: fullName.trim() || 'Maya Lin',
      program: program.trim() || 'Computer Science · Fall 2026',
      weeklyTarget,
      weekStartsOn,
      dailyDigest,
      highPriorityAlerts,
    });
    showNotice('Preferences saved.');
  };

  return (
    <div className="max-w-4xl mx-auto px-gutter-md sm:px-gutter-lg lg:px-page-margin py-gutter-lg lg:py-gutter-xl flex flex-col gap-gutter-lg">
      <header className="flex flex-col gap-1">
        <h1 className="font-headline text-headline-lg text-light-on-surface">Settings</h1>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Manage your academic profile, study goals, and local application data.
        </p>
      </header>

      <form onSubmit={handleSave} className="flex flex-col gap-gutter-lg">
        {/* Profile Card */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <h2 className="font-headline text-title-lg text-light-on-surface">Student Profile</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Full Name</span>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Major / Program</span>
              <input
                type="text"
                value={program}
                onChange={(e) => setProgram(e.target.value)}
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
              />
            </label>
          </div>
        </section>

        {/* Study Preferences Card */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <h2 className="font-headline text-title-lg text-light-on-surface">Study Preferences</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">
                Weekly Completion Target
              </span>
              <select
                value={weeklyTarget}
                onChange={(e) => setWeeklyTarget(Number(e.target.value))}
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
              >
                <option value={75}>75% of planned tasks</option>
                <option value={80}>80% of planned tasks</option>
                <option value={90}>90% of planned tasks</option>
              </select>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Week Starts On</span>
              <select
                value={weekStartsOn}
                onChange={(e) => setWeekStartsOn(e.target.value as 'Monday' | 'Sunday')}
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
              >
                <option value="Monday">Monday</option>
                <option value="Sunday">Sunday</option>
              </select>
            </label>
          </div>

          <div className="pt-gutter-sm border-t border-light-outline-variant flex flex-col gap-3">
            <label className="flex items-center justify-between gap-gutter-md cursor-pointer">
              <div>
                <p className="font-title text-title-sm text-light-on-surface">Daily study digest</p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Receive a morning summary of tasks due today.
                </p>
              </div>
              <input
                type="checkbox"
                checked={dailyDigest}
                onChange={(e) => setDailyDigest(e.target.checked)}
                className="w-4 h-4 rounded border-light-outline text-light-primary focus:ring-light-primary accent-[#55448E]"
              />
            </label>

            <label className="flex items-center justify-between gap-gutter-md cursor-pointer">
              <div>
                <p className="font-title text-title-sm text-light-on-surface">
                  High-priority deadline alerts
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Notify 2 hours before a high-priority task is due.
                </p>
              </div>
              <input
                type="checkbox"
                checked={highPriorityAlerts}
                onChange={(e) => setHighPriorityAlerts(e.target.checked)}
                className="w-4 h-4 rounded border-light-outline text-light-primary focus:ring-light-primary accent-[#55448E]"
              />
            </label>
          </div>
        </section>

        <div className="flex items-center justify-end gap-gutter-md">
          {savedMessage && (
            <p className="font-body text-body-sm text-on-success-container" role="status">
              {savedMessage}
            </p>
          )}
          <button
            type="submit"
            className="px-gutter-md py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-on-primary-container transition-colors duration-state-change cursor-pointer whitespace-nowrap shrink-0"
          >
            <span className="font-label text-label-lg">Save Preferences</span>
          </button>
        </div>
      </form>

      {/* Application Information & Local Data Management */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
        <h2 className="font-headline text-title-lg text-light-on-surface">
          Application Information &amp; Storage
        </h2>

        <dl className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md pb-gutter-md border-b border-light-outline-variant">
          <div>
            <dt className="font-label text-label-sm text-light-on-surface-variant">Application</dt>
            <dd className="font-title text-title-sm text-light-on-surface">
              StudyFlow Planner v1.0
            </dd>
          </div>
          <div>
            <dt className="font-label text-label-sm text-light-on-surface-variant">Persistence</dt>
            <dd className="font-title text-title-sm text-light-on-surface">
              Browser LocalStorage
            </dd>
          </div>
          <div>
            <dt className="font-label text-label-sm text-light-on-surface-variant">Saved Records</dt>
            <dd className="font-mono text-mono-sm text-light-on-surface tabular-nums mt-0.5">
              {tasks.length} tasks · {sessions.length} sessions · {activities.length} events
            </dd>
          </div>
        </dl>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div>
            <p className="font-title text-title-sm text-light-on-surface">Manage Saved Data</p>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Clear all tasks, study sessions, and activity history, or restore initial sample data.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={() => {
                restoreSampleData();
                showNotice('Sample data restored.');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span className="font-label text-label-md">Restore Sample Data</span>
            </button>
            <button
              type="button"
              onClick={() => setClearDialogOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-light-error-container text-light-on-error-container hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap shrink-0"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              <span className="font-label text-label-md">Clear All Data</span>
            </button>
          </div>
        </div>
      </section>

      <ConfirmDialog
        open={clearDialogOpen}
        title="Clear All Application Data"
        message="This will permanently delete all your saved tasks, study sessions, and activity logs from LocalStorage and reset preferences. This action cannot be undone."
        confirmLabel="Clear All Data"
        onConfirm={() => {
          clearAllData();
          setClearDialogOpen(false);
          showNotice('All application data cleared.');
        }}
        onCancel={() => setClearDialogOpen(false)}
      />
    </div>
  );
}
