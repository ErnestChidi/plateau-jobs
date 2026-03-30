<?php

namespace App\Notifications;

use App\Models\Offer;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class OfferReceivedNotification extends Notification
{
    use Queueable;

    public function __construct(public Offer $offer) {}

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        $this->offer->loadMissing('application.jobPosting');
        $job = $this->offer->application->jobPosting;

        return [
            'title' => 'You received an offer',
            'message' => "Offer for {$job->title}",
            'offer_id' => $this->offer->id,
            'application_id' => $this->offer->application_id,
        ];
    }
}
