<?php

use App\Http\Controllers\Api\V1\Admin\AdminActivityController;
use App\Http\Controllers\Api\V1\Admin\AdminAnalyticsController;
use App\Http\Controllers\Api\V1\Admin\AdminApplicationController;
use App\Http\Controllers\Api\V1\Admin\AdminCompanyController;
use App\Http\Controllers\Api\V1\Admin\AdminInterviewPrepController;
use App\Http\Controllers\Api\V1\Admin\AdminJobController;
use App\Http\Controllers\Api\V1\Admin\AdminPlatformSettingController;
use App\Http\Controllers\Api\V1\Admin\AdminSkillController;
use App\Http\Controllers\Api\V1\Admin\AdminUserController;
use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\Candidate\ApplicationController as CandidateApplicationController;
use App\Http\Controllers\Api\V1\Candidate\CandidateSkillController;
use App\Http\Controllers\Api\V1\Candidate\InterviewPrepController;
use App\Http\Controllers\Api\V1\Candidate\NotificationController;
use App\Http\Controllers\Api\V1\Candidate\ProfileController as CandidateProfileController;
use App\Http\Controllers\Api\V1\Candidate\RecommendationController;
use App\Http\Controllers\Api\V1\Candidate\ResumeController;
use App\Http\Controllers\Api\V1\Candidate\SavedJobController;
use App\Http\Controllers\Api\V1\Employer\ApplicationManageController;
use App\Http\Controllers\Api\V1\Employer\CompanyController as EmployerCompanyController;
use App\Http\Controllers\Api\V1\Employer\EmployerSkillController;
use App\Http\Controllers\Api\V1\Employer\JobManageController;
use App\Http\Controllers\Api\V1\Employer\MatchedCandidateController;
use App\Http\Controllers\Api\V1\PublicJobController;
use App\Http\Controllers\Api\V1\StatsController;
use App\Http\Controllers\Api\V1\TaxonomyController;
use Illuminate\Support\Facades\Route;

Route::get('/stats', StatsController::class);

Route::get('/categories', [TaxonomyController::class, 'categories']);
Route::get('/skills', [TaxonomyController::class, 'skills']);

Route::middleware(['optional.sanctum'])->group(function () {
    Route::get('/jobs/featured', [PublicJobController::class, 'featured']);
    Route::get('/jobs', [PublicJobController::class, 'index']);
    Route::get('/jobs/{slug}', [PublicJobController::class, 'show']);
});

Route::middleware(['throttle:15,1'])->group(function () {
    Route::post('/auth/register', [AuthController::class, 'register']);
    Route::post('/auth/login', [AuthController::class, 'login']);
});

Route::middleware(['auth:sanctum'])->group(function () {
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/user', [AuthController::class, 'user']);

    Route::middleware(['role:candidate'])->prefix('candidate')->group(function () {
        Route::get('/profile', [CandidateProfileController::class, 'show']);
        Route::patch('/profile', [CandidateProfileController::class, 'update']);
        Route::post('/skills', [CandidateSkillController::class, 'store']);
        Route::post('/resume', [ResumeController::class, 'store']);
        Route::get('/resume', [ResumeController::class, 'download']);
        Route::get('/saved-jobs', [SavedJobController::class, 'index']);
        Route::get('/saved-job-ids', [SavedJobController::class, 'ids']);
        Route::post('/saved-jobs/{job}', [SavedJobController::class, 'store'])->whereNumber('job');
        Route::delete('/saved-jobs/{job}', [SavedJobController::class, 'destroy'])->whereNumber('job');
        Route::get('/recommendations', RecommendationController::class);
        Route::get('/applications', [CandidateApplicationController::class, 'index']);
        Route::get('/applications/{application}', [CandidateApplicationController::class, 'show']);
        Route::post('/jobs/{job}/apply', [CandidateApplicationController::class, 'store'])->whereNumber('job');
        Route::post('/applications/{application}/offer-response', [CandidateApplicationController::class, 'respondOffer']);
        Route::get('/interview-prep', [InterviewPrepController::class, 'index']);
        Route::get('/interview-prep/{slug}', [InterviewPrepController::class, 'show']);
        Route::get('/notifications', [NotificationController::class, 'index']);
        Route::post('/notifications/{id}/read', [NotificationController::class, 'markRead']);
    });

    Route::middleware(['role:employer'])->prefix('employer')->group(function () {
        Route::get('/company', [EmployerCompanyController::class, 'show']);
        Route::post('/company', [EmployerCompanyController::class, 'store']);
        Route::patch('/company', [EmployerCompanyController::class, 'update']);
        Route::post('/skills', [EmployerSkillController::class, 'store']);
        Route::get('/jobs', [JobManageController::class, 'index']);
        Route::post('/jobs', [JobManageController::class, 'store']);
        Route::get('/jobs/{job}', [JobManageController::class, 'show'])->whereNumber('job');
        Route::patch('/jobs/{job}', [JobManageController::class, 'update']);
        Route::delete('/jobs/{job}', [JobManageController::class, 'destroy']);
        Route::get('/jobs/{job}/applications', [ApplicationManageController::class, 'index']);
        Route::get('/jobs/{job}/matched-candidates', MatchedCandidateController::class);
        Route::patch('/applications/{application}/status', [ApplicationManageController::class, 'updateStatus']);
        Route::post('/applications/{application}/interviews', [ApplicationManageController::class, 'scheduleInterview']);
        Route::post('/applications/{application}/offers', [ApplicationManageController::class, 'sendOffer']);
    });

    Route::middleware(['role:super_admin|admin'])->prefix('admin')->group(function () {
        Route::get('/analytics', AdminAnalyticsController::class);
        Route::get('/users', [AdminUserController::class, 'index']);
        Route::post('/users', [AdminUserController::class, 'store']);
        Route::patch('/users/{user}', [AdminUserController::class, 'update']);
        Route::delete('/users/{user}', [AdminUserController::class, 'destroy']);
        Route::patch('/users/{user}/role', [AdminUserController::class, 'updateRole']);
        Route::get('/activity-logs', AdminActivityController::class);
        Route::get('/platform-settings', [AdminPlatformSettingController::class, 'show']);
        Route::patch('/platform-settings', [AdminPlatformSettingController::class, 'update']);
        Route::get('/companies', [AdminCompanyController::class, 'index']);
        Route::patch('/companies/{company}/status', [AdminCompanyController::class, 'updateStatus']);
        Route::post('/skills', [AdminSkillController::class, 'store']);
        Route::get('/jobs', [AdminJobController::class, 'index']);
        Route::post('/jobs', [AdminJobController::class, 'store']);
        Route::get('/jobs/{job}', [AdminJobController::class, 'show']);
        Route::patch('/jobs/{job}/status', [AdminJobController::class, 'updateStatus']);
        Route::patch('/jobs/{job}', [AdminJobController::class, 'update']);
        Route::delete('/jobs/{job}', [AdminJobController::class, 'destroy']);
        Route::get('/applications', [AdminApplicationController::class, 'index']);
        Route::get('/interview-prep', [AdminInterviewPrepController::class, 'index']);
        Route::post('/interview-prep', [AdminInterviewPrepController::class, 'store']);
        Route::patch('/interview-prep/{article}', [AdminInterviewPrepController::class, 'update']);
        Route::delete('/interview-prep/{article}', [AdminInterviewPrepController::class, 'destroy']);
    });
});
