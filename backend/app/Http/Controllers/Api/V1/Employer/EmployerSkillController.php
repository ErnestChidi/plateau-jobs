<?php

namespace App\Http\Controllers\Api\V1\Employer;

use App\Http\Controllers\Controller;
use App\Http\Resources\SkillResource;
use App\Models\Skill;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class EmployerSkillController extends Controller
{
    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
        ]);

        $name = trim($data['name']);
        if ($name === '' || mb_strlen($name) < 2) {
            throw ValidationException::withMessages([
                'name' => ['Enter at least 2 characters for the skill name.'],
            ]);
        }

        $alreadyExisted = Skill::where('name', $name)
            ->orWhereRaw('LOWER(name) = ?', [mb_strtolower($name, 'UTF-8')])
            ->exists();

        $skill = Skill::findOrCreateByName($name);

        return (new SkillResource($skill))
            ->response()
            ->setStatusCode($alreadyExisted ? 200 : 201);
    }
}
