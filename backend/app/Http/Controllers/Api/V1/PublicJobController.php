<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\JobPostingResource;
use App\Models\JobPosting;
use Illuminate\Http\Request;

class PublicJobController extends Controller
{
    public function index(Request $request)
    {
        $q = JobPosting::query()
            ->published()
            ->with(['company', 'category', 'skills']);

        if ($search = $request->query('q')) {
            $q->where(function ($qq) use ($search) {
                $qq->where('title', 'like', '%'.$search.'%')
                    ->orWhere('description', 'like', '%'.$search.'%');
            });
        }
        if ($cat = $request->query('category')) {
            $q->whereHas('category', fn ($c) => $c->where('slug', $cat)->orWhere('id', $cat));
        }
        if ($loc = $request->query('location')) {
            $q->where('location', 'like', '%'.$loc.'%');
        }
        if ($request->query('remote') === '1' || $request->query('remote') === 'true') {
            $q->whereIn('remote_policy', ['remote', 'hybrid', 'flexible']);
        }
        if ($request->filled('salary_min')) {
            $q->where(function ($qq) use ($request) {
                $qq->whereNull('salary_max')
                    ->orWhere('salary_max', '>=', (int) $request->query('salary_min'));
            });
        }

        $jobs = $q->latest('published_at')->paginate((int) $request->query('per_page', 12));

        $user = $request->user();
        if ($user) {
            $savedIds = $user->savedJobs()->pluck('job_id')->all();
            $jobs->getCollection()->transform(function (JobPosting $job) use ($savedIds) {
                $job->saved_by_user = in_array($job->id, $savedIds, true);

                return $job;
            });
        }

        return JobPostingResource::collection($jobs);
    }

    public function show(Request $request, string $slug)
    {
        $job = JobPosting::query()
            ->published()
            ->where('slug', $slug)
            ->with(['company', 'category', 'skills'])
            ->firstOrFail();

        $user = $request->user();
        if ($user) {
            $job->saved_by_user = $user->savedJobs()->where('job_id', $job->id)->exists();
        }

        return new JobPostingResource($job);
    }

    public function featured()
    {
        $jobs = JobPosting::query()
            ->published()
            ->with(['company', 'category'])
            ->latest('published_at')
            ->limit(6)
            ->get();

        return JobPostingResource::collection($jobs);
    }
}
