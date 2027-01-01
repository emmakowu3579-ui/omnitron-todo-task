import { useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Calendar,
  Check,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { formatDueDate, getOffsetDateISO, isOverdue } from '../lib/dateUtils';
import type { ItemFilter, TodoItem, TodoList } from '../types/todo';
import { ListProgressBar } from './ListProgressBar';

interface TodoWorkspaceProps {
  list: TodoList | null;
  items: TodoItem[];
  hasAnyLists?: boolean;
  onCreateSampleList?: () => Promise<void>;
  onAddItem: (listId: string, text: string, dueDate: string | null) => Promise<void>;
  onUpdateItem: (
    itemId: string,
    updates: { text?: string; done?: boolean; dueDate?: string | null }
  ) => Promise<void>;
  onDeleteItem: (item: TodoItem) => Promise<void>;
  onClearCompleted: (completedIds: string[]) => Promise<void>;
  onRequestDeleteList: (list: TodoList) => void;
}

export function TodoWorkspace({
  list,
  items,
  hasAnyLists = true,
  onCreateSampleList,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
  onClearCompleted,
  onRequestDeleteList,
}: TodoWorkspaceProps) {
  const [newText, setNewText] = useState('');
  const [newDueDate, setNewDueDate] = useState('');
  const [showDateChips, setShowDateChips] = useState(false);
  const [addError, setAddError] = useState('');
  const [adding, setAdding] = useState(false);

  const [filter, setFilter] = useState<ItemFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [editDueDate, setEditDueDate] = useState('');

  const openItems = useMemo(() => items.filter((i) => !i.done), [items]);
  const doneItems = useMemo(() => items.filter((i) => i.done), [items]);

  const visibleItems = useMemo(() => {
    let base: TodoItem[];
    if (filter === 'open') base = openItems;
    else if (filter === 'done') base = doneItems;
    else base = [...openItems, ...doneItems];

    const q = searchQuery.trim().toLowerCase();
    if (!q) return base;
    return base.filter((i) => i.text.toLowerCase().includes(q));
  }, [filter, openItems, doneItems, searchQuery]);

  if (!list) {
    return (
      <main className="workspace workspace-empty">
        <div className="empty-state">
          <h1>Welcome to Omnitron Tasks</h1>
          <p>
            Select a list from the sidebar or create a new list to start adding
            your tasks.
          </p>
          {!hasAnyLists && onCreateSampleList && (
            <button
              type="button"
              className="btn btn-primary sample-btn"
              onClick={() => void onCreateSampleList()}
            >
              <Sparkles size={16} aria-hidden="true" />
              <span>Start with a sample list</span>
            </button>
          )}
        </div>
      </main>
    );
  }

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newText.trim();
    if (!trimmed) {
      setAddError('Please enter a task description.');
      return;
    }
    setAddError('');
    setAdding(true);
    try {
      await onAddItem(list.id, trimmed, newDueDate || null);
      setNewText('');
      setNewDueDate('');
      setShowDateChips(false);
    } catch {
      setAddError('Could not add item. Please try again.');
    } finally {
      setAdding(false);
    }
  };

  const startEdit = (item: TodoItem) => {
    setEditingItemId(item.id);
    setEditText(item.text);
    setEditDueDate(item.dueDate ?? '');
  };

  const commitEdit = async (itemId: string) => {
    const trimmed = editText.trim();
    if (!trimmed) return;
    try {
      await onUpdateItem(itemId, {
        text: trimmed,
        dueDate: editDueDate || null,
      });
      setEditingItemId(null);
    } catch {
      // Keep editing mode active on error
    }
  };

  return (
    <main className="workspace" aria-labelledby="active-list-title">
      <div className="workspace-header">
        <div>
          <h1 id="active-list-title" className="workspace-title">
            {list.name}
          </h1>
          <p className="workspace-meta" aria-live="polite">
            {openItems.length} open {openItems.length === 1 ? 'item' : 'items'}
            {doneItems.length > 0 ? ` · ${doneItems.length} completed` : ''}
          </p>
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => onRequestDeleteList(list)}
        >
          <Trash2 size={15} aria-hidden="true" />
          <span>Delete list</span>
        </button>
      </div>

      <ListProgressBar items={items} />

      <form
        onSubmit={handleAdd}
        className="add-item-form"
        noValidate
        onFocus={() => setShowDateChips(true)}
      >
        <div className="add-item-inputs">
          <div className="add-item-text-wrap">
            <label htmlFor="new-item-input" className="visually-hidden">
              Add a new task
            </label>
            <input
              id="new-item-input"
              type="text"
              maxLength={500}
              value={newText}
              onChange={(e) => {
                setNewText(e.target.value);
                if (addError) setAddError('');
              }}
              placeholder="Add a task…"
              className="text-input"
              aria-invalid={addError ? 'true' : 'false'}
            />
          </div>
          <div className="add-item-date-wrap">
            <label htmlFor="new-item-due" className="visually-hidden">
              Due date (optional)
            </label>
            <input
              id="new-item-due"
              type="date"
              value={newDueDate}
              onChange={(e) => setNewDueDate(e.target.value)}
              className="text-input date-input"
              title="Optional due date"
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={adding}>
            <Plus size={18} aria-hidden="true" />
            <span>Add task</span>
          </button>
        </div>

        {showDateChips && (
          <div className="quick-date-row" aria-label="Quick due date shortcuts">
            <span className="quick-date-label">Quick due:</span>
            <button
              type="button"
              className="quick-date-chip"
              onClick={() => setNewDueDate(getOffsetDateISO(0))}
            >
              Today
            </button>
            <button
              type="button"
              className="quick-date-chip"
              onClick={() => setNewDueDate(getOffsetDateISO(1))}
            >
              Tomorrow
            </button>
            <button
              type="button"
              className="quick-date-chip"
              onClick={() => setNewDueDate(getOffsetDateISO(7))}
            >
              Next week
            </button>
            {newDueDate && (
              <button
                type="button"
                className="quick-date-chip quick-date-clear"
                onClick={() => setNewDueDate('')}
              >
                Clear date
              </button>
            )}
          </div>
        )}

        {addError && (
          <p className="field-error" role="alert">
            {addError}
          </p>
        )}
      </form>

      <div className="filter-bar">
        <div className="filter-group" role="group" aria-label="Filter tasks">
          {(['all', 'open', 'done'] as const).map((tab) => {
            const count =
              tab === 'all'
                ? items.length
                : tab === 'open'
                  ? openItems.length
                  : doneItems.length;
            const label =
              tab === 'all' ? 'All' : tab === 'open' ? 'Open' : 'Done';
            return (
              <button
                key={tab}
                type="button"
                className={`filter-btn ${filter === tab ? 'active' : ''}`}
                aria-pressed={filter === tab}
                onClick={() => setFilter(tab)}
              >
                {label} <span className="filter-count">{count}</span>
              </button>
            );
          })}
        </div>

        <div className="filter-bar-right">
          {items.length >= 4 && (
            <div className="search-box">
              <Search size={14} className="search-icon" aria-hidden="true" />
              <label htmlFor="task-search" className="visually-hidden">
                Search tasks in this list
              </label>
              <input
                id="task-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter…"
                className="search-input"
              />
            </div>
          )}

          {doneItems.length > 0 && (
            <button
              type="button"
              className="link-btn clear-completed-btn"
              onClick={() => void onClearCompleted(doneItems.map((i) => i.id))}
            >
              Clear completed ({doneItems.length})
            </button>
          )}
        </div>
      </div>

      {visibleItems.length === 0 ? (
        <div className="empty-list-box">
          <p>
            {items.length === 0
              ? 'No tasks in this list yet. Add your first task above.'
              : searchQuery.trim()
                ? 'No tasks match your filter.'
                : filter === 'open'
                  ? 'All caught up! No open tasks remaining.'
                  : 'No completed tasks yet.'}
          </p>
        </div>
      ) : (
        <ul className="todo-list" aria-label={`Tasks in ${list.name}`}>
          {visibleItems.map((item) => {
            const overdue = isOverdue(item.dueDate, item.done);
            const isEditing = editingItemId === item.id;

            return (
              <li
                key={item.id}
                className={`todo-item ${item.done ? 'todo-item-done' : ''} ${overdue ? 'todo-item-overdue' : ''}`}
              >
                {isEditing ? (
                  <form
                    className="todo-edit-form"
                    onSubmit={(e) => {
                      e.preventDefault();
                      void commitEdit(item.id);
                    }}
                  >
                    <label
                      htmlFor={`edit-item-${item.id}`}
                      className="visually-hidden"
                    >
                      Edit task text
                    </label>
                    <input
                      id={`edit-item-${item.id}`}
                      type="text"
                      maxLength={500}
                      value={editText}
                      autoFocus
                      onChange={(e) => setEditText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Escape') setEditingItemId(null);
                      }}
                      className="text-input text-input-sm"
                    />
                    <label
                      htmlFor={`edit-due-${item.id}`}
                      className="visually-hidden"
                    >
                      Edit due date
                    </label>
                    <input
                      id={`edit-due-${item.id}`}
                      type="date"
                      value={editDueDate}
                      onChange={(e) => setEditDueDate(e.target.value)}
                      className="text-input text-input-sm date-input"
                    />
                    <button
                      type="submit"
                      className="btn btn-primary btn-sm"
                      aria-label="Save task changes"
                    >
                      <Check size={15} aria-hidden="true" />
                      <span>Save</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setEditingItemId(null)}
                      aria-label="Cancel editing"
                    >
                      <X size={15} aria-hidden="true" />
                    </button>
                  </form>
                ) : (
                  <>
                    <label className="todo-check-label">
                      <input
                        type="checkbox"
                        checked={item.done}
                        onChange={() =>
                          void onUpdateItem(item.id, { done: !item.done })
                        }
                        className="todo-checkbox"
                        aria-label={`Mark "${item.text}" as ${item.done ? 'not done' : 'done'}`}
                      />
                      <span
                        className="todo-text-block"
                        onDoubleClick={(e) => {
                          e.preventDefault();
                          startEdit(item);
                        }}
                        title="Double-click to edit"
                      >
                        <span className="todo-text">{item.text}</span>
                        {item.dueDate && (
                          <span
                            className={`due-badge ${overdue ? 'due-badge-overdue' : ''}`}
                          >
                            {overdue ? (
                              <AlertCircle size={13} aria-hidden="true" />
                            ) : (
                              <Calendar size={13} aria-hidden="true" />
                            )}
                            <span>
                              {overdue
                                ? `Overdue (${formatDueDate(item.dueDate)})`
                                : formatDueDate(item.dueDate)}
                            </span>
                          </span>
                        )}
                      </span>
                    </label>

                    <div className="todo-actions">
                      <button
                        type="button"
                        className="icon-btn icon-btn-sm"
                        onClick={() => startEdit(item)}
                        aria-label={`Edit "${item.text}"`}
                        title="Edit task"
                      >
                        <Pencil size={15} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="icon-btn icon-btn-sm icon-btn-danger"
                        onClick={() => void onDeleteItem(item)}
                        aria-label={`Delete "${item.text}"`}
                        title="Delete task"
                      >
                        <Trash2 size={15} aria-hidden="true" />
                      </button>
                    </div>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
