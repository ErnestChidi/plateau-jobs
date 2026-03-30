<?php

namespace App\Http\Controllers\Api\V1\Candidate;

use App\Http\Controllers\Controller;
use App\Http\Resources\CandidateProfileResource;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ProfileController extends Controller
{
    public function show(Request $request)
    {
        $user = $request->user();
        $profile = $user->candidateProfile()->with('skills')->firstOrCreate(
            ['user_id' => $user->id],
            []
        );

        return new CandidateProfileResource($profile);
    }

    public function update(Request $request)
    {
        $user = $request->user();
        $profile = $user->candidateProfile()->firstOrCreate(
            ['user_id' => $user->id],
            []
        );

        $data = $request->validate([
            'headline' => ['nullable', 'string', 'max:255'],
            'bio' => ['nullable', 'string', 'max:5000'],
            'years_experience' => ['nullable', 'integer', 'min:0', 'max:60'],
            'location' => ['nullable', 'string', 'max:255'],
            'salary_expectation_min' => ['nullable', 'integer', 'min:0'],
            'salary_expectation_max' => ['nullable', 'integer', 'min:0'],
            'remote_preference' => ['nullable', Rule::in(['remote', 'onsite', 'hybrid', 'flexible'])],
            'skill_ids' => ['nullable', 'array'],
            'skill_ids.*' => ['integer', 'exists:skills,id'],
            'skill_proficiencies' => ['nullable', 'array'],
        ]);

        $profile->fill(collect($data)->only([
            'headline', 'bio', 'years_experience', 'location',
            'salary_expectation_min', 'salary_expectation_max', 'remote_preference',
        ])->all());
        $profile->save();

        if (isset($data['skill_ids'])) {
            $sync = [];
            foreach ($data['skill_ids'] as $i => $skillId) {
                $prof = $data['skill_proficiencies'][$i] ?? null;
                $sync[$skillId] = ['proficiency' => $prof];
            }
            $profile->skills()->sync($sync);
        }

        $profile->recalculateCompletion();
        $profile->load('skills');

        return new CandidateProfileResource($profile);
    }
}
