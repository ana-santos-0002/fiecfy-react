<?php

namespace Database\Factories;

use App\Models\Artist;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Artist> */
class ArtistFactory extends Factory
{
    protected $model = Artist::class;

    public function definition(): array
    {
        return [
            'name' => fake()->unique()->name(),
            'genre' => fake()->randomElement(['Rock', 'Pop', 'Jazz', 'Hip-Hop', 'Electronic']),
            'profile_pic_url' => null,
            'monthly_listeners' => fake()->numberBetween(0, 50000000),
        ];
    }
}
