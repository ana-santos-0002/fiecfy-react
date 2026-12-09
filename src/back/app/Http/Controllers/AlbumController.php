<?php

namespace App\Http\Controllers;

use App\Http\Requests\AlbumRequest;
use App\Http\Resources\AlbumResource;
use App\Models\Album;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class AlbumController extends Controller
{
    public function index(Request $request)
    {
        $query = Album::query()->with(['artist', 'songs']);

        if ($request->filled('q')) {
            $term = $request->query('q');
            $query->where(function ($builder) use ($term) {
                $builder->where('title', 'like', '%' . $term . '%')
                    ->orWhereHas('artist', fn ($artist) => $artist->where('name', 'like', '%' . $term . '%'));
            });
        }

        return AlbumResource::collection($query->orderBy('title')->paginate(15));
    }

    public function store(AlbumRequest $request)
    {
        $data = $request->validated();

        if ($request->hasFile('cover_image')) {
            $data['cover_image'] = Storage::disk('public')->putFile('album-covers', $request->file('cover_image'));
        }

        $album = Album::create($data);

        return (new AlbumResource($album->load(['artist', 'songs'])))->response()->setStatusCode(201);
    }

    public function show(int $id)
    {
        $album = Album::with(['artist', 'songs'])->findOrFail($id);

        return new AlbumResource($album);
    }

    public function update(AlbumRequest $request, int $id)
    {
        $album = Album::findOrFail($id);
        $data = $request->validated();

        if ($request->hasFile('cover_image')) {
            $data['cover_image'] = Storage::disk('public')->putFile('album-covers', $request->file('cover_image'));
        }

        $album->update($data);

        return new AlbumResource($album->load(['artist', 'songs']));
    }

    public function destroy(int $id)
    {
        $album = Album::findOrFail($id);
        $album->delete();

        return response()->json(['message' => 'Álbum excluído com sucesso.']);
    }
}
