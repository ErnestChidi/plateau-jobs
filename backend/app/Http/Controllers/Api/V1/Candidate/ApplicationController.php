<?php

namespace App\Http\Controllers\Api\V1\Candidate;

use App\Http\Controllers\Controller;
use App\Http\Resources\ApplicationResource;
use App\Models\Application;
use App\Models\JobPosting;
use App\Services\ApplicationStageService;
use App\Services\FileUploadService;
use App\Services\Matching\MatchingService;
use Illuminate\Http\Request;

class ApplicationController extends Controller
{
    public function __construct(
        protected MatchingService $matching,
        protected FileUploadService $files,
        protected ApplicationStageService $stages
    ) {}

    public function index(Request $request)
    {
        $apps = Application::query()
            ->where('candidate_user_id', $request->user()->id)
            ->with(['jobPosting.company', 'jobPosting.category', 'stageHistories', 'interviews', 'offers'])
            ->latest()
            ->paginate(20);

        return ApplicationResource::collection($apps);
    }

    public function show(Request $request, Application $application)
    {
        $this->authorize('view', $application);
        $application->load([
            'jobPosting.company', 'jobPosting.category', 'jobPosting.skills',
            'stageHistories', 'interviews', 'offers',
        ]);

        return new ApplicationResource($application);
    }

    public function store(Request $request, JobPosting $job)
    {
        if ($job->status !== 'published') {
            abort(404);
        }

        $request->validate([
            'cover_letter' => ['nullable', 'file', 'mimes:pdf,doc,docx,txt', 'max:5120'],
        ]);

        $user = $request->user();
        $profile = $user->candidateProfile()->with('skills')->firstOrCreate(
            ['user_id' => $user->id],
            []
        );
        $match = $this->matching->scoreCandidateForJob($profile, $job);

        $coverPath = null;
        if ($request->hasFile('cover_letter')) {
            $coverPath = $this->files->storeCoverLetter($request->file('cover_letter'), $request->user()->id);
        }

        if (Application::where('job_id', $job->id)->where('candidate_user_id', $request->user()->id)->exists()) {
            return response()->json(['message' => 'You have already applied to this job.'], 422);
        }

        $application = Application::create([
            'job_id' => $job->id,
            'candidate_user_id' => $request->user()->id,
            'status' => 'applied',
            'cover_letter_path' => $coverPath,
            'match_score' => $match['score'],
            'match_breakdown' => $match['breakdown'],
        ]);

        $application->stageHistories()->create([
            'from_status' => null,
            'to_status' => 'applied',
            'actor_user_id' => $request->user()->id,
            'note' => 'Submitted application',
        ]);

        $application->load(['jobPosting.company', 'jobPosting.category']);

        return (new ApplicationResource($application))->response()->setStatusCode(201);
    }

    public function respondOffer(Request $request, Application $application)
    {
        $this->authorize('view', $application);

        $data = $request->validate([
            'offer_id' => ['required', 'exists:offers,id'],
            'decision' => ['required', 'in:accepted,declined'],
        ]);

        $offer = $application->offers()->where('id', $data['offer_id'])->firstOrFail();
        if ($offer->status !== 'pending') {
            return response()->json(['message' => 'Offer already resolved.'], 422);
        }

        $offer->update(['status' => $data['decision']]);

        if ($data['decision'] === 'accepted') {
            $this->stages->transition($application, 'hired', $request->user(), 'Offer accepted');
        }

        return response()->json(['message' => 'Updated.', 'offer' => $offer]);
    }
}
