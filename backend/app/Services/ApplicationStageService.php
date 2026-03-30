<?php

namespace App\Services;

use App\Models\Application;
use App\Models\User;
use App\Notifications\ApplicationStatusChangedNotification;
use Illuminate\Support\Facades\Notification;

class ApplicationStageService
{
    public function transition(Application $application, string $toStatus, ?User $actor = null, ?string $note = null): void
    {
        $from = $application->status;
        if ($from === $toStatus) {
            return;
        }

        $application->update(['status' => $toStatus]);

        $application->stageHistories()->create([
            'from_status' => $from,
            'to_status' => $toStatus,
            'actor_user_id' => $actor?->id,
            'note' => $note,
        ]);

        Notification::send(
            $application->candidate,
            new ApplicationStatusChangedNotification($application, $from, $toStatus)
        );
    }
}
