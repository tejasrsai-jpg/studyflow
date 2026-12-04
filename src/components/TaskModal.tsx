import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useStudyFlow } from '../context/StudyFlowContext';
import { TaskPriority, TaskStatus } from '../types';

interface FormErrors {
  title?: string;
  subject?: string;
  dueDate?: string;
  dueTime?: string;
}

export function TaskModal() {
  const { taskModalOpen, editingTask, todayISO, closeTaskModal, addTask, updateTask } =
    useStudyFlow();

  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [dueDate, setDueDate] = useState(todayISO);
  const [dueTime, setDueTime] = useState('17:00');
  const [desc, setDesc] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('Medium');
  const [status, setStatus] = useState<TaskStatus>('Pending');
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    if (!taskModalOpen) return;
    setErrors({});
    if (editingTask) {
      setTitle(editingTask.title);
      setSubject(editingTask.subject);
      setDueDate(editingTask.dueDate);
      setDueTime(editingTask.dueTime || '17:00');
      setDesc(editingTask.desc);
      setPriority(editingTask.priority);
      setStatus(editingTask.status);
    } else {
      setTitle('');
      setSubject('');
      setDueDate(todayISO);
      setDueTime('17:00');
      setDesc('');
      setPriority('Medium');
      setStatus('Pending');
    }
  }, [taskModalOpen, editingTask, todayISO]);

  useEffect(() => {
    if (!taskModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeTaskModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [taskModalOpen, closeTaskModal]);

  if (!taskModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: FormErrors = {};
    const cleanTitle = title.trim();
    const cleanSubject = subject.trim();

    if (!cleanTitle) {
      nextErrors.title = 'Please enter a task title.';
    } else if (cleanTitle.length < 2) {
      nextErrors.title = 'Task title must be at least 2 characters.';
    }

    if (!cleanSubject) {
      nextErrors.subject = 'Please enter a subject or course.';
    }

    if (!dueDate) {
      nextErrors.dueDate = 'Please select a due date.';
    }

    if (!dueTime) {
      nextErrors.dueTime = 'Please select a due time.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const payload = {
      title: cleanTitle,
      subject: cleanSubject,
      desc: desc.trim() || 'No additional notes.',
      dueDate,
      dueTime,
      priority,
      status,
    };

    if (editingTask) {
      updateTask(editingTask.id, payload);
    } else {
      addTask(payload);
    }
    closeTaskModal();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-light-on-surface/40"
      role="dialog"
      aria-modal="true"
      aria-labelledby="taskModalTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeTaskModal();
      }}
    >
      <div className="w-full max-w-lg rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-0 text-light-on-surface shadow-xl overflow-hidden">
        <form onSubmit={handleSubmit} noValidate>
          <header className="flex items-start justify-between gap-gutter-md px-gutter-lg py-gutter-md border-b border-light-outline-variant">
            <div>
              <h2 id="taskModalTitle" className="font-headline text-title-lg text-light-on-surface">
                {editingTask ? 'Edit Task' : 'Add New Task'}
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {editingTask
                  ? 'Set task details, due date, priority, and workflow status.'
                  : 'Plan a study task with subject, due date, and priority.'}
              </p>
            </div>
            <button
              type="button"
              onClick={closeTaskModal}
              aria-label="Close dialog"
              className="inline-flex items-center justify-center w-8 h-8 rounded text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </header>

          <div className="p-gutter-lg flex flex-col gap-gutter-md">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Task Title</span>
              <input
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
                }}
                placeholder="e.g. Review Chapter 5 Problem Set"
                aria-invalid={Boolean(errors.title)}
                className={`w-full rounded border bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface placeholder:text-light-outline focus:outline-none focus:ring-2 ${
                  errors.title
                    ? 'border-light-error focus:border-light-error focus:ring-light-error-container'
                    : 'border-light-outline-variant focus:border-light-primary focus:ring-light-primary-container'
                }`}
              />
              {errors.title && (
                <span className="font-body text-body-sm text-light-error">{errors.title}</span>
              )}
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Subject</span>
              <input
                type="text"
                value={subject}
                onChange={(e) => {
                  setSubject(e.target.value);
                  if (errors.subject) setErrors((prev) => ({ ...prev, subject: undefined }));
                }}
                placeholder="e.g. CS 320 · Algorithms"
                aria-invalid={Boolean(errors.subject)}
                className={`w-full rounded border bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface placeholder:text-light-outline focus:outline-none focus:ring-2 ${
                  errors.subject
                    ? 'border-light-error focus:border-light-error focus:ring-light-error-container'
                    : 'border-light-outline-variant focus:border-light-primary focus:ring-light-primary-container'
                }`}
              />
              {errors.subject && (
                <span className="font-body text-body-sm text-light-error">{errors.subject}</span>
              )}
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Due Date</span>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => {
                    setDueDate(e.target.value);
                    if (errors.dueDate) setErrors((prev) => ({ ...prev, dueDate: undefined }));
                  }}
                  aria-invalid={Boolean(errors.dueDate)}
                  className={`w-full rounded border bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface focus:outline-none focus:ring-2 ${
                    errors.dueDate
                      ? 'border-light-error focus:border-light-error focus:ring-light-error-container'
                      : 'border-light-outline-variant focus:border-light-primary focus:ring-light-primary-container'
                  }`}
                />
                {errors.dueDate && (
                  <span className="font-body text-body-sm text-light-error">{errors.dueDate}</span>
                )}
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Due Time</span>
                <input
                  type="time"
                  value={dueTime}
                  onChange={(e) => {
                    setDueTime(e.target.value);
                    if (errors.dueTime) setErrors((prev) => ({ ...prev, dueTime: undefined }));
                  }}
                  aria-invalid={Boolean(errors.dueTime)}
                  className={`w-full rounded border bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface focus:outline-none focus:ring-2 ${
                    errors.dueTime
                      ? 'border-light-error focus:border-light-error focus:ring-light-error-container'
                      : 'border-light-outline-variant focus:border-light-primary focus:ring-light-primary-container'
                  }`}
                />
                {errors.dueTime && (
                  <span className="font-body text-body-sm text-light-error">{errors.dueTime}</span>
                )}
              </label>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Description</span>
              <textarea
                rows={2}
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                placeholder="Notes, chapters, or pages to cover..."
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Priority</span>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as TaskPriority)}
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Status</span>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as TaskStatus)}
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
                >
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>
              </label>
            </div>
          </div>

          <footer className="flex items-center justify-end gap-gutter-sm px-gutter-lg py-gutter-md border-t border-light-outline-variant bg-light-surface-container-low">
            <button
              type="button"
              onClick={closeTaskModal}
              className="px-gutter-md py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container cursor-pointer transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              <span className="font-label text-label-lg">Cancel</span>
            </button>
            <button
              type="submit"
              className="px-gutter-md py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-on-primary-container cursor-pointer transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              <span className="font-label text-label-lg">
                {editingTask ? 'Save Changes' : 'Save Task'}
              </span>
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
}
