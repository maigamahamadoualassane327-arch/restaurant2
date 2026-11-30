<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class UserController extends Controller
{
    public function index()
    {
        return response()->json(
            User::orderBy('id')->get(['id', 'name', 'email', 'role', 'created_at'])
        );
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255|unique:users,email',
            'password' => 'required|string|min:8',
            'role' => 'required|in:client,cook,admin',
        ]);

        $user = new User();
        $user->name = $validated['name'];
        $user->email = $validated['email'];
        $user->password = Hash::make($validated['password']);
        $user->role = $validated['role'];
        $user->save();

        return response()->json([
            'message' => 'Utilisateur créé avec succès !',
            'data' => $user->only(['id', 'name', 'email', 'role']),
        ], 201);
    }

    public function update(Request $request, User $user)
    {
        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'email' => 'sometimes|email|max:255|unique:users,email,' . $user->id,
            'password' => 'nullable|string|min:8',
            'role' => 'sometimes|in:client,cook,admin',
        ]);

        // On ne peut pas se retirer soi-même les droits d'administrateur
        if ((int) $user->id === (int) $request->user()->id
            && isset($validated['role'])
            && $validated['role'] !== $user->role) {
            return response()->json([
                'message' => 'Vous ne pouvez pas modifier votre propre rôle.',
            ], 422);
        }

        foreach (['name', 'email', 'role'] as $field) {
            if (isset($validated[$field])) {
                $user->$field = $validated[$field];
            }
        }

        if (! empty($validated['password'])) {
            $user->password = Hash::make($validated['password']);
        }

        $user->save();

        return response()->json([
            'message' => 'Utilisateur modifié avec succès !',
            'data' => $user->only(['id', 'name', 'email', 'role']),
        ]);
    }

    public function destroy(Request $request, User $user)
    {
        if ((int) $user->id === (int) $request->user()->id) {
            return response()->json([
                'message' => 'Vous ne pouvez pas supprimer votre propre compte.',
            ], 422);
        }

        if (Order::where('user_id', $user->id)->exists()) {
            return response()->json([
                'message' => 'Cet utilisateur a passé des commandes : il ne peut pas être supprimé.',
            ], 422);
        }

        $user->delete();

        return response()->json(['message' => 'Utilisateur supprimé avec succès !']);
    }
}
