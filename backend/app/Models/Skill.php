<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Support\Str;
use InvalidArgumentException;

class Skill extends Model
{
    protected $fillable = ['name', 'slug'];

    /**
     * Resolve an existing skill (exact or case-insensitive name) or create a new row with a unique slug.
     */
    public static function findOrCreateByName(string $name): self
    {
        $trimmed = trim($name);
        if ($trimmed === '') {
            throw new InvalidArgumentException('Skill name cannot be empty.');
        }

        $exact = static::where('name', $trimmed)->first();
        if ($exact) {
            return $exact;
        }

        $lower = mb_strtolower($trimmed, 'UTF-8');
        $ci = static::whereRaw('LOWER(name) = ?', [$lower])->first();
        if ($ci) {
            return $ci;
        }

        $base = Str::slug($trimmed);
        if ($base === '') {
            $base = 'skill-'.Str::lower(Str::random(8));
        }

        $slug = $base;
        $suffix = 2;
        while (static::where('slug', $slug)->exists()) {
            $slug = $base.'-'.$suffix++;
        }

        return static::create([
            'name' => $trimmed,
            'slug' => $slug,
        ]);
    }

    /** @return BelongsToMany<CandidateProfile, $this> */
    public function candidateProfiles(): BelongsToMany
    {
        return $this->belongsToMany(CandidateProfile::class, 'candidate_skill')
            ->withPivot('proficiency')
            ->withTimestamps();
    }

    /** @return BelongsToMany<JobPosting, $this> */
    public function jobPostings(): BelongsToMany
    {
        return $this->belongsToMany(JobPosting::class, 'job_skill', 'job_id', 'skill_id')
            ->withPivot('required')
            ->withTimestamps();
    }
}
