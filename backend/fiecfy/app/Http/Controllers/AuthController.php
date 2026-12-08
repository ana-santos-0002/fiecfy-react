<?php

namespace App\Http\Controllers;

use App\Http\Requests\LoginRequest;
use App\Http\Requests\RegisterUserRequest;
use App\Http\Resources\UserResource;
use App\Mail\WelcomeMail;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function register(RegisterUserRequest $request)
    {
        $data = $request->validated();
        $user = User::create($data);

        // O transport "log" registra o e-mail localmente, mas não o entrega ao Mailtrap.
        $welcomeEmailSent = false;
        $mailTransport = config('mail.default');

        try {
            Mail::to($user->email)->send(new WelcomeMail($user));
            $welcomeEmailSent = $mailTransport !== 'log';
        } catch (\Throwable $exception) {
            Log::warning('Não foi possível enviar o e-mail de boas-vindas.', [
                'user_id' => $user->id,
                'exception' => get_class($exception),
            ]);
        }

        $token = $user->createToken('spotify-api')->plainTextToken;

        return response()->json([
            'message' => $welcomeEmailSent
                ? 'Usuário registrado com sucesso. E-mail de boas-vindas enviado.'
                : 'Usuário registrado com sucesso, mas o e-mail de boas-vindas não foi entregue. Verifique o SMTP.',
            'welcome_email_sent' => $welcomeEmailSent,
            'user' => new UserResource($user),
            'token' => $token,
            'token_type' => 'Bearer',
        ], 201);
    }

    public function login(LoginRequest $request)
    {
        $credentials = $request->validated();
        $user = User::where('email', $credentials['email'])->first();

        if (!$user || !Hash::check($credentials['password'], $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['As credenciais informadas são inválidas.'],
            ]);
        }

        $token = $user->createToken('spotify-api')->plainTextToken;

        return response()->json([
            'message' => 'Login realizado com sucesso.',
            'user' => new UserResource($user),
            'token' => $token,
            'token_type' => 'Bearer',
        ]);
    }

    public function me(Request $request)
    {
        return new UserResource($request->user());
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()?->delete();

        return response()->json(['message' => 'Logout realizado com sucesso.']);
    }
}
