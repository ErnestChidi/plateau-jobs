<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Category extends Model
{
    protected $fillable = ['name', 'slug'];

    /** @return HasMany<JobPosting, $this> */
    public function jobs(): HasMany
    {
        return $this->hasMany(JobPosting::class, 'category_id');
    }
}
