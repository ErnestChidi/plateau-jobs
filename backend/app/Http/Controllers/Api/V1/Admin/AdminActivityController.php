<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\ActivityLogResource;
use App\Models\ActivityLog;
use Illuminate\Http\Request;

class AdminActivityController extends Controller
{
    public function __invoke(Request $request)
    {
        if (! $request->user()->hasRole('super_admin')) {
            abort(403, 'Only super admins can view activity logs.');
        }

        $q = ActivityLog::query()->with(['actor', 'subjectUser'])->latest();

        if ($request->filled('actor_id')) {
            $q->where('actor_id', (int) $request->query('actor_id'));
        }

        if ($request->filled('action')) {
            $q->where('action', $request->query('action'));
        }

        return ActivityLogResource::collection($q->paginate(40));
    }
}
