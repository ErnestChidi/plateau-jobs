<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class JobPostingResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'slug' => $this->slug,
            'description' => $this->description,
            'employment_type' => $this->employment_type,
            'location' => $this->location,
            'salary_min' => $this->salary_min,
            'salary_max' => $this->salary_max,
            'remote_policy' => $this->remote_policy,
            'min_years_experience' => $this->min_years_experience,
            'status' => $this->status,
            'published_at' => $this->published_at?->toIso8601String(),
            'expires_at' => $this->expires_at?->toIso8601String(),
            'company' => new CompanyResource($this->whenLoaded('company')),
            'category' => new CategoryResource($this->whenLoaded('category')),
            'skills' => SkillResource::collection($this->whenLoaded('skills')),
            'match_score' => $this->when(isset($this->match_score), $this->match_score),
            'match_breakdown' => $this->when(isset($this->match_breakdown), $this->match_breakdown),
            'saved' => $this->when(isset($this->saved_by_user), (bool) $this->saved_by_user),
            'applications_count' => $this->when(isset($this->applications_count), (int) $this->applications_count),
        ];
    }
}
