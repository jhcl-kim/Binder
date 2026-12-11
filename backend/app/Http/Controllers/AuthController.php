<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    //Register a new user and return a Sanctum token.
    public function register(Request $request): JsonResponse{
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
        ]);

        $token = $user->createToken('mobile')->plainTextToken;
        return response()->json([
            'user'  => $this->formatUser($user),
            'token' => $token,
        ], 201);
    }

    //Authenticate an existing user and return a Sanctum token.
    public function login(Request $request): JsonResponse{
        $validated = $request->validate([
            'email' => ['required', 'string', 'email'],
            'password' => ['required', 'string'],
        ]);

        if (! Auth::attempt($validated)) {
            throw ValidationException::withMessages([
                'email' => ['The provided credentials are incorrect.'],
            ]);
        }

        /** @var User $user */
        $user = Auth::user();
        $token = $user->createToken('mobile')->plainTextToken;

        return response()->json([
            'user' => $this->formatUser($user),
            'token' => $token,
        ]);
    }

    //Revoke the current token (logout).
    public function logout(Request $request): JsonResponse{
        $request->user()->currentAccessToken()->delete();
        return response()->json([
            'message'=> 'Logged out successfully.'
        ]);
    }

    //Return the authenticated user's profile.
    public function me(Request $request): JsonResponse{
        return response()->json([
            'user'=> $this->formatUser($request->user())
        ]);
    }

    //Shape the user payload sent to the client.
    private function formatUser(User $user): array{
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'avatar_url' => $user->avatar_url,
            'created_at' => $user->created_at,
        ];
    }
}
