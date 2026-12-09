<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class AlbumRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $required = $this->isMethod('POST') ? 'required' : 'sometimes|required';

        return [
            'artist_id' => [$required, 'integer', 'exists:artists,id'],
            'title' => [$required, 'string', 'max:255'],
            'release_year' => [$required, 'integer', 'min:1', 'max:9999'],
            // Mantém a compatibilidade com caminhos/URLs já aceitos e permite upload real.
            'cover_image' => [
                'sometimes',
                'nullable',
                Rule::when(
                    $this->hasFile('cover_image'),
                    ['file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
                    ['string', 'max:255']
                ),
            ],
        ];
    }
}
