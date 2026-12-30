export interface TodoList {
  id: string;
  name: string;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface TodoItem {
  id: string;
  listId: string;
  text: string;
  done: boolean;
  dueDate: string | null; // YYYY-MM-DD or null
  createdAt: Date | null;
  updatedAt: Date | null;
}

export type ItemFilter = 'all' | 'open' | 'done';
