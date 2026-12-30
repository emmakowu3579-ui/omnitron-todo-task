import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { TodoItem, TodoList } from '../types/todo';

function requireDb() {
  if (!db) {
    throw new Error('Firebase is not configured. Check your .env.local settings.');
  }
  return db;
}

function toDate(value: unknown): Date | null {
  if (value instanceof Timestamp) return value.toDate();
  return null;
}

export function subscribeLists(
  userId: string,
  onUpdate: (lists: TodoList[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const firestore = requireDb();
  const q = query(
    collection(firestore, 'users', userId, 'lists'),
    orderBy('createdAt', 'asc')
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const lists: TodoList[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          name: String(data.name ?? ''),
          createdAt: toDate(data.createdAt),
          updatedAt: toDate(data.updatedAt),
        };
      });
      onUpdate(lists);
    },
    (err) => onError(err)
  );
}

export function subscribeItems(
  userId: string,
  onUpdate: (items: TodoItem[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const firestore = requireDb();
  const q = query(
    collection(firestore, 'users', userId, 'items'),
    orderBy('createdAt', 'asc')
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items: TodoItem[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          listId: String(data.listId ?? ''),
          text: String(data.text ?? ''),
          done: Boolean(data.done),
          dueDate: typeof data.dueDate === 'string' ? data.dueDate : null,
          createdAt: toDate(data.createdAt),
          updatedAt: toDate(data.updatedAt),
        };
      });
      onUpdate(items);
    },
    (err) => onError(err)
  );
}

export async function createList(userId: string, name: string): Promise<string> {
  const trimmed = name.trim();
  if (!trimmed) throw new Error('List name cannot be empty.');
  const firestore = requireDb();
  const now = serverTimestamp();
  const ref = await addDoc(collection(firestore, 'users', userId, 'lists'), {
    name: trimmed.slice(0, 100),
    createdAt: now,
    updatedAt: now,
  });
  return ref.id;
}

export async function renameList(
  userId: string,
  listId: string,
  newName: string
): Promise<void> {
  const trimmed = newName.trim();
  if (!trimmed) throw new Error('List name cannot be empty.');
  const firestore = requireDb();
  await updateDoc(doc(firestore, 'users', userId, 'lists', listId), {
    name: trimmed.slice(0, 100),
    updatedAt: serverTimestamp(),
  });
}

export async function deleteListWithItems(
  userId: string,
  listId: string,
  itemIdsInList: string[]
): Promise<void> {
  const firestore = requireDb();
  const batch = writeBatch(firestore);
  for (const itemId of itemIdsInList) {
    batch.delete(doc(firestore, 'users', userId, 'items', itemId));
  }
  batch.delete(doc(firestore, 'users', userId, 'lists', listId));
  await batch.commit();
}

export async function addItem(
  userId: string,
  listId: string,
  text: string,
  dueDate: string | null = null
): Promise<string> {
  const trimmed = text.trim();
  if (!trimmed) throw new Error('Item text cannot be empty.');
  const normalizedDueDate =
    dueDate && /^\d{4}-\d{2}-\d{2}$/.test(dueDate) ? dueDate : null;

  const firestore = requireDb();
  const now = serverTimestamp();
  const ref = await addDoc(collection(firestore, 'users', userId, 'items'), {
    listId,
    text: trimmed.slice(0, 500),
    done: false,
    dueDate: normalizedDueDate,
    createdAt: now,
    updatedAt: now,
  });
  return ref.id;
}

export async function updateItem(
  userId: string,
  itemId: string,
  updates: { text?: string; done?: boolean; dueDate?: string | null }
): Promise<void> {
  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };

  if (updates.text !== undefined) {
    const trimmed = updates.text.trim();
    if (!trimmed) throw new Error('Item text cannot be empty.');
    payload.text = trimmed.slice(0, 500);
  }
  if (updates.done !== undefined) {
    payload.done = updates.done;
  }
  if (updates.dueDate !== undefined) {
    payload.dueDate =
      updates.dueDate && /^\d{4}-\d{2}-\d{2}$/.test(updates.dueDate)
        ? updates.dueDate
        : null;
  }

  const firestore = requireDb();
  await updateDoc(doc(firestore, 'users', userId, 'items', itemId), payload);
}

export async function deleteItem(userId: string, itemId: string): Promise<void> {
  const firestore = requireDb();
  await deleteDoc(doc(firestore, 'users', userId, 'items', itemId));
}

export async function clearCompletedItems(
  userId: string,
  completedItemIds: string[]
): Promise<void> {
  if (completedItemIds.length === 0) return;
  const firestore = requireDb();
  const batch = writeBatch(firestore);
  for (const itemId of completedItemIds) {
    batch.delete(doc(firestore, 'users', userId, 'items', itemId));
  }
  await batch.commit();
}
