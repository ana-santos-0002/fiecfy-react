<?php

namespace App\Http\Controllers;

use App\Http\Requests\AddSongToPlaylistRequest;
use App\Http\Requests\PlaylistRequest;
use App\Http\Resources\PlaylistResource;
use App\Models\Playlist;
use App\Models\Song;
use Illuminate\Http\Request;

class PlaylistController extends Controller
{
    public function index(Request $request)
    {
        $query = Playlist::query()
            ->where('user_id', $request->user()->id)
            ->with(['user', 'songs.album.artist']);

        if ($request->filled('q')) {
            $query->where('name', 'like', '%' . $request->query('q') . '%');
        }

        return PlaylistResource::collection($query->orderBy('name')->paginate(15));
    }

    public function store(PlaylistRequest $request)
    {
        $playlist = $request->user()->playlists()->create($request->validated());

        return (new PlaylistResource($playlist->load(['user', 'songs.album.artist'])))
            ->response()->setStatusCode(201);
    }

    public function show(Request $request, int $id)
    {
        $playlist = $request->user()->playlists()
            ->with(['user', 'songs.album.artist'])
            ->findOrFail($id);

        return new PlaylistResource($playlist);
    }

    public function update(PlaylistRequest $request, int $id)
    {
        $playlist = $request->user()->playlists()->findOrFail($id);
        $playlist->update($request->validated());

        return new PlaylistResource($playlist->load(['user', 'songs.album.artist']));
    }

    public function destroy(Request $request, int $id)
    {
        $playlist = $request->user()->playlists()->findOrFail($id);
        $playlist->delete(); // SoftDeletes: permanece na lixeira virtual.

        return response()->json(['message' => 'Playlist movida para a lixeira com sucesso.']);
    }

    public function addSong(AddSongToPlaylistRequest $request, int $id)
    {
        $playlist = $request->user()->playlists()->findOrFail($id);
        $playlist->songs()->syncWithoutDetaching([$request->validated('song_id')]);

        return new PlaylistResource($playlist->load(['user', 'songs.album.artist']));
    }

    public function removeSong(Request $request, int $id, int $songId)
    {
        $playlist = $request->user()->playlists()->findOrFail($id);
        Song::query()->findOrFail($songId);
        $playlist->songs()->detach($songId);

        return new PlaylistResource($playlist->load(['user', 'songs.album.artist']));
    }
}
