#!/bin/sh
set -eu

port="${PORT:-8080}"

sed -i "s/Listen 80/Listen ${port}/" /etc/apache2/ports.conf
sed -i "s/<VirtualHost \*:80>/<VirtualHost *:${port}>/" /etc/apache2/sites-available/000-default.conf

mkdir -p /var/www/html/storage/app/public
chown www-data:www-data /var/www/html/storage/app/public
ln -sfn /var/www/html/storage/app/public /var/www/html/public/storage

exec apache2-foreground
