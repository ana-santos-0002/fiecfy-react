# Configuração e testes da API

## Ambiente local

1. Instale PHP 8.2+ com as extensões exigidas pelo Laravel, Composer, MySQL e Node.js (somente para os assets padrão do esqueleto Laravel).
2. Execute `composer install`.
3. Copie `.env.example` para `.env` e configure `DB_DATABASE`, `DB_USERNAME` e `DB_PASSWORD` para um banco MySQL de desenvolvimento.
4. Execute `php artisan key:generate`.
5. Execute `php artisan migrate --seed` para aplicar as migrations e inserir dados de demonstração.
6. Execute `php artisan storage:link` para publicar os arquivos armazenados no disco `public`.
7. Execute `php artisan serve`.

> `php artisan migrate:fresh --seed` apaga e recria todas as tabelas. Use somente em um banco descartável de desenvolvimento/teste, nunca no banco de produção ou em um banco com dados que deseja preservar.

## Mailtrap

Configure `MAIL_MAILER=smtp`, `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD` e `MAIL_FROM_ADDRESS` com os dados SMTP exibidos na sua conta Mailtrap. O projeto não contém credenciais. O cadastro em `POST /api/auth/register` tenta enviar o e-mail de boas-vindas usando essas configurações.

## CORS e produção

Defina `CORS_ALLOWED_ORIGINS` com a origem exata do Front-End, separando múltiplas origens por vírgula. Em produção, configure `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL` e as credenciais do MySQL remoto na plataforma de hospedagem.

## Collection

Importe `Spotify_API.postman_collection.json` no Postman. A variável `baseUrl` já aponta para `http://127.0.0.1:8000/api`. Faça registro ou login para que o token seja salvo automaticamente na variável `token`.
