<?php

use App\Http\Controllers\AlbumController;
use App\Http\Controllers\ArtistController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\PlaylistController;
use App\Http\Controllers\SongController;
use Illuminate\Support\Facades\Route;

// Rotas que usam autenticação, sendo cadastro e login
Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);

// Endpoint simples para verificar a disponibilidade da API.
Route::get('/health', function () {
    return response()->json([
        'status' => 'online',
        'module' => 'Spotify Core API',
    ]);
});

// Consultas públicas de artistas.
Route::get('/artists', [ArtistController::class, 'index']);
Route::get('/artists/{id}', [ArtistController::class, 'show'])->whereNumber('id');

// Consultas públicas de álbuns.
Route::get('/albums', [AlbumController::class, 'index']);
Route::get('/albums/{id}', [AlbumController::class, 'show'])->whereNumber('id');

// Consultas públicas de músicas. As rotas específicas vêm antes de /songs/{id}.
Route::get('/songs/rock', [SongController::class, 'rock']);
Route::get('/songs/search', [SongController::class, 'search']);
Route::get('/songs/paginado', [SongController::class, 'paginated']);
Route::get('/songs', [SongController::class, 'index']);
Route::get('/songs/{id}', [SongController::class, 'show'])->whereNumber('id');

// Operações de escrita exigem autenticação via Laravel Sanctum.
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);

    Route::post('/artists', [ArtistController::class, 'store']);
    Route::put('/artists/{id}', [ArtistController::class, 'update'])->whereNumber('id');
    Route::patch('/artists/{id}', [ArtistController::class, 'update'])->whereNumber('id');
    Route::delete('/artists/{id}', [ArtistController::class, 'destroy'])->whereNumber('id');

    Route::post('/albums', [AlbumController::class, 'store']);
    Route::put('/albums/{id}', [AlbumController::class, 'update'])->whereNumber('id');
    Route::patch('/albums/{id}', [AlbumController::class, 'update'])->whereNumber('id');
    Route::delete('/albums/{id}', [AlbumController::class, 'destroy'])->whereNumber('id');

    Route::post('/songs', [SongController::class, 'store']);
    Route::put('/songs/{id}', [SongController::class, 'update'])->whereNumber('id');
    Route::patch('/songs/{id}', [SongController::class, 'update'])->whereNumber('id');
    Route::delete('/songs/{id}', [SongController::class, 'destroy'])->whereNumber('id');

    // Playlists são privadas: cada usuário acessa e modifica somente as próprias.
    Route::get('/playlists', [PlaylistController::class, 'index']);
    Route::post('/playlists', [PlaylistController::class, 'store']);
    Route::get('/playlists/{id}', [PlaylistController::class, 'show'])->whereNumber('id');
    Route::put('/playlists/{id}', [PlaylistController::class, 'update'])->whereNumber('id');
    Route::patch('/playlists/{id}', [PlaylistController::class, 'update'])->whereNumber('id');
    Route::delete('/playlists/{id}', [PlaylistController::class, 'destroy'])->whereNumber('id');
    Route::post('/playlists/{id}/songs', [PlaylistController::class, 'addSong'])->whereNumber('id');
    Route::delete('/playlists/{id}/songs/{songId}', [PlaylistController::class, 'removeSong'])
        ->whereNumber('id')
        ->whereNumber('songId');
});
