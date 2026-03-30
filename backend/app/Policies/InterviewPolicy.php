<?php

namespace App\Policies;

use App\Models\Interview;
use App\Models\User;

class InterviewPolicy
{
    public function manage(User $user, Interview $interview): bool
    {
        if ($user->hasRole('admin')) {
            return true;
        }
        $job = $interview->application->jobPosting;
        $company = $user->company;

        return $user->hasRole('employer') && $company && $company->id === $job->company_id;
    }

    public function view(User $user, Interview $interview): bool
    {
        if ($interview->application->candidate_user_id === $user->id) {
            return true;
        }

        return $this->manage($user, $interview);
    }
}
