<?php

namespace App\Http\Controllers;

use App\Models\Note;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NoteController extends Controller
{
    //List all active notes for a specific course owned by the authenticated user.
    public function index(Request $request, int $courseId): JsonResponse{
        $course = $request->user()->courses()->findOrFail($courseId);
        $notes = $course->notes()->latest()->get();
        return response()->json(['data' => $notes]);
    }

    //Add a note to a course owned by the authenticated user.
    public function store(Request $request, int $courseId): JsonResponse{
        $course = $request->user()->courses()->findOrFail($courseId);
        $validated = $request->validate([
            'text' => ['required', 'string', 'max:5000'],
        ]);

        $note = $course->notes()->create(['text' => trim($validated['text'])]);
        return response()->json(['data' => $note], 201);
    }

    /*List all soft-deleted notes across all courses owned by the authenticated user.
    *Includes parent course labels so the Trash screen can identify each note.
    */ 
    public function trashed(Request $request): JsonResponse{
        $userCourseIds = $request->user()->courses()->withTrashed()->pluck('id');
        $notes = Note::onlyTrashed()
            ->whereIn('course_id', $userCourseIds)
            ->with(['course' => fn ($q) => $q
            ->withTrashed()
            ->select('id', 'code', 'title')])
            ->latest('deleted_at')
            ->get()
            ->map(fn (Note $note) => [
                'id' => $note->id,
                'text' => $note->text,
                'created_at' => $note->created_at,
                'deleted_at' => $note->deleted_at,
                'course_id' => $note->course_id,
                'course_code' => $note->course?->code,
                'course_title' => $note->course?->title,
            ]);

        return response()->json(['data' => $notes]);
    }

    //Update the text of an active note owned by the authenticated user.
    public function update(Request $request, int $id): JsonResponse{
        $note = $this->findNoteForUser($request, $id);
        $validated = $request->validate([
            'text' => ['required', 'string', 'max:5000'],
        ]);

        $note->update(['text' => trim($validated['text'])]);
        return response()->json(['data' => $note]);
    }

    /* Soft-delete a note (move to Trash).
     * Verifies the note belongs to a course owned by the authenticated user.
     */
    public function destroy(Request $request, int $id): JsonResponse{
        $note = $this->findNoteForUser($request, $id);
        $note->delete();

        return response()->json(['message' => 'Note moved to trash.']);
    }

    //Restore a soft-deleted note.
    public function restore(Request $request, int $id): JsonResponse{
        $note = $this->findTrashedNoteForUser($request, $id);
        $note->restore();

        return response()->json(['data' => $note]);
    }

    //Permanently delete a trashed note.
    public function forceDelete(Request $request, int $id): JsonResponse{
        $note = $this->findTrashedNoteForUser($request, $id);
        $note->forceDelete();

        return response()->json(['message' => 'Note permanently deleted.']);
    }

    //HELPERS
    //Find an active note that belongs to one of the user's courses
    private function findNoteForUser(Request $request, int $noteId): Note{
        $userCourseIds = $request->user()->courses()->pluck('id');

        return Note::whereIn('course_id', $userCourseIds)->findOrFail($noteId);
    }

    //Find a trashed note that belongs to one of the user's courses.
    private function findTrashedNoteForUser(Request $request, int $noteId): Note{
        $userCourseIds = $request->user()->courses()->withTrashed()->pluck('id');

        return Note::onlyTrashed()->whereIn('course_id', $userCourseIds)->findOrFail($noteId);
    }
}
