<?php

namespace App\Services\Matching;

use App\Models\CandidateProfile;
use App\Models\JobPosting;

class MatchingService
{
    /** @return array{score: float, breakdown: array<string, float>} */
    public function scoreCandidateForJob(CandidateProfile $profile, JobPosting $job): array
    {
        $profile->loadMissing('skills');
        $job->loadMissing('skills');

        $skillScore = $this->skillsScore($profile, $job);
        $expScore = $this->experienceScore($profile, $job);
        $salaryScore = $this->salaryScore($profile, $job);
        $locationScore = $this->locationRemoteScore($profile, $job);
        $prefScore = $this->preferenceScore($profile, $job);

        $weights = config('matching.weights', [
            'skills' => 0.35,
            'experience' => 0.20,
            'salary' => 0.20,
            'location' => 0.15,
            'preferences' => 0.10,
        ]);

        $raw = $skillScore * $weights['skills']
            + $expScore * $weights['experience']
            + $salaryScore * $weights['salary']
            + $locationScore * $weights['location']
            + $prefScore * $weights['preferences'];

        $score = round(min(100, max(0, $raw)), 2);

        return [
            'score' => $score,
            'breakdown' => [
                'skills' => round($skillScore, 2),
                'experience' => round($expScore, 2),
                'salary' => round($salaryScore, 2),
                'location' => round($locationScore, 2),
                'preferences' => round($prefScore, 2),
            ],
        ];
    }

    private function skillsScore(CandidateProfile $profile, JobPosting $job): float
    {
        $jobSkills = $job->skills;
        if ($jobSkills->isEmpty()) {
            return 70.0;
        }

        $candidateIds = $profile->skills->pluck('id')->all();
        $required = $jobSkills->where('pivot.required', true);
        $pool = $required->isNotEmpty() ? $required : $jobSkills;

        $matched = $pool->filter(fn ($s) => in_array($s->id, $candidateIds, true))->count();

        return ($matched / max(1, $pool->count())) * 100;
    }

    private function experienceScore(CandidateProfile $profile, JobPosting $job): float
    {
        $min = (int) $job->min_years_experience;
        $years = (int) ($profile->years_experience ?? 0);
        if ($min <= 0) {
            return 100.0;
        }
        if ($years >= $min) {
            return 100.0;
        }

        return min(100, ($years / $min) * 100);
    }

    private function salaryScore(CandidateProfile $profile, JobPosting $job): float
    {
        $jMin = $job->salary_min;
        $jMax = $job->salary_max;
        $cMin = $profile->salary_expectation_min;
        $cMax = $profile->salary_expectation_max;

        if (! $jMin && ! $jMax) {
            return 85.0;
        }
        if (! $cMin && ! $cMax) {
            return 60.0;
        }

        $jMin = $jMin ?? $jMax ?? 0;
        $jMax = $jMax ?? $jMin ?? 0;
        $cMin = $cMin ?? $cMax ?? 0;
        $cMax = $cMax ?? $cMin ?? 0;

        $overlapMin = max($jMin, $cMin);
        $overlapMax = min($jMax, $cMax);
        if ($overlapMax < $overlapMin) {
            $gap = $overlapMin - $overlapMax;
            $scale = max($jMax - $jMin, $cMax - $cMin, 1);

            return max(0, 100 - ($gap / $scale) * 100);
        }

        $overlap = $overlapMax - $overlapMin;
        $span = max($jMax - $jMin, $cMax - $cMin, 1);

        return min(100, ($overlap / $span) * 100 + 40);
    }

    private function locationRemoteScore(CandidateProfile $profile, JobPosting $job): float
    {
        $jl = strtolower(trim((string) $job->location));
        $cl = strtolower(trim((string) $profile->location));
        if ($jl !== '' && $cl !== '' && ($jl === $cl || str_contains($jl, $cl) || str_contains($cl, $jl))) {
            return 95.0;
        }

        return 55.0;
    }

    private function preferenceScore(CandidateProfile $profile, JobPosting $job): float
    {
        $prefs = ['remote' => 1, 'hybrid' => 2, 'onsite' => 3, 'flexible' => 0];
        $policies = ['remote' => 1, 'hybrid' => 2, 'onsite' => 3, 'flexible' => 0];

        $p = $prefs[$profile->remote_preference ?? 'flexible'] ?? 0;
        $j = $policies[$job->remote_policy ?? 'flexible'] ?? 0;
        if ($p === 0 || $j === 0) {
            return 90.0;
        }
        $diff = abs($p - $j);

        return max(40, 100 - $diff * 25);
    }
}
