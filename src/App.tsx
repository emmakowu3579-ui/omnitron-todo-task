import { useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { CheckSquare, LogOut, Menu, Moon, Sun, Undo2 } from 'lucide-react';
import { AuthScreen } from './components/AuthScreen';
import { ConfirmDialog } from './components/ConfirmDialog';
import { Sidebar } from './components/Sidebar';
import { TodoWorkspace } from './components/TodoWorkspace';
import { useTheme } from './hooks/useTheme';
import { getOffsetDateISO } from './lib/dateUtils';
import { auth, isFirebaseConfigured } from './lib/firebase';
import {
  addItem,
  clearCompletedItems,
  createList,
  deleteItem,
  deleteListWithItems,
  renameList,
  subscribeItems,
  subscribeLists,
  updateItem,
} from './services/todoService';
import type { TodoItem, TodoList } from './types/todo';

export function App() {
  const { resolvedScheme, toggleTheme } = useTheme();
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(!isFirebaseConfigured);

  const [lists, setLists] = useState<TodoList[]>([]);
  const [items, setItems] = useState<TodoItem[]>([]);
  const [selectedListId, setSelectedListId] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [pendingDeleteList, setPendingDeleteList] = useState<TodoList | null>(null);
  const [deletedItem, setDeletedItem] = useState<TodoItem | null>(null);
  const undoTimerRef = useRef<number | null>(null);
  const [dataError, setDataError] = useState('');

  useEffect(() => {
    if (!auth) return;
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser) {
        setLists([]);
        setItems([]);
        setSelectedListId(null);
        setDataError('');
      }
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (!user) return;
    const unsubLists = subscribeLists(
      user.uid,
      (nextLists) => {
        setDataError('');
        setLists(nextLists);
        setSelectedListId((prev) => {
          if (prev && nextLists.some((l) => l.id === prev)) return prev;
          return nextLists[0]?.id ?? null;
        });
      },
      () => setDataError('Unable to load your lists. Please refresh or check your connection.')
    );

    const unsubItems = subscribeItems(
      user.uid,
      (nextItems) => {
        setDataError('');
        setItems(nextItems);
      },
      () => setDataError('Unable to load your tasks. Please refresh or check your connection.')
    );

    return () => {
      unsubLists();
      unsubItems();
    };
  }, [user]);

  const openCountByList = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const item of items) {
      if (!item.done) {
        counts[item.listId] = (counts[item.listId] ?? 0) + 1;
      }
    }
    return counts;
  }, [items]);

  const activeList = useMemo(
    () => lists.find((l) => l.id === selectedListId) ?? null,
    [lists, selectedListId]
  );

  const activeItems = useMemo(
    () => items.filter((i) => i.listId === selectedListId),
    [items, selectedListId]
  );

  if (!authReady) {
    return (
      <div className="loading-screen" role="status" aria-live="polite">
        Loading your workspace…
      </div>
    );
  }

  if (!user) {
    return (
      <AuthScreen
        resolvedScheme={resolvedScheme}
        onToggleTheme={toggleTheme}
      />
    );
  }

  const handleCreateList = async (name: string) => {
    const id = await createList(user.uid, name);
    setSelectedListId(id);
  };

  const handleCreateSampleList = async () => {
    const listId = await createList(user.uid, 'Getting Started');
    setSelectedListId(listId);
    await addItem(user.uid, listId, 'Add your own task or set a due date', getOffsetDateISO(0));
    await addItem(user.uid, listId, 'Double-click any task to edit it inline', getOffsetDateISO(2));
    const doneId = await addItem(user.uid, listId, 'Create your Omnitron Tasks account', null);
    await updateItem(user.uid, doneId, { done: true });
  };

  const handleDeleteItem = async (item: TodoItem) => {
    await deleteItem(user.uid, item.id);
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
    setDeletedItem(item);
    undoTimerRef.current = window.setTimeout(() => {
      setDeletedItem(null);
    }, 5000);
  };

  const handleUndoDelete = async () => {
    if (!deletedItem) return;
    const itemToRestore = deletedItem;
    setDeletedItem(null);
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
    const newId = await addItem(
      user.uid,
      itemToRestore.listId,
      itemToRestore.text,
      itemToRestore.dueDate
    );
    if (itemToRestore.done) {
      await updateItem(user.uid, newId, { done: true });
    }
  };

  const handleConfirmDeleteList = async () => {
    if (!pendingDeleteList) return;
    const target = pendingDeleteList;
    setPendingDeleteList(null);
    const itemIdsInList = items
      .filter((i) => i.listId === target.id)
      .map((i) => i.id);
    await deleteListWithItems(user.uid, target.id, itemIdsInList);
  };

  const handleSignOut = async () => {
    if (!auth) return;
    await signOut(auth);
  };

  return (
    <div className="app-shell">
      <a href="#active-list-title" className="skip-link">
        Skip to tasks
      </a>

      <header className="app-header">
        <div className="app-header-left">
          <button
            type="button"
            className="icon-btn mobile-only"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open lists menu"
          >
            <Menu size={20} aria-hidden="true" />
          </button>
          <div className="brand">
            <CheckSquare size={20} aria-hidden="true" />
            <span>Omnitron Tasks</span>
          </div>
        </div>

        <div className="app-header-right">
          <span className="user-email" title={user.email ?? undefined}>
            {user.email}
          </span>
          <button
            type="button"
            className="icon-btn"
            onClick={toggleTheme}
            aria-label={
              resolvedScheme === 'dark'
                ? 'Switch to light theme'
                : 'Switch to dark theme'
            }
            title={
              resolvedScheme === 'dark'
                ? 'Switch to light theme'
                : 'Switch to dark theme'
            }
          >
            {resolvedScheme === 'dark' ? (
              <Sun size={18} aria-hidden="true" />
            ) : (
              <Moon size={18} aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => void handleSignOut()}
          >
            <LogOut size={15} aria-hidden="true" />
            <span>Sign out</span>
          </button>
        </div>
      </header>

      {dataError && (
        <div className="alert-banner alert-error app-error-bar" role="alert">
          {dataError}
        </div>
      )}

      <div className="app-body">
        <Sidebar
          lists={lists}
          selectedListId={selectedListId}
          openCountByList={openCountByList}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          onSelectList={setSelectedListId}
          onCreateList={handleCreateList}
          onRenameList={(listId, newName) => renameList(user.uid, listId, newName)}
          onRequestDeleteList={setPendingDeleteList}
        />

        <TodoWorkspace
          list={activeList}
          items={activeItems}
          hasAnyLists={lists.length > 0}
          onCreateSampleList={handleCreateSampleList}
          onAddItem={async (listId, text, dueDate) => {
            await addItem(user.uid, listId, text, dueDate);
          }}
          onUpdateItem={(itemId, updates) => updateItem(user.uid, itemId, updates)}
          onDeleteItem={handleDeleteItem}
          onClearCompleted={(ids) => clearCompletedItems(user.uid, ids)}
          onRequestDeleteList={setPendingDeleteList}
        />
      </div>

      {deletedItem && (
        <div className="undo-toast" role="status" aria-live="polite">
          <span>Task deleted</span>
          <button
            type="button"
            className="undo-toast-btn"
            onClick={() => void handleUndoDelete()}
          >
            <Undo2 size={14} aria-hidden="true" />
            <span>Undo</span>
          </button>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingDeleteList)}
        title={`Delete "${pendingDeleteList?.name ?? ''}"?`}
        message="This will permanently delete this list and all tasks inside it. This action cannot be undone."
        confirmLabel="Delete list"
        cancelLabel="Cancel"
        onConfirm={() => void handleConfirmDeleteList()}
        onCancel={() => setPendingDeleteList(null)}
      />
    </div>
  );
}

export default App;
