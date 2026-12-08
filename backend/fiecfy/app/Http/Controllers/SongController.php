<?php

namespace App\Http\Controllers;

use App\Http\Requests\SongRequest;
use App\Http\Resources\SongResource;
use App\Models\Song;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class SongController extends Controller
{
    public function index(Request $request)
    {
        $query = Song::query()->with(['album.artist']);

        if ($request->filled('genre')) {
            $query->where('genre', $request->query('genre'));
        }

        if ($request->filled('q')) {
            $term = $request->query('q');
            $query->where(function ($builder) use ($term) {
                $builder->where('title', 'like', '%' . $term . '%')
                    ->orWhere('artist', 'like', '%' . $term . '%')
                    ->orWhereHas('album.artist', fn ($artist) => $artist->where('name', 'like', '%' . $term . '%'));
            });
        }

        return SongResource::collection($query->orderBy('title')->paginate(15));
    }

    public function rock(Request $request)
    {
        $request->merge(['genre' => 'rock']);

        return $this->index($request);
    }

    public function search(Request $request)
    {
        return $this->index($request);
    }

    public function paginated(Request $request)
    {
        return $this->index($request);
    }

    public function store(SongRequest $request)
    {
        $data = $request->validated();

        if ($request->hasFile('audio_path')) {
            $data['audio_path'] = Storage::disk('public')->putFile('songs', $request->file('audio_path'));
        }

        $song = Song::create($data);

        return (new SongResource($song->load('album.artist')))->response()->setStatusCode(201);
    }

    public function show(int $id)
    {
        $song = Song::with(['album.artist'])->findOrFail($id);

        return new SongResource($song);
    }

    public function update(SongRequest $request, int $id)
    {
        $song = Song::findOrFail($id);
        $data = $request->validated();

        if ($request->hasFile('audio_path')) {
            $data['audio_path'] = Storage::disk('public')->putFile('songs', $request->file('audio_path'));
        }

        $song->update($data);

        return new SongResource($song->load('album.artist'));
    }

    public function destroy(int $id)
    {
        $song = Song::findOrFail($id);
        $song->delete();

        return response()->json(['message' => 'Música excluída com sucesso.']);
    }
}
