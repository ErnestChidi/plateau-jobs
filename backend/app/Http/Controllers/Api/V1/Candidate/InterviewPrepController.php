<?php

namespace App\Http\Controllers\Api\V1\Candidate;

use App\Http\Controllers\Controller;
use App\Http\Resources\InterviewPrepArticleResource;
use App\Models\InterviewPrepArticle;
use Illuminate\Http\Request;

class InterviewPrepController extends Controller
{
    public function index(Request $request)
    {
        $articles = InterviewPrepArticle::query()
            ->where('is_published', true)
            ->orderBy('sort_order')
            ->orderBy('title')
            ->paginate(20);

        return InterviewPrepArticleResource::collection($articles);
    }

    public function show(string $slug)
    {
        $article = InterviewPrepArticle::query()
            ->where('slug', $slug)
            ->where('is_published', true)
            ->firstOrFail();

        return new InterviewPrepArticleResource($article);
    }
}
