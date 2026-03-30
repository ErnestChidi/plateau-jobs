<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OfferResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'salary_amount' => $this->salary_amount,
            'compensation_summary' => $this->compensation_summary,
            'start_date' => $this->start_date?->format('Y-m-d'),
            'status' => $this->status,
            'message' => $this->message,
            'created_at' => $this->created_at->toIso8601String(),
        ];
    }
}
