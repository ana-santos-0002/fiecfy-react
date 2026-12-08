<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Song extends Model
{
    use HasFactory;

    protected $fillable = [
        'album_id',
        'title',
        'duration_seconds',
        'track_number',
        'is_explicit',
        'audio_path',
    ];

    protected function casts(): array
    {
        return [
            'duration_seconds' => 'integer',
            'track_number' => 'integer',
            'is_explicit' => 'boolean',
        ];
    }

    /** Accessor exigido: converte segundos para MM:SS na leitura do Model. */
    protected function durationFormatted(): Attribute
    {
        return Attribute::get(function (): string {
            $seconds = max(0, (int) $this->duration_seconds);

            return sprintf('%02d:%02d', intdiv($seconds, 60), $seconds % 60);
        });
    }

    public function album(): BelongsTo
    {
        return $this->belongsTo(Album::class);
    }

    public function playlists(): BelongsToMany
    {
        return $this->belongsToMany(Playlist::class);
    }
}
