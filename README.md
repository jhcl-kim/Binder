# Binder
Binder is a mobile course notebook and note planner built with **Expo / React Native** and a **Laravel API**. It lets users organize courses, keep course-specific notes, and recover or permanently remove deleted items.

[Download Binder for Android (for trial/testing)](https://github.com/jhcl-kim/Binder/releases/download/v1.0.0/application-08cba15c-1963-4e93-8a0e-5a04efae4199.apk)

- **Version:** 1.0.0
- **Android APK:** [Binder v1.0.0](https://github.com/jhcl-kim/Binder/releases/download/v1.0.0/application-08cba15c-1963-4e93-8a0e-5a04efae4199.apk)
- **Production API:** https://binder-xxx.onrender.com
- **Repository:** https://github.com/jhcl-kim/Binder

## Features

### Account management
- Register and log in with email and password
- Keep the authenticated session on the device with Expo Secure Store
- Validate the stored token when the app starts
- View and update the current user profile
- Change the password, revoking existing tokens and issuing a fresh token
- Switch accounts or log out
- Permanently delete the account and its courses and notes

### Course planning
- Create courses notebook with code, title, units, year, instructor, schedule, room, and color
- Automatically assign a color when a new course has no selected color
- Search courses by title or course code
- Pull to refresh course data
- Open a course detail page with all course information
- Move courses to Trash; restore or permanently delete them later

### Notes
- Add notes to individual courses
- Edit note text
- Move notes to Trash
- Restore notes or permanently delete them
- Group trashed notes by course and display the parent course code and title

### Experience
- Light and dark themes persisted in secure local storage
- Automatic app-wide offline warning with an inline login-screen error
- Bottom navigation for Home, Add Course, Trash, and Profile
- Daily rotating advice from the Advice Slip API on the Home screen
- Loading, validation, connection, and destructive-action feedback

## App behavior
The app uses Expo Router file-based routes and is guarded in `src/app/_layout.tsx`.

- Unauthenticated users are sent to `/login`.
- Authenticated users are redirected away from `/login` and `/register`.
- `AuthContext` restores the Sanctum bearer token at launch and calls `/api/auth/me`.
- `CourseContext` loads active courses, trashed courses, and trashed notes together after authentication.
- Course mutations call the API and then refresh all course state.
- The root route (`/`) is the course dashboard.
- Pull-to-refresh reloads course data and refreshes the advice card.

## Project structure
```text
Binder/
├── backend/                     Laravel as API
│   ├── app/
│   │   ├── Http/Controllers/    Authentication, profile, course, and note endpoints
│   │   └── Models/              User, Course, and Note models
│   ├── config/cors.php          CORS configuration
│   ├── database/migrations/     Database schema
│   ├── routes/api.php           API routes
│   └── .env.example
└── frontend/                    Expo / React Native application frontend
    |── src/
    |   ├── app/                 Screen Interfaces
    |   ├── components/          Shared UI components
    |   ├── context/             Auth, course, and theme providers
    |   └── services/api.tsx     Fetch-based API client
    ├── app.json                 Expo app configuration
    ├── eas.json                 EAS preview and production profiles
```

## Technology
| Area | Technology |
|---|---|
| Mobile client | Expo 58, React Native 0.88, React 19 |
| Navigation | Expo Router |
| Local secure storage | expo-secure-store |
| Styling | React Native StyleSheet |
| Backend | Laravel 13, PHP 8.3+ |
| Authentication | Laravel Sanctum personal access tokens |
| Database | Laravel-supported database configured by `DB_*` variables |
| Android builds | Expo Application Services (EAS) |
| API hosting | Render |
| External content | Advice Slip API |

## Main routes
| Route | Purpose |
|---|---|
| `/login` | Email/password login |
| `/register` | Create an account |
| `/` | Search and view courses |
| `/add_course` | Create a course |
| `/details` | View course details and manage notes |
| `/trash` | Restore or permanently delete courses and notes |
| `/profile` | Edit profile and choose the theme |
| `/settings` | Change password, log out, or delete the account |

## API overview
All protected endpoints require:

```http
Authorization: Bearer <Sanctum token>
Accept: application/json
```

### Authentication
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Create an account and return a token |
| `POST` | `/api/auth/login` | Authenticate and return a token |
| `POST` | `/api/auth/logout` | Revoke the current token |
| `GET` | `/api/auth/me` | Return the authenticated user |

### Profile
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/profile` | Return profile and active course count |
| `PUT` | `/api/profile` | Update name, email, or avatar URL |
| `PUT` | `/api/profile/password` | Change password and replace all tokens |
| `DELETE` | `/api/profile` | Delete the account after password confirmation |

### Courses
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/courses` | List active courses and notes |
| `POST` | `/api/courses` | Create a course |
| `GET` | `/api/courses/{id}` | Show an active course |
| `PUT` | `/api/courses/{id}` | Update a course |
| `DELETE` | `/api/courses/{id}` | Move a course to Trash |
| `GET` | `/api/courses/trashed` | List trashed courses |
| `POST` | `/api/courses/{id}/restore` | Restore a course |
| `DELETE` | `/api/courses/{id}/force` | Permanently delete a course |

### Notes
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/courses/{courseId}/notes` | List active notes for a course |
| `POST` | `/api/courses/{courseId}/notes` | Create a note |
| `GET` | `/api/notes/trashed` | List trashed notes across owned courses |
| `PUT` | `/api/notes/{id}` | Update a note |
| `DELETE` | `/api/notes/{id}` | Move a note to Trash |
| `POST` | `/api/notes/{id}/restore` | Restore a note |
| `DELETE` | `/api/notes/{id}/force` | Permanently delete a note |

Course and note routes verify ownership through the authenticated user. Trashed records remain available until restored or force-deleted.

## Android installation

1. Open the [Binder v1.0.0 APK](https://github.com/jhcl-kim/Binder/releases/download/v1.0.0/application-08cba15c-1963-4e93-8a0e-5a04efae4199.apk) on an Android device.
2. Download the APK.
3. If prompted, allow installation from the browser or file manager.
4. Install and open Binder.
5. Register or log in.

The APK is not a Play Store package and may require **Install unknown apps** permission.

## Local development

### Requirements
- PHP 8.3 or newer
- Composer
- Node.js and npm
- A Laravel-supported database
- Expo CLI/EAS CLI for device builds
- Android Studio or an Android device for testing

### 1. Configure the backend
```powershell
cd backend
composer install
Copy-Item .env.example .env
php artisan key:generate
```

Set `DB_*` in `backend/.env` for your database. For a quick local SQLite setup:

```powershell
$null = New-Item database\database.sqlite -ItemType File -Force
```

Then set:

```dotenv
DB_CONNECTION=sqlite
DB_DATABASE=C:/absolute/path/to/Binder/backend/database/database.sqlite
```

Run migrations:

```powershell
php artisan migrate
php artisan serve
```

The API will normally be available at `http://127.0.0.1:8000`.

### 2. Configure the frontend
```powershell
cd ..\frontend
npm install
```

Set `frontend/.env.local`:

```dotenv
EXPO_PUBLIC_API_URL=http://127.0.0.1:8000
```

For a physical Android device on the same network, use the computer's LAN IP instead:

```dotenv
EXPO_PUBLIC_API_URL=http://192.168.1.50:8000
```

Start Expo:

```powershell
npm start
```

Useful targets:

```powershell
npm run android
npm run web
npm run lint
```

## Database behavior
- Users own courses through `user_id`.
- Courses own notes through `course_id`.
- Deleting a course or user cascades to dependent database records where configured.
- Courses and notes use Soft Deletes, so Trash is an application-level two-stage delete:
  1. Soft delete moves the item to Trash.
  2. Force delete permanently removes it.
- Account deletion requires the current password and revokes all Sanctum tokens before deleting the user.
- Password changes revoke all existing Sanctum tokens and issue a replacement token for the current device.

## Tests
The Laravel project includes the generated PHPUnit unit and feature test scaffolding.

```powershell
cd backend
composer test
```

Run frontend linting:

```powershell
cd frontend
npm run lint
```

## Current implementation notes
- The app is network-dependent; it does not provide offline course or note storage.
- Connectivity changes are monitored with React Native NetInfo. When the app is offline, a red warning banner appears and login attempts are blocked until connectivity returns.
- Registration requires a unique email and a password of at least eight characters.
- Course units must be from 1 to 30.
- Note text is limited to 5,000 characters.
- The API is bearer-token based; the Expo app stores tokens in Secure Store.
- The Home advice card depends on `api.adviceslip.com` and silently retains its fallback text if the service is unavailable.
