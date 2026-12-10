<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;

class SongResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'album_id' => $this->album_id,
            'title' => $this->title,
            'duration_seconds' => $this->duration_seconds,
            'duration_formatted' => $this->duration_formatted,
            'track_number' => $this->track_number,
            'is_explicit' => $this->is_explicit,
            'audio_path' => $this->audio_path,
            'audio_url' => !$this->audio_path
                ? null
                : (filter_var($this->audio_path, FILTER_VALIDATE_URL)
                    ? $this->audio_path
                    : (Storage::disk('public')->exists($this->audio_path)
                        ? Storage::disk('public')->url($this->audio_path)
                        : null)),
            'artist' => $this->whenLoaded('album', fn () => $this->album?->artist?->name ?? $this->artist),
            'album' => new AlbumResource($this->whenLoaded('album')),
        ];
    }
}
