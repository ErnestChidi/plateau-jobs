<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

class FileUploadService
{
    public function storeResume(UploadedFile $file, int $userId): string
    {
        $dir = "private/resumes/{$userId}";
        $name = 'resume_'.time().'.'.$file->getClientOriginalExtension();

        return $file->storeAs($dir, $name, ['disk' => 'local']);
    }

    public function storeCoverLetter(UploadedFile $file, int $userId): string
    {
        $dir = "private/cover_letters/{$userId}";
        $name = 'cover_'.time().'.'.$file->getClientOriginalExtension();

        return $file->storeAs($dir, $name, ['disk' => 'local']);
    }

    public function storeCompanyLogo(UploadedFile $file, int $companyId): string
    {
        $name = 'logo.'.$file->getClientOriginalExtension();

        return $file->storeAs("logos/{$companyId}", $name, ['disk' => 'public']);
    }

    public function pathExists(string $path): bool
    {
        return Storage::disk('local')->exists($path);
    }

    public function responseDownload(string $path, string $downloadName)
    {
        return Storage::disk('local')->download($path, $downloadName);
    }
}
