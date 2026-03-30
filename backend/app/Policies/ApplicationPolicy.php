<?php

namespace App\Policies;

use App\Models\Application;
use App\Models\User;

class ApplicationPolicy
{
    public function view(User $user, Application $application): bool
    {
        if ($user->hasRole('admin')) {
            return true;
        }
        if ($application->candidate_user_id === $user->id) {
            return true;
        }

        $job = $application->jobPosting;
        $company = $user->company;

        return $user->hasRole('employer') && $company && $company->id === $job->company_id;
    }

    public function updateStatus(User $user, Application $application): bool
    {
        if ($user->hasRole('admin')) {
            return true;
        }
        $job = $application->jobPosting;
        $company = $user->company;

        return $user->hasRole('employer') && $company && $company->id === $job->company_id;
    }
}
