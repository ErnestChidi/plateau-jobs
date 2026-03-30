<?php

namespace App\Http\Controllers\Api\V1\Candidate;

use App\Http\Controllers\Controller;
use App\Services\FileUploadService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ResumeController extends Controller
{
    public function __construct(
        protected FileUploadService $files
    ) {}

    public function store(Request $request)
    {
        $request->validate([
            'resume' => ['required', 'file', 'mimes:pdf,doc,docx', 'max:10240'],
        ]);

        $user = $request->user();
        $profile = $user->candidateProfile()->firstOrCreate(
            ['user_id' => $user->id],
            []
        );

        if ($profile->resume_path && $this->files->pathExists($profile->resume_path)) {
            Storage::disk('local')->delete($profile->resume_path);
        }

        $path = $this->files->storeResume($request->file('resume'), $user->id);
        $profile->update(['resume_path' => $path]);
        $profile->recalculateCompletion();

        return response()->json([
            'message' => 'CV uploaded.',
            'resume_stored_filename' => basename($path),
        ]);
    }

    public function download(Request $request)
    {
        $user = $request->user();
        $profile = $user->candidateProfile()->firstOrCreate(
            ['user_id' => $user->id],
            []
        );

        if (! $profile->resume_path || ! $this->files->pathExists($profile->resume_path)) {
            abort(404);
        }

        $downloadName = basename($profile->resume_path);

        return $this->files->responseDownload($profile->resume_path, $downloadName);
    }
}
