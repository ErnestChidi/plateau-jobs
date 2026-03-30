<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ApplicationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'status' => $this->status,
            'match_score' => $this->match_score,
            'match_breakdown' => $this->match_breakdown,
            'has_cover_letter' => (bool) $this->cover_letter_path,
            'created_at' => $this->created_at->toIso8601String(),
            'job' => new JobPostingResource($this->whenLoaded('jobPosting')),
            'candidate' => new UserResource($this->whenLoaded('candidate')),
            'candidate_profile' => $this->when(
                $this->relationLoaded('candidate')
                    && $this->candidate
                    && $this->candidate->relationLoaded('candidateProfile')
                    && $this->candidate->candidateProfile,
                fn () => new CandidateProfileResource($this->candidate->candidateProfile)
            ),
            'stage_histories' => ApplicationStageHistoryResource::collection($this->whenLoaded('stageHistories')),
            'interviews' => InterviewResource::collection($this->whenLoaded('interviews')),
            'offers' => OfferResource::collection($this->whenLoaded('offers')),
        ];
    }
}
