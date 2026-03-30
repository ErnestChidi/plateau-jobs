<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class CandidateProfile extends Model
{
    protected $fillable = [
        'user_id', 'headline', 'bio', 'years_experience', 'location',
        'salary_expectation_min', 'salary_expectation_max', 'remote_preference',
        'resume_path', 'profile_completion_percent',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /** @return BelongsToMany<Skill, $this> */
    public function skills(): BelongsToMany
    {
        return $this->belongsToMany(Skill::class, 'candidate_skill', 'candidate_profile_id', 'skill_id')
            ->withPivot('proficiency')
            ->withTimestamps();
    }

    public function recalculateCompletion(): void
    {
        $fields = ['headline', 'bio', 'years_experience', 'location', 'resume_path'];
        $filled = 0;
        foreach ($fields as $f) {
            if (! empty($this->{$f})) {
                $filled++;
            }
        }
        $skillWeight = $this->skills()->exists() ? 1 : 0;
        $total = count($fields) + 1 + 2; // + skills + salary range optional
        $score = $filled + $skillWeight;
        if ($this->salary_expectation_min && $this->salary_expectation_max) {
            $score++;
        }
        $this->profile_completion_percent = (int) round(($score / $total) * 100);
        $this->saveQuietly();
    }
}
