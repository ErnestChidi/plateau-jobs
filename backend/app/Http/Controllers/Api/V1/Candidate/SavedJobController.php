<?php

namespace App\Http\Controllers\Api\V1\Candidate;

use App\Http\Controllers\Controller;
use App\Http\Resources\JobPostingResource;
use App\Models\JobPosting;
use App\Models\SavedJob;
use Illuminate\Http\Request;

class SavedJobController extends Controller
{
    public function index(Request $request)
    {
        $ids = $request->user()->savedJobs()->pluck('job_id');
        $jobs = JobPosting::query()
            ->published()
            ->whereIn('id', $ids)
            ->with(['company', 'category', 'skills'])
            ->latest()
            ->paginate(20);
        $jobs->getCollection()->transform(fn (JobPosting $j) => tap($j, fn () => $j->saved_by_user = true));

        return JobPostingResource::collection($jobs);
    }

    public function ids(Request $request)
    {
        return response()->json([
            'job_ids' => $request->user()->savedJobs()->pluck('job_id')->values(),
        ]);
    }

    public function store(Request $request, JobPosting $job)
    {
        if ($job->status !== 'published') {
            abort(404);
        }
        SavedJob::firstOrCreate([
            'user_id' => $request->user()->id,
            'job_id' => $job->id,
        ]);

        return response()->json(['message' => 'Saved.']);
    }

    public function destroy(Request $request, JobPosting $job)
    {
        $request->user()->savedJobs()->where('job_id', $job->id)->delete();

        return response()->json(['message' => 'Removed.']);
    }
}
