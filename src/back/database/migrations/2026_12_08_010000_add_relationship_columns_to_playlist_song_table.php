<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('playlist_song', function (Blueprint $table) {
            $table->foreignId('playlist_id')->constrained('playlists')->cascadeOnDelete();
            $table->foreignId('song_id')->constrained('songs')->cascadeOnDelete();
            $table->unique(['playlist_id', 'song_id']);
        });
    }

    public function down(): void
    {
        Schema::table('playlist_song', function (Blueprint $table) {
            $table->dropForeign(['playlist_id']);
            $table->dropForeign(['song_id']);
            $table->dropUnique(['playlist_id', 'song_id']);
            $table->dropColumn(['playlist_id', 'song_id']);
        });
    }
};
