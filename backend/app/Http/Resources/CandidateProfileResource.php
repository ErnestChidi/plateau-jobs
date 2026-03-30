<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CandidateProfileResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'headline' => $this->headline,
            'bio' => $this->bio,
            'years_experience' => $this->years_experience,
            'location' => $this->location,
            'salary_expectation_min' => $this->salary_expectation_min,
            'salary_expectation_max' => $this->salary_expectation_max,
            'remote_preference' => $this->remote_preference,
            'has_resume' => (bool) $this->resume_path,
            'resume_stored_filename' => $this->resume_path ? basename($this->resume_path) : null,
            'profile_completion_percent' => $this->profile_completion_percent,
            'skills' => SkillResource::collection($this->whenLoaded('skills')),
        ];
    }
}
