import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useStudyFlow } from '../context/StudyFlowContext';

interface SessionErrors {
  title?: string;
  subject?: string;
  date?: string;
  timeRange?: string;
}

export function SessionModal() {
  const {
    sessionModalOpen,
    editingSession,
    defaultSessionDate,
    closeSessionModal,
    addSession,
    updateSession,
  } = useStudyFlow();

  const [date, setDate] = useState(defaultSessionDate);
  const [subject, setSubject] = useState('');
  const [title, setTitle] = useState('');
  const [startTime, setStartTime] = useState('16:00');
  const [endTime, setEndTime] = useState('17:30');
  const [errors, setErrors] = useState<SessionErrors>({});

  useEffect(() => {
    if (!sessionModalOpen) return;
    setErrors({});
    if (editingSession) {
      setDate(editingSession.date);
      setSubject(editingSession.subject);
      setTitle(editingSession.title);
      setStartTime(editingSession.startTime);
      setEndTime(editingSession.endTime);
    } else {
      setDate(defaultSessionDate);
      setSubject('');
      setTitle('');
      setStartTime('16:00');
      setEndTime('17:30');
    }
  }, [sessionModalOpen, editingSession, defaultSessionDate]);

  useEffect(() => {
    if (!sessionModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeSessionModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sessionModalOpen, closeSessionModal]);

  if (!sessionModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: SessionErrors = {};
    const cleanTitle = title.trim();
    const cleanSubject = subject.trim();

    if (!cleanTitle) {
      nextErrors.title = 'Please enter a session title.';
    }
    if (!cleanSubject) {
      nextErrors.subject = 'Please enter a subject or course.';
    }
    if (!date) {
      nextErrors.date = 'Please select a date.';
    }
    if (!startTime || !endTime || endTime <= startTime) {
      nextErrors.timeRange = 'End time must be later than start time.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const payload = {
      date,
      subject: cleanSubject,
      title: cleanTitle,
      startTime,
      endTime,
      highlighted: editingSession?.highlighted,
    };

    if (editingSession) {
      updateSession(editingSession.id, payload);
    } else {
      addSession(payload);
    }
    closeSessionModal();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-light-on-surface/40"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sessionModalTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeSessionModal();
      }}
    >
      <div className="w-full max-w-md rounded-lg border border-light-outline-variant bg-light-surface-container-lowest shadow-xl overflow-hidden">
        <form onSubmit={handleSubmit} noValidate>
          <header className="flex items-start justify-between gap-gutter-md px-gutter-lg py-gutter-md border-b border-light-outline-variant">
            <div>
              <h2 id="sessionModalTitle" className="font-headline text-title-lg text-light-on-surface">
                {editingSession ? 'Edit Study Session' : 'Schedule Study Session'}
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Plan a dedicated study block on your weekly schedule.
              </p>
            </div>
            <button
              type="button"
              onClick={closeSessionModal}
              aria-label="Close dialog"
              className="w-8 h-8 rounded inline-flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </header>

          <div className="p-gutter-lg flex flex-col gap-gutter-md">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Session Title</span>
              <input
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
                }}
                placeholder="e.g. Algorithms Seminar Prep"
                className={`w-full rounded border bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface focus:outline-none focus:ring-2 ${
                  errors.title
                    ? 'border-light-error focus:border-light-error focus:ring-light-error-container'
                    : 'border-light-outline-variant focus:border-light-primary focus:ring-light-primary-container'
                }`}
              />
              {errors.title && (
                <span className="font-body text-body-sm text-light-error">{errors.title}</span>
              )}
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Subject</span>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => {
                    setSubject(e.target.value);
                    if (errors.subject) setErrors((prev) => ({ ...prev, subject: undefined }));
                  }}
                  placeholder="e.g. CS 320"
                  className={`w-full rounded border bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface focus:outline-none focus:ring-2 ${
                    errors.subject
                      ? 'border-light-error focus:border-light-error focus:ring-light-error-container'
                      : 'border-light-outline-variant focus:border-light-primary focus:ring-light-primary-container'
                  }`}
                />
                {errors.subject && (
                  <span className="font-body text-body-sm text-light-error">{errors.subject}</span>
                )}
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Date</span>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value);
                    if (errors.date) setErrors((prev) => ({ ...prev, date: undefined }));
                  }}
                  className={`w-full rounded border bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface focus:outline-none focus:ring-2 ${
                    errors.date
                      ? 'border-light-error focus:border-light-error focus:ring-light-error-container'
                      : 'border-light-outline-variant focus:border-light-primary focus:ring-light-primary-container'
                  }`}
                />
                {errors.date && (
                  <span className="font-body text-body-sm text-light-error">{errors.date}</span>
                )}
              </label>
            </div>

            <div className="grid grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Start Time</span>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => {
                    setStartTime(e.target.value);
                    if (errors.timeRange) setErrors((prev) => ({ ...prev, timeRange: undefined }));
                  }}
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">End Time</span>
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => {
                    setEndTime(e.target.value);
                    if (errors.timeRange) setErrors((prev) => ({ ...prev, timeRange: undefined }));
                  }}
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
                />
              </label>
            </div>
            {errors.timeRange && (
              <span className="font-body text-body-sm text-light-error">{errors.timeRange}</span>
            )}
          </div>

          <footer className="flex items-center justify-end gap-gutter-sm px-gutter-lg py-gutter-md border-t border-light-outline-variant bg-light-surface-container-low">
            <button
              type="button"
              onClick={closeSessionModal}
              className="px-gutter-md py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container cursor-pointer whitespace-nowrap shrink-0"
            >
              <span className="font-label text-label-lg">Cancel</span>
            </button>
            <button
              type="submit"
              className="px-gutter-md py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-on-primary-container cursor-pointer whitespace-nowrap shrink-0"
            >
              <span className="font-label text-label-lg">
                {editingSession ? 'Save Changes' : 'Save Session'}
              </span>
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
}
