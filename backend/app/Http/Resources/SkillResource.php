<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class SkillResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $data = [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
        ];
        if ($this->relationLoaded('pivot') && $this->pivot) {
            if (isset($this->pivot->proficiency)) {
                $data['proficiency'] = $this->pivot->proficiency;
            }
            if (isset($this->pivot->required)) {
                $data['required'] = (bool) $this->pivot->required;
            }
        }

        return $data;
    }
}
