<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\ApplicationResource;
use App\Models\Application;
use Illuminate\Http\Request;

class AdminApplicationController extends Controller
{
    public function index(Request $request)
    {
        $q = Application::query()
            ->with(['jobPosting.company', 'candidate', 'candidate.candidateProfile.skills'])
            ->latest();
        if ($status = $request->query('status')) {
            $q->where('status', $status);
        }

        return ApplicationResource::collection($q->paginate(40));
    }
}
