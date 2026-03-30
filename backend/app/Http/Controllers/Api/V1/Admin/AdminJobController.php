<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\JobPostingResource;
use App\Models\JobPosting;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class AdminJobController extends Controller
{
    public function index(Request $request)
    {
        $q = JobPosting::query()->with(['company', 'category', 'skills'])->latest();

        if ($request->boolean('expired_only')) {
            $q->whereNotNull('expires_at')->where('expires_at', '<', now());
        }

        if ($status = $request->query('status')) {
            $q->where('status', $status);
        }

        return JobPostingResource::collection($q->paginate(30));
    }

    public function show(JobPosting $job)
    {
        $this->authorize('view', $job);

        return new JobPostingResource($job->load(['company', 'category', 'skills']));
    }

    public function store(Request $request)
    {
        $data = $this->validatedAdminJob($request);
        $slug = Str::slug($data['title']).'-'.Str::lower(Str::random(6));

        $job = JobPosting::create([
            ...collect($data)->except(['skill_ids', 'required_skill_ids'])->all(),
            'slug' => $slug,
        ]);

        $this->syncSkills($job, $data);

        $job->load(['company', 'category', 'skills']);

        return (new JobPostingResource($job))->response()->setStatusCode(201);
    }

    public function update(Request $request, JobPosting $job)
    {
        $this->authorize('update', $job);

        $data = $this->validatedAdminJob($request, partial: true);

        if (isset($data['title'])) {
            $data['slug'] = Str::slug($data['title']).'-'.Str::lower(Str::random(6));
        }

        $job->update(collect($data)->except(['skill_ids', 'required_skill_ids'])->all());
        if (isset($data['skill_ids'])) {
            $this->syncSkills($job, $data);
        }

        $job->load(['company', 'category', 'skills']);

        return new JobPostingResource($job);
    }

    public function destroy(JobPosting $job)
    {
        $this->authorize('delete', $job);
        $job->delete();

        return response()->json(['message' => 'Deleted.']);
    }

    public function updateStatus(Request $request, JobPosting $job)
    {
        $data = $request->validate([
            'status' => ['required', Rule::in(['draft', 'published', 'closed'])],
        ]);
        $job->update($data);
        if ($data['status'] === 'published') {
            $job->update(['published_at' => now()]);
        }

        return new JobPostingResource($job->fresh(['company', 'category']));
    }

    private function validatedAdminJob(Request $request, bool $partial = false): array
    {
        $rules = [
            'company_id' => [$partial ? 'sometimes' : 'required', 'exists:companies,id'],
            'title' => [$partial ? 'sometimes' : 'required', 'string', 'max:255'],
            'description' => [$partial ? 'sometimes' : 'required', 'string'],
            'category_id' => ['nullable', 'exists:categories,id'],
            'employment_type' => ['nullable', Rule::in(['full_time', 'part_time', 'contract', 'internship'])],
            'location' => ['nullable', 'string', 'max:255'],
            'salary_min' => ['nullable', 'integer', 'min:0'],
            'salary_max' => ['nullable', 'integer', 'min:0'],
            'remote_policy' => ['nullable', Rule::in(['remote', 'onsite', 'hybrid', 'flexible'])],
            'min_years_experience' => ['nullable', 'integer', 'min:0', 'max:60'],
            'status' => ['nullable', Rule::in(['draft', 'published', 'closed'])],
            'expires_at' => ['nullable', 'date'],
            'skill_ids' => ['nullable', 'array'],
            'skill_ids.*' => ['integer', 'exists:skills,id'],
            'required_skill_ids' => ['nullable', 'array'],
            'required_skill_ids.*' => ['integer'],
        ];

        $data = $request->validate($rules);

        if (($data['status'] ?? null) === 'published' && ! $partial) {
            $data['published_at'] = now();
        }
        if (($data['status'] ?? null) === 'published' && $partial) {
            $data['published_at'] = now();
        }

        return $data;
    }

    private function syncSkills(JobPosting $job, array $data): void
    {
        if (! isset($data['skill_ids'])) {
            return;
        }
        $required = collect($data['required_skill_ids'] ?? []);
        $sync = [];
        foreach ($data['skill_ids'] as $id) {
            $sync[$id] = ['required' => $required->contains($id)];
        }
        $job->skills()->sync($sync);
    }
}
