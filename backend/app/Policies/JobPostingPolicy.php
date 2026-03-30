<?php

namespace App\Policies;

use App\Models\JobPosting;
use App\Models\User;

class JobPostingPolicy
{
    public function view(?User $user, JobPosting $job): bool
    {
        if ($job->status === 'published') {
            return true;
        }

        return $user && ($user->hasRole('admin') || $this->ownsCompanyJob($user, $job));
    }

    public function update(User $user, JobPosting $job): bool
    {
        return $user->hasRole('admin') || $this->ownsCompanyJob($user, $job);
    }

    public function delete(User $user, JobPosting $job): bool
    {
        return $user->hasRole('admin') || $this->ownsCompanyJob($user, $job);
    }

    public function manageApplications(User $user, JobPosting $job): bool
    {
        return $user->hasRole('admin') || $this->ownsCompanyJob($user, $job);
    }

    private function ownsCompanyJob(User $user, JobPosting $job): bool
    {
        $company = $user->company;

        return $company && $company->id === $job->company_id;
    }
}
