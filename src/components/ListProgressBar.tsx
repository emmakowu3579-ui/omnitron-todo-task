import { isOverdue } from '../lib/dateUtils';
import type { TodoItem } from '../types/todo';

interface ListProgressBarProps {
  items: TodoItem[];
}

export function ListProgressBar({ items }: ListProgressBarProps) {
  if (items.length === 0) return null;

  const doneCount = items.filter((item) => item.done).length;
  const overdueCount = items.filter((item) =>
    isOverdue(item.dueDate, item.done)
  ).length;
  // Round down so the bar only reaches 100% when every task is done.
  const percent = Math.floor((doneCount / items.length) * 100);

  return (
    <section className="progress-panel" aria-label="List completion progress">
      <div className="progress-header">
        <span>
          {percent}% completed ({doneCount}/{items.length})
        </span>
        {overdueCount > 0 && (
          <span className="progress-overdue">
            {overdueCount} overdue
          </span>
        )}
      </div>
      <div
        className="progress-track"
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="List completion"
      >
        <div
          className="progress-fill"
          style={{ width: `${percent}%` }}
        />
      </div>
    </section>
  );
}
