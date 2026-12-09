<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SongRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $required = $this->isMethod('POST') ? 'required' : 'sometimes|required';

        return [
            'album_id' => [$required, 'integer', 'exists:albums,id'],
            'title' => [$required, 'string', 'max:255'],
            'duration_seconds' => [$required, 'integer', 'min:1'],
            'track_number' => ['sometimes', 'integer', 'min:1'],
            'is_explicit' => ['sometimes', 'boolean'],
            // Mantém caminhos existentes e aceita um MP3 enviado no mesmo campo.
            'audio_path' => [
                'sometimes',
                'nullable',
                Rule::when(
                    $this->hasFile('audio_path'),
                    ['file', 'mimes:mp3', 'max:20480'],
                    ['string', 'max:255']
                ),
            ],
        ];
    }
}
