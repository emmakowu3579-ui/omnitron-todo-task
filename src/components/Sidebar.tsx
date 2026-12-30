import { useState, type FormEvent } from 'react';
import { Check, FolderPlus, ListTodo, Pencil, Trash2, X } from 'lucide-react';
import type { TodoList } from '../types/todo';

interface SidebarProps {
  lists: TodoList[];
  selectedListId: string | null;
  openCountByList: Record<string, number>;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onSelectList: (listId: string) => void;
  onCreateList: (name: string) => Promise<void>;
  onRenameList: (listId: string, newName: string) => Promise<void>;
  onRequestDeleteList: (list: TodoList) => void;
}

export function Sidebar({
  lists,
  selectedListId,
  openCountByList,
  mobileOpen,
  onCloseMobile,
  onSelectList,
  onCreateList,
  onRenameList,
  onRequestDeleteList,
}: SidebarProps) {
  const [newListName, setNewListName] = useState('');
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newListName.trim();
    if (!trimmed) {
      setCreateError('Enter a list name.');
      return;
    }
    setCreateError('');
    setCreating(true);
    try {
      await onCreateList(trimmed);
      setNewListName('');
    } catch {
      setCreateError('Could not create list.');
    } finally {
      setCreating(false);
    }
  };

  const startRename = (list: TodoList) => {
    setEditingId(list.id);
    setEditingName(list.name);
  };

  const commitRename = async (listId: string) => {
    const trimmed = editingName.trim();
    if (!trimmed) return;
    try {
      await onRenameList(listId, trimmed);
      setEditingId(null);
    } catch {
      // Keep editor open if save fails
    }
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}
      <aside
        className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}
        aria-label="Task lists"
      >
        <div className="sidebar-header">
          <h2 className="sidebar-title">My Lists</h2>
          <button
            type="button"
            className="icon-btn mobile-only"
            onClick={onCloseMobile}
            aria-label="Close lists menu"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleCreate} className="new-list-form" noValidate>
          <label htmlFor="new-list-input" className="visually-hidden">
            New list name
          </label>
          <input
            id="new-list-input"
            type="text"
            value={newListName}
            maxLength={100}
            onChange={(e) => {
              setNewListName(e.target.value);
              if (createError) setCreateError('');
            }}
            placeholder="New list name…"
            className="text-input text-input-sm"
            aria-invalid={createError ? 'true' : 'false'}
          />
          <button
            type="submit"
            className="btn btn-primary btn-sm"
            disabled={creating}
            aria-label="Create list"
          >
            <FolderPlus size={16} aria-hidden="true" />
            <span>Add</span>
          </button>
        </form>
        {createError && (
          <p className="field-error sidebar-error" role="alert">
            {createError}
          </p>
        )}

        <nav className="list-nav" aria-label="Your lists">
          {lists.length === 0 ? (
            <p className="empty-sidebar-hint">
              Create your first list above to get started.
            </p>
          ) : (
            <ul className="list-nav-items">
              {lists.map((list) => {
                const isSelected = list.id === selectedListId;
                const openCount = openCountByList[list.id] ?? 0;
                const isEditing = editingId === list.id;

                return (
                  <li key={list.id} className="list-nav-row">
                    {isEditing ? (
                      <form
                        className="inline-edit-form"
                        onSubmit={(e) => {
                          e.preventDefault();
                          void commitRename(list.id);
                        }}
                      >
                        <label
                          htmlFor={`rename-list-${list.id}`}
                          className="visually-hidden"
                        >
                          Rename list
                        </label>
                        <input
                          id={`rename-list-${list.id}`}
                          type="text"
                          value={editingName}
                          maxLength={100}
                          autoFocus
                          onChange={(e) => setEditingName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Escape') setEditingId(null);
                          }}
                          className="text-input text-input-sm"
                        />
                        <button
                          type="submit"
                          className="icon-btn"
                          aria-label="Save list name"
                        >
                          <Check size={15} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          onClick={() => setEditingId(null)}
                          aria-label="Cancel rename"
                        >
                          <X size={15} aria-hidden="true" />
                        </button>
                      </form>
                    ) : (
                      <div
                        className={`list-nav-item ${isSelected ? 'active' : ''}`}
                      >
                        <button
                          type="button"
                          className="list-select-btn"
                          onClick={() => {
                            onSelectList(list.id);
                            onCloseMobile();
                          }}
                          aria-current={isSelected ? 'page' : undefined}
                        >
                          <ListTodo size={16} aria-hidden="true" />
                          <span className="list-name-text">{list.name}</span>
                          <span
                            className="count-badge"
                            aria-label={`${openCount} open ${openCount === 1 ? 'item' : 'items'}`}
                          >
                            {openCount}
                          </span>
                        </button>
                        <div className="list-row-actions">
                          <button
                            type="button"
                            className="icon-btn icon-btn-sm"
                            onClick={() => startRename(list)}
                            aria-label={`Rename list ${list.name}`}
                            title="Rename list"
                          >
                            <Pencil size={14} aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            className="icon-btn icon-btn-sm icon-btn-danger"
                            onClick={() => onRequestDeleteList(list)}
                            aria-label={`Delete list ${list.name}`}
                            title="Delete list"
                          >
                            <Trash2 size={14} aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </nav>
      </aside>
    </>
  );
}
