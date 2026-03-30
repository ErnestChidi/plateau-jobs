<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Application;
use App\Models\Company;
use App\Models\JobPosting;
use App\Models\User;

class StatsController extends Controller
{
    public function __invoke()
    {
        return response()->json([
            'open_jobs' => JobPosting::published()->count(),
            'companies' => Company::where('status', 'active')->count(),
            'candidates' => User::role('candidate')->count(),
            'applications' => Application::count(),
        ]);
    }
}
