# Fiecfy

Fiecfy is a React 19 + Vite + Tailwind SPA in `src/front` backed by a Laravel 12 / Sanctum API in `src/back`. The root-level Vite app is an older scaffold and is not the integrated application. The Laravel application uses MySQL; API reads for artists, albums, and songs are public, while account and playlist routes require Sanctum bearer tokens.

## Local setup

### Backend

```powershell
cd src/back
composer install
Copy-Item .env.example .env   # only if .env does not exist
php artisan key:generate      # only if APP_KEY is empty
```

Set `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, and `DB_PASSWORD` in `src/back/.env` for your local MySQL. Then:

```powershell
php artisan config:clear
php artisan migrate:status
php artisan migrate
php artisan storage:link
php artisan serve
```

The local database used for this inspection already had all migrations applied. Do not run `migrate:fresh` on it. `db:seed` currently creates synthetic catalog records and additional user playlists; review its behavior and your target database contents before running it. The known demo user in the seeder is `test@example.com` / `password` only when that seeder has been run.

### Frontend

```powershell
cd src/front
npm.cmd install
Copy-Item .env.example .env   # only if .env does not exist
npm.cmd run dev
```

The frontend reads `VITE_API_URL` from `src/front/.env`; the local default is `http://127.0.0.1:8000/api`. For a production build, run `npm.cmd run build`.

## API collection

Import [the Postman collection](src/back/docs/Spotify_API.postman_collection.json). Set `baseUrl` and `token` collection variables. The collection follows the routes in `src/back/routes/api.php`.

## Current execution caveats

- The available runtime is PHP 8.6.0. Laravel 12 emits a `FileSessionHandler` interface warning under this runtime that the framework converts to an exception; HTTP API requests currently return 500. Use a PHP release supported by the installed Laravel dependencies (PHP 8.4 is a safe local target) or update the framework/runtime compatibility before relying on the local API.
- The checked-in test suite is only the Laravel example tests. PHP 8.6 also produces framework deprecations in PHPUnit. The backend tests are not currently passing.
- Public storage is configured, but there are no audio files in `storage/app/public`. A song without a verified audio file remains unplayable. Use audio you own or have permission to distribute.

See [DEPLOYMENT.md](DEPLOYMENT.md) for Railway, Vercel, storage, and mail setup.
