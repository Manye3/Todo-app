const API_URL = process.env.NEXT_PUBLIC_STRAPI_URL || 'http://localhost:1337';

function friendlyMessage(payload, fallback) {
  return payload?.error?.message || payload?.message || fallback;
}

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  let payload = null;

  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    throw new Error(friendlyMessage(payload, 'Something went wrong. Please try again.'));
  }

  return payload;
}

function authHeaders(token) {
  return {
    Authorization: `Bearer ${token}`,
  };
}

export async function registerUser(username, email, password) {
  return request('/api/auth/local/register', {
    method: 'POST',
    body: JSON.stringify({ username, email, password }),
  });
}

export async function loginUser(identifier, password) {
  return request('/api/auth/local', {
    method: 'POST',
    body: JSON.stringify({ identifier, password }),
  });
}

export async function getCurrentUser(token) {
  return request('/api/users/me', {
    headers: authHeaders(token),
  });
}

export async function fetchTodos(userId, token) {
  const params = new URLSearchParams({
    'filters[user][id][$eq]': String(userId),
    populate: '*',
  });

  const payload = await request(`/api/todos?${params.toString()}`, {
    headers: authHeaders(token),
  });

  return payload.data || [];
}

export async function createTodo(title, userId, token) {
  const payload = await request('/api/todos', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify({
      data: {
        title,
        user: userId,
      },
    }),
  });

  return payload.data;
}

export async function toggleTodo(todoId, isCompleted, token) {
  const payload = await request(`/api/todos/${todoId}`, {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify({
      data: {
        isCompleted,
      },
    }),
  });

  return payload.data;
}

export async function deleteTodo(todoId, token) {
  await request(`/api/todos/${todoId}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  });
}
