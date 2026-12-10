#!/bin/sh
set -eu

port="${PORT:-8080}"

cp /etc/nginx/templates/fiecfy.conf.template /etc/nginx/sites-enabled/default
sed -i "s/\${PORT}/${port}/g" /etc/nginx/sites-enabled/default

mkdir -p /var/www/html/storage/app/public
chown -R www-data:www-data /var/www/html/storage/app/public
ln -sfn /var/www/html/storage/app/public /var/www/html/public/storage

php-fpm -D
nginx -t
exec nginx -g 'daemon off;'
