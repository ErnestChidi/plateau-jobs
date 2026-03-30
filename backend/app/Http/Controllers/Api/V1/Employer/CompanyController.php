<?php

namespace App\Http\Controllers\Api\V1\Employer;

use App\Http\Controllers\Controller;
use App\Http\Resources\CompanyResource;
use App\Models\Company;
use App\Services\FileUploadService;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class CompanyController extends Controller
{
    public function __construct(
        protected FileUploadService $files
    ) {}

    public function show(Request $request)
    {
        $company = $request->user()->company;
        if (! $company) {
            return response()->json(['data' => null]);
        }

        return new CompanyResource($company);
    }

    public function store(Request $request)
    {
        if ($request->user()->company) {
            return response()->json(['message' => 'Company already exists. Use PATCH.'], 422);
        }

        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:10000'],
            'website' => ['nullable', 'url', 'max:500'],
            'location' => ['nullable', 'string', 'max:255'],
            'logo' => ['nullable', 'image', 'max:2048'],
        ]);

        $slug = Str::slug($data['name']).'-'.Str::random(4);
        $company = Company::create([
            'user_id' => $request->user()->id,
            'name' => $data['name'],
            'slug' => $slug,
            'description' => $data['description'] ?? null,
            'website' => $data['website'] ?? null,
            'location' => $data['location'] ?? null,
        ]);

        if ($request->hasFile('logo')) {
            $company->update(['logo_path' => $this->files->storeCompanyLogo($request->file('logo'), $company->id)]);
        }

        return (new CompanyResource($company))->response()->setStatusCode(201);
    }

    public function update(Request $request)
    {
        $company = $request->user()->company;
        if (! $company) {
            return response()->json(['message' => 'Create company first.'], 422);
        }
        $this->authorize('update', $company);

        $data = $request->validate([
            'name' => ['sometimes', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:10000'],
            'website' => ['nullable', 'url', 'max:500'],
            'location' => ['nullable', 'string', 'max:255'],
            'logo' => ['nullable', 'image', 'max:2048'],
        ]);

        if (isset($data['name'])) {
            $company->name = $data['name'];
            $company->slug = Str::slug($data['name']).'-'.$company->id;
        }
        $company->fill(collect($data)->only(['description', 'website', 'location'])->all());
        $company->save();

        if ($request->hasFile('logo')) {
            $company->update(['logo_path' => $this->files->storeCompanyLogo($request->file('logo'), $company->id)]);
        }

        return new CompanyResource($company->fresh());
    }
}
