<?php

namespace App\Http\Controllers\Api\V1\Employer;

use App\Http\Controllers\Controller;
use App\Http\Resources\ApplicationResource;
use App\Models\Application;
use App\Models\Interview;
use App\Models\JobPosting;
use App\Models\Offer;
use App\Notifications\InterviewScheduledNotification;
use App\Notifications\OfferReceivedNotification;
use App\Services\ApplicationStageService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Notification;
use Illuminate\Validation\Rule;

class ApplicationManageController extends Controller
{
    public function __construct(
        protected ApplicationStageService $stages
    ) {}

    public function index(Request $request, JobPosting $job)
    {
        $this->authorize('manageApplications', $job);

        $apps = Application::query()
            ->where('job_id', $job->id)
            ->with(['candidate', 'candidate.candidateProfile.skills', 'stageHistories', 'interviews', 'offers'])
            ->latest()
            ->paginate(30);

        return ApplicationResource::collection($apps);
    }

    public function updateStatus(Request $request, Application $application)
    {
        $this->authorize('updateStatus', $application);

        $data = $request->validate([
            'status' => ['required', Rule::in([
                'applied', 'reviewing', 'shortlisted', 'interview', 'offer', 'rejected', 'hired',
            ])],
            'note' => ['nullable', 'string', 'max:2000'],
        ]);

        $this->stages->transition($application, $data['status'], $request->user(), $data['note'] ?? null);
        $application->load(['jobPosting.company', 'candidate', 'candidate.candidateProfile.skills', 'stageHistories']);

        return new ApplicationResource($application);
    }

    public function scheduleInterview(Request $request, Application $application)
    {
        $this->authorize('updateStatus', $application);

        $data = $request->validate([
            'scheduled_at' => ['required', 'date'],
            'duration_minutes' => ['nullable', 'integer', 'min:15', 'max:480'],
            'type' => ['nullable', Rule::in(['video', 'in_person', 'phone'])],
            'location_or_link' => ['nullable', 'string', 'max:2000'],
            'notes' => ['nullable', 'string', 'max:5000'],
        ]);

        $interview = Interview::create([
            'application_id' => $application->id,
            'scheduled_at' => $data['scheduled_at'],
            'duration_minutes' => $data['duration_minutes'] ?? 60,
            'type' => $data['type'] ?? 'video',
            'location_or_link' => $data['location_or_link'] ?? null,
            'notes' => $data['notes'] ?? null,
            'status' => 'scheduled',
        ]);

        $this->stages->transition($application, 'interview', $request->user(), 'Interview scheduled');

        Notification::send($application->candidate, new InterviewScheduledNotification($interview));

        return response()->json(['interview' => $interview], 201);
    }

    public function sendOffer(Request $request, Application $application)
    {
        $this->authorize('updateStatus', $application);

        $data = $request->validate([
            'salary_amount' => ['nullable', 'integer', 'min:0'],
            'compensation_summary' => ['nullable', 'string', 'max:500'],
            'start_date' => ['nullable', 'date'],
            'message' => ['nullable', 'string', 'max:5000'],
        ]);

        $offer = Offer::create([
            'application_id' => $application->id,
            'salary_amount' => $data['salary_amount'] ?? null,
            'compensation_summary' => $data['compensation_summary'] ?? null,
            'start_date' => $data['start_date'] ?? null,
            'message' => $data['message'] ?? null,
            'status' => 'pending',
        ]);

        $this->stages->transition($application, 'offer', $request->user(), 'Offer extended');

        Notification::send($application->candidate, new OfferReceivedNotification($offer));

        return response()->json(['offer' => $offer], 201);
    }
}
