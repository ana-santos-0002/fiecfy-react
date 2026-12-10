<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;

class AlbumResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $cover = $this->cover_image;
        $coverUrl = !$cover
            ? null
            : (filter_var($cover, FILTER_VALIDATE_URL)
                ? $cover
                : (Storage::disk('public')->exists($cover) ? Storage::disk('public')->url($cover) : null));

        return [
            'id' => $this->id,
            'artist_id' => $this->artist_id,
            'title' => $this->title,
            'release_year' => $this->release_year,
            'cover_image' => $cover,
            'cover_image_url' => $coverUrl,
            'artist' => new ArtistResource($this->whenLoaded('artist')),
            'songs' => SongResource::collection($this->whenLoaded('songs')),
        ];
    }
}
