<?php

namespace App\Http\Controllers\Api\V1\Employer;

use App\Http\Controllers\Controller;
use App\Http\Resources\CandidateProfileResource;
use App\Http\Resources\UserResource;
use App\Models\CandidateProfile;
use App\Models\JobPosting;
use App\Services\Matching\MatchingService;
use Illuminate\Http\Request;

class MatchedCandidateController extends Controller
{
    public function __construct(
        protected MatchingService $matching
    ) {}

    public function __invoke(Request $request, JobPosting $job)
    {
        $this->authorize('manageApplications', $job);

        $job->loadMissing('skills');
        $profiles = CandidateProfile::query()->with(['user', 'skills'])->get();

        $rows = $profiles->map(function (CandidateProfile $profile) use ($job) {
            $result = $this->matching->scoreCandidateForJob($profile, $job);

            return [
                'match_score' => $result['score'],
                'match_breakdown' => $result['breakdown'],
                'user' => (new UserResource($profile->user))->resolve(request()),
                'profile' => (new CandidateProfileResource($profile))->resolve(request()),
            ];
        })->sortByDesc('match_score')->values();

        return response()->json(['data' => $rows]);
    }
}
