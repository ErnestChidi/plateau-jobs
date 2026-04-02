<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\ActivityLog;
use App\Models\CandidateProfile;
use App\Models\PlatformSetting;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

class AdminUserController extends Controller
{
    public function index(Request $request)
    {
        $q = User::query()->with('roles')->latest();
        if ($role = $request->query('role')) {
            $q->role($role);
        }
        if ($search = $request->query('q')) {
            $q->where(function ($qq) use ($search) {
                $qq->where('name', 'like', '%'.$search.'%')
                    ->orWhere('email', 'like', '%'.$search.'%');
            });
        }

        return UserResource::collection($q->paginate(30));
    }

    public function store(Request $request)
    {
        $actor = $request->user();
        $super = $actor->hasRole('super_admin');
        $adminMayCreate = $actor->hasRole('admin')
            && PlatformSetting::bool(PlatformSetting::KEY_ADMINS_CAN_CREATE_ADMINS);

        if (! $super && ! $adminMayCreate) {
            abort(403, 'Only super admins can create users, unless a super admin has enabled admin invitations.');
        }

        $allowedRoles = $super
            ? ['candidate', 'employer', 'admin', 'super_admin']
            : ['candidate', 'employer', 'admin'];

        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', Password::defaults()],
            'role' => ['required', Rule::in($allowedRoles)],
            'phone' => ['nullable', 'string', 'max:50'],
        ]);

        $newUser = User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => $data['password'],
            'phone' => $data['phone'] ?? null,
        ]);
        $newUser->assignRole($data['role']);

        if ($data['role'] === 'candidate') {
            CandidateProfile::firstOrCreate(['user_id' => $newUser->id]);
        }

        ActivityLog::record(
            $request->user(),
            'user_created',
            'Created user '.$newUser->email,
            $newUser,
            ['role' => $data['role']]
        );

        return (new UserResource($newUser->load('roles')))->response()->setStatusCode(201);
    }

    public function update(Request $request, User $user)
    {
        if (! $request->user()->hasRole('super_admin')) {
            abort(403, 'Only super admins can update users.');
        }

        $data = $request->validate([
            'name' => ['sometimes', 'string', 'max:255'],
            'email' => ['sometimes', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
            'phone' => ['nullable', 'string', 'max:50'],
        ]);

        $before = ['name' => $user->name, 'email' => $user->email, 'phone' => $user->phone];
        $user->fill($data);
        $user->save();

        ActivityLog::record(
            $request->user(),
            'user_updated',
            'Updated user '.$user->email,
            $user,
            ['before' => $before, 'after' => $user->only(['name', 'email', 'phone'])]
        );

        return new UserResource($user->load('roles'));
    }

    public function destroy(Request $request, User $user)
    {
        if (! $request->user()->hasRole('super_admin')) {
            abort(403, 'Only super admins can remove users.');
        }

        if ($user->id === $request->user()->id) {
            return response()->json(['message' => 'You cannot delete your own account.'], 422);
        }

        if ($user->hasRole('super_admin')) {
            $count = User::role('super_admin')->count();
            if ($count <= 1) {
                return response()->json(['message' => 'Cannot delete the last super admin.'], 422);
            }
        }

        $email = $user->email;
        ActivityLog::record(
            $request->user(),
            'user_deleted',
            'Deleted user '.$email,
            $user,
            ['roles' => $user->getRoleNames()->all()]
        );

        $user->delete();

        return response()->json(['message' => 'User deleted.']);
    }

    public function updateRole(Request $request, User $user)
    {
        $data = $request->validate([
            'role' => ['required', Rule::in(['candidate', 'employer', 'admin', 'super_admin'])],
        ]);

        $actor = $request->user();

        if ($data['role'] === 'super_admin' && ! $actor->hasRole('super_admin')) {
            return response()->json(['message' => 'Only a super admin can assign the super admin role.'], 403);
        }

        if ($data['role'] === 'admin' && ! $actor->hasRole('super_admin')) {
            if (! PlatformSetting::bool(PlatformSetting::KEY_ADMINS_CAN_CREATE_ADMINS)) {
                return response()->json([
                    'message' => 'Only a super admin can assign the admin role unless admin invitations are enabled.',
                ], 403);
            }
        }

        if ($user->id === $actor->id && $data['role'] !== 'super_admin' && $user->hasRole('super_admin')) {
            $remaining = User::role('super_admin')->where('id', '!=', $user->id)->count();
            if ($remaining < 1) {
                return response()->json(['message' => 'You cannot remove the last super admin role from yourself.'], 422);
            }
        }

        $oldRoles = $user->getRoleNames()->all();
        $user->syncRoles([$data['role']]);

        ActivityLog::record(
            $actor,
            'role_changed',
            'Role changed for '.$user->email,
            $user,
            ['from' => $oldRoles, 'to' => [$data['role']]]
        );

        return new UserResource($user->load('roles'));
    }
}
