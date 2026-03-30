<?php

namespace App\Notifications;

use App\Models\Interview;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class InterviewScheduledNotification extends Notification
{
    use Queueable;

    public function __construct(public Interview $interview) {}

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        $this->interview->loadMissing('application.jobPosting');
        $job = $this->interview->application->jobPosting;

        return [
            'title' => 'Interview scheduled',
            'message' => "Interview for {$job->title} on ".$this->interview->scheduled_at->toIso8601String(),
            'interview_id' => $this->interview->id,
            'application_id' => $this->interview->application_id,
        ];
    }
}
