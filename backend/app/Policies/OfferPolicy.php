<?php

namespace App\Policies;

use App\Models\Offer;
use App\Models\User;

class OfferPolicy
{
    public function view(User $user, Offer $offer): bool
    {
        if ($offer->application->candidate_user_id === $user->id) {
            return true;
        }
        if ($user->hasRole('admin')) {
            return true;
        }
        $job = $offer->application->jobPosting;
        $company = $user->company;

        return $user->hasRole('employer') && $company && $company->id === $job->company_id;
    }

    public function manage(User $user, Offer $offer): bool
    {
        if ($user->hasRole('admin')) {
            return true;
        }
        $job = $offer->application->jobPosting;
        $company = $user->company;

        return $user->hasRole('employer') && $company && $company->id === $job->company_id;
    }
}
