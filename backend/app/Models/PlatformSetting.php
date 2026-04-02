<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PlatformSetting extends Model
{
    public const KEY_ADMINS_CAN_CREATE_ADMINS = 'admins_can_create_admins';

    protected $fillable = ['key', 'value'];

    protected function casts(): array
    {
        return [
            'value' => 'json',
        ];
    }

    public static function bool(string $key, bool $default = false): bool
    {
        $row = static::query()->where('key', $key)->first();

        if ($row === null) {
            return $default;
        }

        $v = $row->value;

        return is_bool($v) ? $v : (bool) $v;
    }

    public static function put(string $key, mixed $value): void
    {
        static::query()->updateOrCreate(
            ['key' => $key],
            ['value' => $value]
        );
    }
}
