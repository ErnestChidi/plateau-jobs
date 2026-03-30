<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\CategoryResource;
use App\Http\Resources\SkillResource;
use App\Models\Category;
use App\Models\Skill;

class TaxonomyController extends Controller
{
    public function categories()
    {
        return CategoryResource::collection(Category::orderBy('name')->get());
    }

    public function skills()
    {
        return SkillResource::collection(Skill::orderBy('name')->get());
    }
}
