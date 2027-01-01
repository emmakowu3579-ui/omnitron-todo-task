import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TodoWorkspace } from '../components/TodoWorkspace';
import type { TodoItem, TodoList } from '../types/todo';

const sampleList: TodoList = {
  id: 'list-1',
  name: 'Sprint Tasks',
  createdAt: new Date(),
  updatedAt: new Date(),
};

const sampleItems: TodoItem[] = [
  {
    id: 'item-1',
    listId: 'list-1',
    text: 'Deploy Firebase Hosting',
    done: false,
    dueDate: '2020-01-01', // intentionally overdue
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'item-2',
    listId: 'list-1',
    text: 'Set up Firestore rules',
    done: true,
    dueDate: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

describe('TodoWorkspace', () => {
  it('shows open count, overdue badge, and filters All/Open/Done', async () => {
    const user = userEvent.setup();
    const onAddItem = vi.fn().mockResolvedValue(undefined);
    const onUpdateItem = vi.fn().mockResolvedValue(undefined);
    const onDeleteItem = vi.fn().mockResolvedValue(undefined);
    const onClearCompleted = vi.fn().mockResolvedValue(undefined);
    const onRequestDeleteList = vi.fn();

    render(
      <TodoWorkspace
        list={sampleList}
        items={sampleItems}
        onAddItem={onAddItem}
        onUpdateItem={onUpdateItem}
        onDeleteItem={onDeleteItem}
        onClearCompleted={onClearCompleted}
        onRequestDeleteList={onRequestDeleteList}
      />
    );

    expect(screen.getByRole('heading', { name: 'Sprint Tasks' })).toBeInTheDocument();
    expect(screen.getByText(/1 open item/i)).toBeInTheDocument();
    expect(screen.getByText(/^overdue \(/i)).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '50');

    // Filter to Done only
    await user.click(screen.getByRole('button', { name: /done/i }));
    expect(screen.getByText('Set up Firestore rules')).toBeInTheDocument();
    expect(screen.queryByText('Deploy Firebase Hosting')).not.toBeInTheDocument();

    // Clear completed
    await user.click(screen.getByRole('button', { name: /clear completed/i }));
    expect(onClearCompleted).toHaveBeenCalledWith(['item-2']);
  });

  it('adds a new task when submitted', async () => {
    const user = userEvent.setup();
    const onAddItem = vi.fn().mockResolvedValue(undefined);

    render(
      <TodoWorkspace
        list={sampleList}
        items={[]}
        onAddItem={onAddItem}
        onUpdateItem={vi.fn().mockResolvedValue(undefined)}
        onDeleteItem={vi.fn().mockResolvedValue(undefined)}
        onClearCompleted={vi.fn().mockResolvedValue(undefined)}
        onRequestDeleteList={vi.fn()}
      />
    );

    await user.type(screen.getByLabelText(/add a new task/i), 'Write README');
    await user.click(screen.getByRole('button', { name: /add task/i }));

    expect(onAddItem).toHaveBeenCalledWith('list-1', 'Write README', null);
  });
});
