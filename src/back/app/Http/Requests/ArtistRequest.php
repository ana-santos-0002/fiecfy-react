<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ArtistRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $required = $this->isMethod('POST') ? 'required' : 'sometimes|required';

        return [
            'name' => [$required, 'string', 'max:255'],
            'genre' => ['sometimes', 'nullable', 'string', 'max:255'],
            'profile_pic_url' => ['sometimes', 'nullable', 'string', 'max:255'],
            'monthly_listeners' => ['sometimes', 'nullable', 'integer', 'min:0'],
        ];
    }
}
