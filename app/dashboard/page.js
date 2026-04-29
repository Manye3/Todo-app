'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { createTodo, deleteTodo, fetchTodos, toggleTodo } from '@/lib/api';

function Spinner({ dark = false }) {
  const color = dark ? 'border-slate-300 border-t-slate-900' : 'border-white/40 border-t-white';
  return <span className={`h-4 w-4 animate-spin rounded-full border-2 ${color}`} />;
}

function normalizeTodo(todo) {
  const attributes = todo.attributes || {};

  return {
    id: todo.documentId || todo.id,
    title: todo.title ?? attributes.title ?? '',
    isCompleted: todo.isCompleted ?? attributes.isCompleted ?? false,
  };
}

export default function DashboardPage() {
  const router = useRouter();
  const { user, token, logout, isAuthReady } = useAuth();
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');
  const [isFetching, setIsFetching] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [busyTodoId, setBusyTodoId] = useState(null);

  const completedCount = useMemo(
    () => todos.filter((todo) => todo.isCompleted).length,
    [todos]
  );

  const loadTodos = useCallback(async () => {
    if (!user?.id || !token) {
      return;
    }

    setIsFetching(true);
    setError('');

    try {
      const result = await fetchTodos(user.id, token);
      setTodos(result.map(normalizeTodo));
    } catch (err) {
      setError(err.message || 'Could not load your todos.');
    } finally {
      setIsFetching(false);
    }
  }, [user?.id, token]);

  useEffect(() => {
    if (!isAuthReady) {
      return;
    }

    if (!token || !user) {
      router.replace('/signin');
      return;
    }

    loadTodos();
  }, [isAuthReady, loadTodos, router, token, user]);

  async function handleAddTodo(event) {
    event.preventDefault();
    const nextTitle = title.trim();

    if (!nextTitle) {
      setError('Todo title is required.');
      return;
    }

    setIsAdding(true);
    setError('');

    try {
      const created = await createTodo(nextTitle, user.id, token);
      setTodos((current) => [normalizeTodo(created), ...current]);
      setTitle('');
    } catch (err) {
      setError(err.message || 'Could not add that todo.');
    } finally {
      setIsAdding(false);
    }
  }

  async function handleToggle(todo) {
    setBusyTodoId(todo.id);
    setError('');

    try {
      const updated = await toggleTodo(todo.id, !todo.isCompleted, token);
      const normalized = normalizeTodo(updated);
      setTodos((current) =>
        current.map((item) => (item.id === todo.id ? { ...item, ...normalized } : item))
      );
    } catch (err) {
      setError(err.message || 'Could not update that todo.');
    } finally {
      setBusyTodoId(null);
    }
  }

  async function handleDelete(todoId) {
    setBusyTodoId(todoId);
    setError('');

    try {
      await deleteTodo(todoId, token);
      setTodos((current) => current.filter((todo) => todo.id !== todoId));
    } catch (err) {
      setError(err.message || 'Could not delete that todo.');
    } finally {
      setBusyTodoId(null);
    }
  }

  function handleLogout() {
    logout();
    router.push('/signin');
  }

  if (!isAuthReady || (!user && token)) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-5 py-4 text-slate-700 shadow-sm">
          <Spinner dark />
          Loading dashboard...
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen px-4 py-8 sm:px-6 lg:px-8">
      <section className="mx-auto w-full max-w-3xl">
        <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium uppercase tracking-wide text-cyan-700">
              {user?.username || 'Your todos'}
            </p>
            <h1 className="mt-2 text-3xl font-semibold text-slate-950">Dashboard</h1>
          </div>
          <button
            className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
            type="button"
            onClick={handleLogout}
          >
            Logout
          </button>
        </header>

        <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <form className="flex flex-col gap-3 sm:flex-row" onSubmit={handleAddTodo}>
            <input
              className="min-h-12 flex-1 rounded-md border border-slate-300 px-4 py-3 text-slate-950 outline-none transition focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100"
              placeholder="Add a todo"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              disabled={isAdding}
            />
            <button
              className="flex min-h-12 items-center justify-center gap-2 rounded-md bg-slate-950 px-6 font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70"
              type="submit"
              disabled={isAdding}
            >
              {isAdding ? <Spinner /> : null}
              {isAdding ? 'Adding...' : 'Add'}
            </button>
          </form>

          {error ? <p className="mt-4 text-sm font-medium text-red-600">{error}</p> : null}

          <div className="mt-6 flex items-center justify-between border-b border-slate-200 pb-3 text-sm text-slate-600">
            <span>{todos.length} total</span>
            <span>{completedCount} completed</span>
          </div>

          {isFetching ? (
            <div className="flex items-center justify-center gap-3 py-12 text-slate-600">
              <Spinner dark />
              Loading todos...
            </div>
          ) : todos.length ? (
            <ul className="divide-y divide-slate-200">
              {todos.map((todo) => {
                const isBusy = busyTodoId === todo.id;

                return (
                  <li key={todo.id} className="flex items-center gap-3 py-4">
                    <button
                      className="flex min-w-0 flex-1 items-center gap-3 text-left"
                      type="button"
                      onClick={() => handleToggle(todo)}
                      disabled={isBusy}
                    >
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${
                          todo.isCompleted
                            ? 'border-emerald-600 bg-emerald-600 text-white'
                            : 'border-slate-300 bg-white text-transparent'
                        }`}
                      >
                        ✓
                      </span>
                      <span
                        className={`min-w-0 break-words text-base ${
                          todo.isCompleted
                            ? 'text-slate-500 line-through opacity-60'
                            : 'text-slate-900'
                        }`}
                      >
                        {todo.title}
                      </span>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
                          todo.isCompleted
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {todo.isCompleted ? 'Completed' : 'Pending'}
                      </span>
                    </button>
                    <button
                      className="flex h-10 min-w-20 items-center justify-center rounded-md border border-red-200 px-3 text-sm font-medium text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                      type="button"
                      onClick={() => handleDelete(todo.id)}
                      disabled={isBusy}
                    >
                      {isBusy ? <Spinner dark /> : 'Delete'}
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="py-12 text-center text-slate-500">No todos yet.</p>
          )}
        </section>
      </section>
    </main>
  );
}
