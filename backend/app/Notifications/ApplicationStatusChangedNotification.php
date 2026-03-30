<?php

namespace App\Notifications;

use App\Models\Application;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class ApplicationStatusChangedNotification extends Notification
{
    use Queueable;

    public function __construct(
        public Application $application,
        public string $fromStatus,
        public string $toStatus
    ) {}

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        $this->application->loadMissing('jobPosting');

        return [
            'title' => 'Application status updated',
            'message' => "Your application for {$this->application->jobPosting->title} moved from {$this->fromStatus} to {$this->toStatus}.",
            'application_id' => $this->application->id,
            'job_id' => $this->application->job_id,
        ];
    }
}
