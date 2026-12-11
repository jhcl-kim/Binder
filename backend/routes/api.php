<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\CourseController;
use App\Http\Controllers\NoteController;
use App\Http\Controllers\ProfileController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Public routes — no token required
|--------------------------------------------------------------------------
*/
Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
});

/*
|--------------------------------------------------------------------------
| Protected routes — Sanctum token required
|--------------------------------------------------------------------------
*/
Route::middleware('auth:sanctum')->group(function () {

    // Auth
    Route::prefix('auth')->group(function () {
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::get('/me', [AuthController::class, 'me']);
    });

    // Profile
    Route::prefix('profile')->group(function () {
        Route::get('/', [ProfileController::class, 'show']);
        Route::put('/', [ProfileController::class, 'update']);
        Route::put('/password', [ProfileController::class, 'changePassword']);
        Route::delete('/', [ProfileController::class, 'destroy']);
    });

    // Courses
    Route::prefix('courses')->group(function () {
        Route::get('/', [CourseController::class, 'index']);
        Route::post('/', [CourseController::class, 'store']);
        Route::get('/trashed', [CourseController::class, 'trashed']);   // before {id} to avoid route clash
        Route::get('/{id}', [CourseController::class, 'show']);
        Route::put('/{id}', [CourseController::class, 'update']);
        Route::delete('/{id}', [CourseController::class, 'destroy']);
        Route::post('/{id}/restore', [CourseController::class, 'restore']);
        Route::delete('/{id}/force', [CourseController::class, 'forceDelete']);

        // Notes nested under a course
        Route::get('/{courseId}/notes', [NoteController::class, 'index']);
        Route::post('/{courseId}/notes', [NoteController::class, 'store']);
    });

    // Notes (standalone — update, trash, restore, force-delete)
    Route::prefix('notes')->group(function () {
        Route::get('/trashed', [NoteController::class, 'trashed']);
        Route::put('/{id}', [NoteController::class, 'update']);
        Route::post('/{id}/restore', [NoteController::class, 'restore']);
        Route::delete('/{id}', [NoteController::class, 'destroy']);
        Route::delete('/{id}/force', [NoteController::class, 'forceDelete']);
    });
});
