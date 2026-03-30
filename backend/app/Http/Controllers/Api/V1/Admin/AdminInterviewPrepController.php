<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\InterviewPrepArticleResource;
use App\Models\InterviewPrepArticle;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class AdminInterviewPrepController extends Controller
{
    public function index()
    {
        return InterviewPrepArticleResource::collection(
            InterviewPrepArticle::orderBy('sort_order')->orderBy('title')->paginate(50)
        );
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'excerpt' => ['nullable', 'string', 'max:500'],
            'body' => ['required', 'string'],
            'category' => ['nullable', 'string', 'max:100'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_published' => ['boolean'],
        ]);
        $slug = Str::slug($data['title']).'-'.Str::random(4);
        $article = InterviewPrepArticle::create([...$data, 'slug' => $slug]);

        return (new InterviewPrepArticleResource($article))->response()->setStatusCode(201);
    }

    public function update(Request $request, InterviewPrepArticle $article)
    {
        $data = $request->validate([
            'title' => ['sometimes', 'string', 'max:255'],
            'excerpt' => ['nullable', 'string', 'max:500'],
            'body' => ['sometimes', 'string'],
            'category' => ['nullable', 'string', 'max:100'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_published' => ['boolean'],
        ]);
        if (isset($data['title'])) {
            $data['slug'] = Str::slug($data['title']).'-'.$article->id;
        }
        $article->update($data);

        return new InterviewPrepArticleResource($article);
    }

    public function destroy(InterviewPrepArticle $article)
    {
        $article->delete();

        return response()->json(['message' => 'Deleted.']);
    }
}
