import * as SecureStore from 'expo-secure-store';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8000';

// ---------------------------------------------------------------------------
// Core fetch helper
// ---------------------------------------------------------------------------

async function request(method: string, path: string, body?: object) {
  const token = await SecureStore.getItemAsync('token');

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE_URL}/api${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const responseText = await res.text();
  let data: any;

  try {
    data = JSON.parse(responseText);
  } catch {
    throw new Error(`The server returned an invalid response (HTTP ${res.status}). Check the API URL and Laravel server.`);
  }

  if (!res.ok) {
    throw new Error(data.message ?? 'Something went wrong.');
  }

  return data;
}

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

export function apiRegister(name: string, email: string, password: string, password_confirmation: string) {
  return request('POST', '/auth/register', { name, email, password, password_confirmation });
}

export function apiLogin(email: string, password: string) {
  return request('POST', '/auth/login', { email, password });
}

export function apiLogout() {
  return request('POST', '/auth/logout');
}

export function apiMe() {
  return request('GET', '/auth/me');
}

// ---------------------------------------------------------------------------
// Profile
// ---------------------------------------------------------------------------

export function apiGetProfile() {
  return request('GET', '/profile');
}

export function apiUpdateProfile(data: { name?: string; email?: string; avatar_url?: string }) {
  return request('PUT', '/profile', data);
}

export function apiChangePassword(current_password: string, password: string, password_confirmation: string) {
  return request('PUT', '/profile/password', { current_password, password, password_confirmation });
}

export function apiDeleteAccount(password: string) {
  return request('DELETE', '/profile', { password });
}

// ---------------------------------------------------------------------------
// Courses
// ---------------------------------------------------------------------------

export function apiGetCourses() {
  return request('GET', '/courses');
}

export function apiGetCourse(id: number) {
  return request('GET', `/courses/${id}`);
}

export function apiCreateCourse(data: {
  code: string;
  title: string;
  units: number;
  year?: string;
  instructor?: string;
  schedule?: string;
  room?: string;
  color?: string;
}) {
  return request('POST', '/courses', data);
}

export function apiUpdateCourse(id: number, data: object) {
  return request('PUT', `/courses/${id}`, data);
}

export function apiDeleteCourse(id: number) {
  return request('DELETE', `/courses/${id}`);
}

export function apiGetTrashedCourses() {
  return request('GET', '/courses/trashed');
}

export function apiRestoreCourse(id: number) {
  return request('POST', `/courses/${id}/restore`);
}

export function apiForceDeleteCourse(id: number) {
  return request('DELETE', `/courses/${id}/force`);
}

// ---------------------------------------------------------------------------
// Notes
// ---------------------------------------------------------------------------

export function apiGetNotes(courseId: number) {
  return request('GET', `/courses/${courseId}/notes`);
}

export function apiCreateNote(courseId: number, text: string) {
  return request('POST', `/courses/${courseId}/notes`, { text });
}

export function apiUpdateNote(noteId: number, text: string) {
  return request('PUT', `/notes/${noteId}`, { text });
}

export function apiDeleteNote(noteId: number) {
  return request('DELETE', `/notes/${noteId}`);
}

export function apiGetTrashedNotes() {
  return request('GET', '/notes/trashed');
}

export function apiRestoreNote(noteId: number) {
  return request('POST', `/notes/${noteId}/restore`);
}

export function apiForceDeleteNote(noteId: number) {
  return request('DELETE', `/notes/${noteId}/force`);
}
