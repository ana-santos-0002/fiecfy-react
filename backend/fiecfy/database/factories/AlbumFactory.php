<?php

namespace Database\Factories;

use App\Models\Album;
use App\Models\Artist;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Album> */
class AlbumFactory extends Factory
{
    protected $model = Album::class;

    public function definition(): array
    {
        return [
            'artist_id' => Artist::factory(),
            'title' => fake()->words(3, true),
            'release_year' => fake()->numberBetween(1960, (int) date('Y')),
            'cover_image' => null,
        ];
    }
}
