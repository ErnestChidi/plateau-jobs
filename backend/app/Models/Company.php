<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Company extends Model
{
    protected $fillable = [
        'user_id', 'name', 'slug', 'description', 'website', 'logo_path', 'location', 'status',
    ];

    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    /** @return HasMany<JobPosting, $this> */
    public function jobs(): HasMany
    {
        return $this->hasMany(JobPosting::class, 'company_id');
    }
}
