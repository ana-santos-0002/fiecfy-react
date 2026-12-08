<?php

namespace App\Http\Controllers;

use App\Http\Requests\ArtistRequest;
use App\Http\Resources\ArtistResource;
use App\Models\Artist;
use Illuminate\Http\Request;

class ArtistController extends Controller
{
    public function index(Request $request)
    {
        $query = Artist::query()->with('albums');

        if ($request->filled('q')) {
            $query->where('name', 'like', '%' . $request->query('q') . '%');
        }

        return ArtistResource::collection($query->orderBy('name')->paginate(15));
    }

    public function store(ArtistRequest $request)
    {
        $artist = Artist::create($request->validated());

        return (new ArtistResource($artist))->response()->setStatusCode(201);
    }

    public function show(int $id)
    {
        $artist = Artist::with(['albums.songs'])->findOrFail($id);

        return new ArtistResource($artist);
    }

    public function update(ArtistRequest $request, int $id)
    {
        $artist = Artist::findOrFail($id);
        $artist->update($request->validated());

        return new ArtistResource($artist->load('albums'));
    }

    public function destroy(int $id)
    {
        $artist = Artist::findOrFail($id);
        $artist->delete();

        return response()->json(['message' => 'Artista excluído com sucesso.']);
    }
}
