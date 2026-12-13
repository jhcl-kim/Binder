# Binder Course Planner Mobile App

Expo React Native mobile app for the existing Laravel backend in `../backend`.

## Setup

1. Start the Laravel API from the `backend` folder:

   ```bash
   php artisan migrate
   php artisan serve --host=0.0.0.0
   ```

2. In `frontend/.env`, set `EXPO_PUBLIC_API_URL` to the Laravel server address.
   - Physical phone: use your computer's LAN address, such as `http://192.168.1.10:8000`.
   - Android emulator: use `http://10.0.2.2:8000`.
   - Web browser on the same computer: use `http://localhost:8000`.

3. Start the mobile app:

   ```bash
   npm install
   npx expo start
   ```

Open the QR code with Expo Go on a phone connected to the same Wi-Fi network.

## Features

- Register, log in, and keep the Sanctum token in Expo SecureStore.
- Create, view, search, and trash courses.
- Create, edit, trash, restore, and permanently delete notes.
- Restore or permanently delete courses from Trash.
- Update profile details and password.
- Loading messages, API error messages, and pull-to-refresh.

## API Summary

Send `Accept: application/json` on every request. Protected routes also need:

```text
Authorization: Bearer YOUR_SANCTUM_TOKEN
```

| Method | Route | Purpose / body |
| --- | --- | --- |
| POST | `/api/auth/register` | `{ name, email, password, password_confirmation }` |
| POST | `/api/auth/login` | `{ email, password }` |
| POST | `/api/auth/logout` | Log out (protected) |
| GET | `/api/auth/me` | Current user (protected) |
| GET, POST | `/api/courses` | List courses; create with `code`, `title`, `units` and optional details (protected) |
| GET, PUT, DELETE | `/api/courses/{id}` | View, update, or move a course to Trash (protected) |
| GET | `/api/courses/trashed` | List deleted courses (protected) |
| POST | `/api/courses/{id}/restore` | Restore a course (protected) |
| DELETE | `/api/courses/{id}/force` | Permanently delete a course (protected) |
| GET, POST | `/api/courses/{courseId}/notes` | List or create notes; create body is `{ text }` (protected) |
| PUT, DELETE | `/api/notes/{id}` | Update or move a note to Trash (protected) |
| GET | `/api/notes/trashed` | List deleted notes (protected) |
| POST | `/api/notes/{id}/restore` | Restore a note (protected) |
| DELETE | `/api/notes/{id}/force` | Permanently delete a note (protected) |
| GET, PUT | `/api/profile` | View or update profile (protected) |
| PUT | `/api/profile/password` | `{ current_password, password, password_confirmation }` (protected) |
| DELETE | `/api/profile` | `{ password }` (protected) |
