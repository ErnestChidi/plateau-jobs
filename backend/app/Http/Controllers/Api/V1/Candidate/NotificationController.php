<?php

namespace App\Http\Controllers\Api\V1\Candidate;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    public function index(Request $request)
    {
        return response()->json([
            'data' => $request->user()->notifications()->latest()->limit(50)->get()->map(fn ($n) => [
                'id' => $n->id,
                'read' => $n->read_at !== null,
                'data' => $n->data,
                'created_at' => $n->created_at->toIso8601String(),
            ]),
        ]);
    }

    public function markRead(Request $request, string $id)
    {
        $n = $request->user()->notifications()->where('id', $id)->firstOrFail();
        $n->markAsRead();

        return response()->json(['message' => 'OK']);
    }
}
