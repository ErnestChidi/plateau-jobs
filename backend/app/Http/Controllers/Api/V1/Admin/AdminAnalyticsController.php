<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Application;
use App\Models\Company;
use App\Models\JobPosting;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class AdminAnalyticsController extends Controller
{
    public function __invoke()
    {
        $monthly = User::query()
            ->where('created_at', '>=', now()->subMonths(12))
            ->orderBy('created_at')
            ->get(['created_at'])
            ->groupBy(fn ($u) => $u->created_at->format('Y-m'))
            ->map(fn ($group, $month) => ['month' => $month, 'count' => $group->count()])
            ->values();

        return response()->json([
            'counts' => [
                'users' => User::count(),
                'candidates' => User::role('candidate')->count(),
                'employers' => User::role('employer')->count(),
                'companies' => Company::count(),
                'jobs_published' => JobPosting::where('status', 'published')->count(),
                'applications' => Application::count(),
            ],
            'applications_by_status' => Application::query()
                ->select('status', DB::raw('count(*) as count'))
                ->groupBy('status')
                ->get(),
            'users_by_month' => $monthly,
        ]);
    }
}
