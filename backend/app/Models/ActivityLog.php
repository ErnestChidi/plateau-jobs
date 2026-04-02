<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Http\Request;

class ActivityLog extends Model
{
    protected $fillable = [
        'actor_id', 'subject_user_id', 'action', 'description', 'properties',
        'ip_address', 'user_agent',
    ];

    protected function casts(): array
    {
        return [
            'properties' => 'array',
        ];
    }

    public function actor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'actor_id');
    }

    public function subjectUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'subject_user_id');
    }

    public static function record(
        ?User $actor,
        string $action,
        ?string $description = null,
        ?User $subjectUser = null,
        ?array $properties = null,
        ?Request $request = null,
    ): self {
        $req = $request ?? request();

        return self::query()->create([
            'actor_id' => $actor?->id,
            'subject_user_id' => $subjectUser?->id,
            'action' => $action,
            'description' => $description,
            'properties' => $properties,
            'ip_address' => $req?->ip(),
            'user_agent' => $req?->userAgent(),
        ]);
    }
}
