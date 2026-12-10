<?php

use Illuminate\Auth\AuthenticationException;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->trustProxies(at: '*');
        // O middleware auth:sanctum é aplicado diretamente aos grupos de rotas da API.
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $isApiRequest = fn (Request $request): bool => $request->is('api/*');

        $exceptions->shouldRenderJsonWhen(
            fn (Request $request, \Throwable $exception): bool => $isApiRequest($request) || $request->expectsJson()
        );

        $exceptions->render(function (ValidationException $exception, Request $request) use ($isApiRequest) {
            if (!$isApiRequest($request)) {
                return null;
            }

            return response()->json([
                'message' => 'Os dados enviados são inválidos.',
                'errors' => $exception->errors(),
            ], 422);
        });

        $exceptions->render(function (AuthenticationException $exception, Request $request) use ($isApiRequest) {
            if (!$isApiRequest($request)) {
                return null;
            }

            return response()->json(['message' => 'Não autenticado. Envie um Bearer Token válido.'], 401);
        });

        $exceptions->render(function (ModelNotFoundException $exception, Request $request) use ($isApiRequest) {
            if (!$isApiRequest($request)) {
                return null;
            }

            return response()->json(['message' => 'Registro não encontrado.'], 404);
        });

        $exceptions->render(function (NotFoundHttpException $exception, Request $request) use ($isApiRequest) {
            if (!$isApiRequest($request)) {
                return null;
            }

            return response()->json(['message' => 'Rota ou recurso não encontrado.'], 404);
        });

        $exceptions->render(function (\Throwable $exception, Request $request) use ($isApiRequest) {
            if (!$isApiRequest($request) || $exception instanceof HttpExceptionInterface) {
                return null;
            }

            return response()->json(['message' => 'Erro interno do servidor.'], 500);
        });
    })->create();
