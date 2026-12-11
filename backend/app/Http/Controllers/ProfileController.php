<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;

class ProfileController extends Controller 
{
    //Return the authenticated user's profile including their course count.
    public function show(Request $request): JsonResponse{
        $user = $request->user();

        return response()->json(['data' => [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'avatar_url' => $user->avatar_url,
            'course_count' => $user->courses()->count(),
            'created_at' => $user->created_at,
        ],]);
    }

    //Update the authenticated user's name, email, and/or avatar URL.
    public function update(Request $request): JsonResponse{
        $user = $request->user();
        $validated = $request->validate([
            'name' => ['sometimes', 'string', 'max:255'],
            'email' => ['sometimes', 'string', 'email', 'max:255', 'unique:users,email,' . $user->id],
            'avatar_url' => ['sometimes', 'nullable', 'url', 'max:2048'],
        ]);

        $user->update($validated);
        return response()->json(['data' => [
            'id'         => $user->id,
            'name'       => $user->name,
            'email'      => $user->email,
            'avatar_url' => $user->avatar_url,
        ],]);
    }

    //Change the authenticated user's password.
    //Requires the current password to prevent unauthorised changes.
    public function changePassword(Request $request): JsonResponse{
        $user = $request->user();
        $request->validate([
            'current_password' => ['required', 'string'],
            'password' => ['required', 'string', 'confirmed', Password::min(8)],
        ]);

        if (! Hash::check($request->current_password, $user->password)) {
            return response()->json([
                'message' => 'The current password is incorrect.',
                'errors' => ['current_password' => ['The current password is incorrect.']],
            ], 422);
        }

        $user->update(['password' => Hash::make($request->password)]);

        // Revoke all existing tokens so other devices are logged out.
        $user->tokens()->delete();

        // Issue a fresh token for the current device.
        $token = $user->createToken('mobile')->plainTextToken;
        return response()->json([
            'message' => 'Password updated successfully.',
            'token' => $token,
        ]);
    }

    //Permanently delete the authenticated user's account and all related data.
    public function destroy(Request $request): JsonResponse{
        $request->validate([
            'password' => ['required', 'string'],
        ]);

        $user = $request->user();
        if (! Hash::check($request->password, $user->password)) {
            return response()->json([
                'message' => 'The password is incorrect.',
                'errors' => ['password' => ['The password is incorrect.']],
            ], 422);
        }

        // Revoke all tokens before deletion.
        $user->tokens()->delete();

        // Courses and notes are cascade-deleted by the foreign key constraints.
        $user->delete();
        return response()->json(['message' => 'Account deleted successfully.']);
    }
}
