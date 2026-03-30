<?php

namespace App\Http\Controllers\Api\V1\Candidate;

use App\Http\Controllers\Controller;
use App\Http\Resources\JobPostingResource;
use App\Models\JobPosting;
use App\Services\Matching\MatchingService;
use Illuminate\Http\Request;

class RecommendationController extends Controller
{
    public function __construct(
        protected MatchingService $matching
    ) {}

    public function __invoke(Request $request)
    {
        $user = $request->user();
        $profile = $user->candidateProfile()->with('skills')->firstOrCreate(
            ['user_id' => $user->id],
            []
        );

        $jobs = JobPosting::query()
            ->published()
            ->with(['company', 'category', 'skills'])
            ->get();

        $scored = $jobs->map(function (JobPosting $job) use ($profile) {
            $result = $this->matching->scoreCandidateForJob($profile, $job);
            $job->match_score = $result['score'];
            $job->match_breakdown = $result['breakdown'];

            return $job;
        })->sortByDesc('match_score')->values();

        $page = (int) $request->query('page', 1);
        $perPage = (int) $request->query('per_page', 12);
        $slice = $scored->forPage($page, $perPage)->values();

        $savedIds = $request->user()->savedJobs()->pluck('job_id')->all();
        $slice->each(function (JobPosting $job) use ($savedIds) {
            $job->saved_by_user = in_array($job->id, $savedIds, true);
        });

        return JobPostingResource::collection($slice)->additional([
            'meta' => [
                'current_page' => $page,
                'per_page' => $perPage,
                'total' => $scored->count(),
                'last_page' => (int) max(1, ceil($scored->count() / $perPage)),
            ],
        ]);
    }
}
