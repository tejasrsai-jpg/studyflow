import { TaskPriority, TaskStatus } from '../types';

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  if (priority === 'High') {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-light-error-container text-light-on-error-container whitespace-nowrap shrink-0">
        <span className="font-label text-label-sm">{priority}</span>
      </span>
    );
  }
  if (priority === 'Medium') {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container whitespace-nowrap shrink-0">
        <span className="font-label text-label-sm">{priority}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-light-surface-container-high text-light-on-surface-variant whitespace-nowrap shrink-0">
      <span className="font-label text-label-sm">{priority}</span>
    </span>
  );
}

export function StatusBadge({ status }: { status: TaskStatus }) {
  if (status === 'Completed') {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container whitespace-nowrap shrink-0">
        <span className="font-label text-label-sm">{status}</span>
      </span>
    );
  }
  if (status === 'In Progress') {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-light-primary-container text-light-on-primary-container whitespace-nowrap shrink-0">
        <span className="font-label text-label-sm">{status}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-light-surface-container-high text-light-on-surface-variant whitespace-nowrap shrink-0">
      <span className="font-label text-label-sm">{status}</span>
    </span>
  );
}
