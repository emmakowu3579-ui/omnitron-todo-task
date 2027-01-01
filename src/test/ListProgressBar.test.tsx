import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ListProgressBar } from '../components/ListProgressBar';
import type { TodoItem } from '../types/todo';

describe('ListProgressBar', () => {
  it('renders nothing when a list has no items', () => {
    const { container } = render(<ListProgressBar items={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('displays completion percentage and overdue count', () => {
    const items: TodoItem[] = [
      {
        id: '1',
        listId: 'l1',
        text: 'Done task',
        done: true,
        dueDate: null,
        createdAt: null,
        updatedAt: null,
      },
      {
        id: '2',
        listId: 'l1',
        text: 'Overdue task',
        done: false,
        dueDate: '2020-01-01',
        createdAt: null,
        updatedAt: null,
      },
    ];

    render(<ListProgressBar items={items} />);
    expect(screen.getByText(/50% completed \(1\/2\)/i)).toBeInTheDocument();
    expect(screen.getByText(/1 overdue/i)).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '50');
  });

  it('does not show 100% while a task is still open', () => {
    const items: TodoItem[] = Array.from({ length: 200 }, (_, i) => ({
      id: String(i),
      listId: 'l1',
      text: `Task ${i}`,
      done: i > 0,
      dueDate: null,
      createdAt: null,
      updatedAt: null,
    }));

    render(<ListProgressBar items={items} />);
    expect(screen.getByText(/99% completed \(199\/200\)/i)).toBeInTheDocument();
  });
});
