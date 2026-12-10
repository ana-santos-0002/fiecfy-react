# Deployment preparation

No cloud accounts, credentials, or public URLs were available in this workspace. These files prepare the two deploy targets; publishing still requires linking the repository and configuring the providers.

## Railway: Laravel API and MySQL

1. Create a Railway project and add a MySQL service.
2. Add the Laravel service from this repository and set its **Root Directory** to `src/back`. The backend Dockerfile builds PHP 8.3 with Apache, `pdo_mysql`, and the Laravel public document root; the container listens on Railway's `PORT`.
3. Set production variables on the Laravel service. Use Railway's MySQL reference variables or the provider's generated connection values:

   ```text
   APP_ENV=production
   APP_DEBUG=false
   APP_KEY=<generate a unique production key with php artisan key:generate --show>
   APP_URL=https://<the-generated-api-domain>
   DB_CONNECTION=mysql
   DB_HOST=<Railway MySQL host>
   DB_PORT=<Railway MySQL port>
   DB_DATABASE=<Railway database name>
   DB_USERNAME=<Railway database user>
   DB_PASSWORD=<Railway database password>
   FILESYSTEM_DISK=public
   CORS_ALLOWED_ORIGINS=https://<the-frontend-domain>
   MAIL_MAILER=smtp
   MAIL_HOST=<Mailtrap SMTP host>
   MAIL_PORT=<Mailtrap SMTP port>
   MAIL_USERNAME=<Mailtrap username>
   MAIL_PASSWORD=<Mailtrap password>
   MAIL_ENCRYPTION=tls
   MAIL_FROM_ADDRESS=<verified sender>
   MAIL_FROM_NAME=Fiecfy
   ```

4. Generate `APP_KEY` locally with `php artisan key:generate --show`; paste its output into Railway's secret variable field. Do not commit it.
5. Deploy, confirm `/up`, then run `php artisan migrate --force` once from the Railway service after reviewing the migration plan and confirming the target database. Do not use `migrate:fresh` in production.
6. Create S3-compatible object storage before accepting uploads. Railway's local filesystem may be ephemeral; the existing filesystem config supports S3, but bucket credentials, access policy, public URL, and CORS must be supplied and tested.
7. Configure a Mailtrap SMTP inbox and verify delivery. Registration catches SMTP failures, but delivery is not verified until real credentials are configured.

The backend image uses Apache with Laravel's `public` directory as its document root and does not run `php artisan serve`. For an existing Railway service that still supports Config as Code, configure its file path as `/src/back/railway.json`; set the service root directory to `src/back`. Railway documents Config as Code as deprecated, so for a new service rely on automatic Dockerfile detection and set the `/up` health check in service settings. The Dockerfile's start script binds Apache to Railway's `PORT`.

The `public` Laravel disk writes to the container filesystem, which is ephemeral. Before accepting uploads, attach a Railway volume at `/var/www/html/storage/app/public` and keep `FILESYSTEM_DISK=public`. This uses Railway's persistent volume and does not require adding an object-storage driver. The volume itself must be configured in Railway; this repository change does not create it.

## Vercel: React SPA

1. Import the repository into Vercel and set **Root Directory** to `src/front`.
2. Use `npm run build` and output directory `dist` (Vercel installs the lockfile dependencies).
3. Set `VITE_API_URL=https://<the-generated-api-domain>/api` in the Vercel project's production environment, then redeploy. Vite embeds this value at build time. Production requests fail with an explicit configuration error when the variable is missing, relative, localhost, or not HTTPS; the local `/api` Vite proxy remains development-only.
4. Copy the generated frontend origin into Railway's `CORS_ALLOWED_ORIGINS` and redeploy the API.
5. Open `/`, `/login`, and refresh an internal route to confirm SPA fallback and API CORS in the deployed browser.

`src/front/vercel.json` rewrites SPA routes to `index.html`. A deployment is not complete until the two public domains, CORS, authentication, file URLs, and audio playback have been verified together.

## Netlify alternative

Set the base directory to `src/front`, build command `npm run build`, publish directory `dist`, and `VITE_API_URL` as above. The existing `public/_redirects` file handles SPA route fallback.

## Local content and licensing

The current storage directory contains no audio files and the seed data does not include the required MPB, instrumental, or lo-fi catalog. Upload user-owned or licensed files through the API after storage is configured. Verify each uploaded file URL returns audio bytes and a valid content type before associating it with track metadata. Do not label substitute recordings as originals.
