<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\PlatformSetting;
use Illuminate\Http\Request;

class AdminPlatformSettingController extends Controller
{
    public function show(Request $request)
    {
        return response()->json([
            'admins_can_create_admins' => PlatformSetting::bool(PlatformSetting::KEY_ADMINS_CAN_CREATE_ADMINS),
        ]);
    }

    public function update(Request $request)
    {
        if (! $request->user()->hasRole('super_admin')) {
            abort(403, 'Only super admins can change platform settings.');
        }

        $data = $request->validate([
            'admins_can_create_admins' => ['required', 'boolean'],
        ]);

        $key = PlatformSetting::KEY_ADMINS_CAN_CREATE_ADMINS;
        $before = PlatformSetting::bool($key);
        PlatformSetting::put($key, $data['admins_can_create_admins']);

        ActivityLog::record(
            $request->user(),
            'platform_setting_changed',
            'admins_can_create_admins: '.($data['admins_can_create_admins'] ? 'enabled' : 'disabled'),
            null,
            ['key' => $key, 'before' => $before, 'after' => $data['admins_can_create_admins']]
        );

        return response()->json([
            'admins_can_create_admins' => $data['admins_can_create_admins'],
        ]);
    }
}
