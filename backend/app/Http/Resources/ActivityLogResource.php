<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ActivityLogResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'action' => $this->action,
            'description' => $this->description,
            'properties' => $this->properties,
            'ip_address' => $this->ip_address,
            'user_agent' => $this->user_agent,
            'created_at' => $this->created_at?->toIso8601String(),
            'actor' => $this->when(
                $this->relationLoaded('actor') && $this->actor,
                fn () => [
                    'id' => $this->actor->id,
                    'name' => $this->actor->name,
                    'email' => $this->actor->email,
                ]
            ),
            'subject_user' => $this->when(
                $this->relationLoaded('subjectUser') && $this->subjectUser,
                fn () => [
                    'id' => $this->subjectUser->id,
                    'name' => $this->subjectUser->name,
                    'email' => $this->subjectUser->email,
                ]
            ),
        ];
    }
}
