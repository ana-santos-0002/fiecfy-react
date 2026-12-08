<?php

namespace Database\Factories;

use App\Models\Album;
use App\Models\Song;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Song> */
class SongFactory extends Factory
{
    protected $model = Song::class;

    public function definition(): array
    {
        return [
            'album_id' => Album::factory(),
            'title' => fake()->sentence(3),
            'duration_seconds' => fake()->numberBetween(90, 480),
            'track_number' => fake()->numberBetween(1, 20),
            'is_explicit' => fake()->boolean(15),
            'audio_path' => null,
            'artist' => null,
            'genre' => fake()->randomElement(['rock', 'pop', 'jazz', 'hip-hop', 'electronic']),
        ];
    }
}
