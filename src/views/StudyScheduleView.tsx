import { useMemo, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useStudyFlow } from '../context/StudyFlowContext';
import { StudySession } from '../types';
import { computeDurationHours, getWeekDaysForDate } from '../utils/dateUtils';

export function StudyScheduleView() {
  const {
    todayISO,
    sessions,
    settings,
    openCreateSessionModal,
    openEditSessionModal,
    deleteSession,
  } = useStudyFlow();

  const [sessionToDelete, setSessionToDelete] = useState<StudySession | null>(null);

  const weekDays = useMemo(
    () => getWeekDaysForDate(todayISO, settings.weekStartsOn),
    [todayISO, settings.weekStartsOn],
  );

  const weekISOSet = useMemo(() => new Set(weekDays.map((d) => d.iso)), [weekDays]);

  const totalWeekHours = useMemo(() => {
    const sum = sessions
      .filter((s) => weekISOSet.has(s.date))
      .reduce((acc, s) => acc + computeDurationHours(s.startTime, s.endTime), 0);
    return Number.isInteger(sum) ? `${sum}.0` : sum.toFixed(1);
  }, [sessions, weekISOSet]);

  const weekRangeLabel = useMemo(() => {
    if (weekDays.length < 7) return '';
    return `${weekDays[0].dateLabel} – ${weekDays[6].dateLabel}`;
  }, [weekDays]);

  return (
    <div className="max-w-[1360px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-page-margin py-gutter-lg lg:py-gutter-xl flex flex-col gap-gutter-lg">
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-light-on-surface">Study Schedule</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Week of {weekRangeLabel} · {totalWeekHours} planned study hours
          </p>
        </div>
        <div className="flex items-center gap-gutter-sm">
          <span className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest whitespace-nowrap shrink-0">
            <span className="font-label text-label-md text-light-on-surface">
              {weekRangeLabel}
            </span>
          </span>
          <button
            type="button"
            onClick={() => openCreateSessionModal(todayISO)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-on-primary-container transition-colors duration-state-change cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-[18px] h-[18px]" aria-hidden="true" />
            <span className="font-label text-label-md">Add Session</span>
          </button>
        </div>
      </header>

      {/* Weekly Calendar Grid */}
      <section
        aria-label="Weekly study calendar"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-gutter-sm items-stretch"
      >
        {weekDays.map((day) => {
          const daySessions = sessions
            .filter((s) => s.date === day.iso)
            .sort((a, b) => a.startTime.localeCompare(b.startTime));

          return (
            <div
              key={day.iso}
              className={`bg-light-surface-container-lowest rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm ${
                day.isToday
                  ? 'border-2 border-light-primary'
                  : 'border border-light-outline-variant'
              }`}
            >
              <div className="flex flex-col gap-gutter-sm">
                <header className="flex items-baseline justify-between pb-2 border-b border-light-outline-variant">
                  <span
                    className={`font-label text-label-md ${
                      day.isToday ? 'text-light-primary' : 'text-light-on-surface-variant'
                    }`}
                  >
                    {day.dayShort}
                  </span>
                  <span
                    className={`font-mono text-mono-sm tabular-nums ${
                      day.isToday ? 'text-light-primary' : 'text-light-on-surface'
                    }`}
                  >
                    {day.dateLabel}
                  </span>
                </header>

                {daySessions.length === 0 ? (
                  <p className="font-body text-body-sm text-light-on-surface-variant py-2">
                    No sessions scheduled.
                  </p>
                ) : (
                  <div className="flex flex-col gap-2">
                    {daySessions.map((session) => (
                      <div
                        key={session.id}
                        className={`p-2.5 rounded border border-light-outline-variant flex flex-col gap-1 ${
                          session.highlighted
                            ? 'bg-light-primary-container'
                            : 'bg-light-surface-container-low'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span
                            className={`font-label text-label-sm truncate ${
                              session.highlighted
                                ? 'text-light-on-primary-container'
                                : 'text-light-primary'
                            }`}
                          >
                            {session.subject}
                          </span>
                          <div className="flex items-center gap-0.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => openEditSessionModal(session)}
                              aria-label={`Edit ${session.title}`}
                              className="p-1 rounded text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container cursor-pointer"
                            >
                              <Pencil className="w-3 h-3" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setSessionToDelete(session)}
                              aria-label={`Delete ${session.title}`}
                              className="p-1 rounded text-light-on-surface-variant hover:text-light-error hover:bg-light-error-container cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                        <p
                          className={`font-body text-body-sm ${
                            session.highlighted
                              ? 'text-light-on-primary-container'
                              : 'text-light-on-surface'
                          }`}
                        >
                          {session.title}
                        </p>
                        <span
                          className={`font-mono text-mono-sm tabular-nums ${
                            session.highlighted
                              ? 'text-light-on-primary-container'
                              : 'text-light-on-surface-variant'
                          }`}
                        >
                          {session.startTime} – {session.endTime}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => openCreateSessionModal(day.iso)}
                className="w-full py-1.5 rounded border border-dashed border-light-outline-variant text-light-on-surface-variant hover:border-light-primary hover:text-light-primary transition-colors text-center cursor-pointer"
              >
                <span className="font-label text-label-sm">+ Add session</span>
              </button>
            </div>
          );
        })}
      </section>

      <ConfirmDialog
        open={Boolean(sessionToDelete)}
        title="Delete Study Session"
        message={
          sessionToDelete
            ? `Remove "${sessionToDelete.title}" (${sessionToDelete.startTime} – ${sessionToDelete.endTime}) from your schedule?`
            : ''
        }
        confirmLabel="Delete Session"
        onConfirm={() => {
          if (sessionToDelete) {
            deleteSession(sessionToDelete.id);
            setSessionToDelete(null);
          }
        }}
        onCancel={() => setSessionToDelete(null)}
      />
    </div>
  );
}
