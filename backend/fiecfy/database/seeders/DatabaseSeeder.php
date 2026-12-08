<?php

namespace Database\Seeders;

use App\Models\Album;
use App\Models\Artist;
use App\Models\Playlist;
use App\Models\Song;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Usuário de demonstração já utilizado pelo projeto.
        User::updateOrCreate(
            ['email' => 'test@example.com'],
            [
                'name' => 'Test User',
                'password' => Hash::make('password'),
                'email_verified_at' => now(),
            ]
        );

        // Preserva os dados de exemplo originais.
        $this->call([
            ArtistsSeeder::class,
            AlbumSeeder::class,
            SongsSeeder::class,
        ]);

        // Gera dados adicionais simulados com FakerPHP e relacionamentos Eloquent.
        $users = User::factory()->count(5)->create();
        $artists = Artist::factory()->count(3)->create();

        foreach ($artists as $artist) {
            $albums = Album::factory()->count(2)->for($artist)->create();

            foreach ($albums as $album) {
                Song::factory()->count(3)->for($album)->create([
                    'artist' => $artist->name,
                    'genre' => strtolower((string) $artist->genre),
                ]);
            }
        }

        $songIds = Song::query()->inRandomOrder()->limit(5)->pluck('id');

        foreach ($users as $user) {
            $playlist = Playlist::factory()->for($user)->create();
            $playlist->songs()->sync($songIds);
        }
    }
}
