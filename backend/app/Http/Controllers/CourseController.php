<?php

namespace App\Http\Controllers;

use App\Models\Course;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CourseController extends Controller 
{
    // Colour palette cycled when assigning a badge colour to a new course.
    private const COLORS = [
        '#2563EB', 
        '#7C3AED', 
        '#0891B2', 
        '#059669', 
        '#D97706', 
        '#DC2626', 
        '#B91C1C', 
        '#F97316', 
        '#FACC15', 
        '#65A30D', 
        '#14B8A6', 
        '#0EA5E9', 
        '#8B5CF6', 
        '#EC4899', 
        '#F43F5E'
    ];

    //List all active (non-trashed) courses for the authenticated user.
    public function index(Request $request): JsonResponse{
        $courses = $request->user()->courses()->with('notes')->latest()->get();
        return response()->json(['data' => $courses]);
    }

    //Create a new course owned by the authenticated user.
    public function store(Request $request): JsonResponse{
        $validated = $request->validate([
            'code' => ['required', 'string', 'max:20'],
            'title' => ['required', 'string', 'max:255'],
            'units' => ['required', 'integer', 'min:1', 'max:30'],
            'year' => ['nullable', 'string', 'max:50'],
            'instructor' => ['nullable', 'string', 'max:255'],
            'schedule' => ['nullable', 'string', 'max:255'],
            'room' => ['nullable', 'string', 'max:100'],
            'color' => ['nullable', 'string', 'regex:/^#[0-9A-Fa-f]{6}$/'],
        ]);

        // Use the selected colour, or pick one automatically when none is sent.
        $courseCount = $request->user()->courses()->withTrashed()->count();
        $color = $validated['color'] ?? self::COLORS[$courseCount % count(self::COLORS)];

        $course = $request->user()->courses()->create([
            'code' => strtoupper(trim($validated['code'])),
            'title' => trim($validated['title']),
            'units' => $validated['units'],
            'year' => $validated['year'] ?? '1st Year',
            'instructor' => $validated['instructor'] ?? 'TBA',
            'schedule' => $validated['schedule'] ?? 'TBA',
            'room' => $validated['room'] ?? 'TBA',
            'color' => $color,
        ]);

        return response()->json(['data' => $course->load('notes')], 201);
    }

    //Show a single active course belonging to the authenticated user.
    public function show(Request $request, int $id): JsonResponse{
        $course = $request->user()->courses()->with('notes')->findOrFail($id);
        return response()->json(['data' => $course]);
    }

    //Update a course's details.
    public function update(Request $request, int $id): JsonResponse{
        $course = $request->user()->courses()->findOrFail($id);
        $validated = $request->validate([
            'code' => ['sometimes', 'string', 'max:20'],
            'title' => ['sometimes', 'string', 'max:255'],
            'units' => ['sometimes', 'integer', 'min:1', 'max:30'],
            'year' => ['sometimes', 'string', 'max:50'],
            'instructor' => ['sometimes', 'string', 'max:255'],
            'schedule' => ['sometimes', 'string', 'max:255'],
            'room' => ['sometimes', 'string', 'max:100'],
            'color' => ['sometimes', 'string', 'regex:/^#[0-9A-Fa-f]{6}$/'],
        ]);

        if (isset($validated['code'])) {
            $validated['code'] = strtoupper(trim($validated['code']));
        }

        $course->update($validated);
        return response()->json(['data' => $course->load('notes')]);
    }

    //Soft-delete a course (move to Trash).
    public function destroy(Request $request, int $id): JsonResponse{
        $course = $request->user()->courses()->findOrFail($id);
        $course->delete();

        return response()->json(['message' => 'Course moved to trash.']);
    }

    //List soft-deleted courses for the authenticated user.
    public function trashed(Request $request): JsonResponse{
        $courses = $request->user()->courses()->onlyTrashed()->latest('deleted_at')->get();

        return response()->json(['data' => $courses]);
    }

    //Restore a soft-deleted course.
    public function restore(Request $request, int $id): JsonResponse{
        $course = $request->user()->courses()->onlyTrashed()->findOrFail($id);
        $course->restore();

        return response()->json(['data' => $course->load('notes')]);
    }

    //Permanently delete a trashed course.
    public function forceDelete(Request $request, int $id): JsonResponse{
        $course = $request->user()->courses()->onlyTrashed()->findOrFail($id);
        $course->forceDelete();

        return response()->json(['message' => 'Course permanently deleted.']);
    }
}
