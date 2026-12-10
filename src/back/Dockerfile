FROM php:8.3-apache

ENV APACHE_DOCUMENT_ROOT=/var/www/html/public

RUN apt-get update \
    && apt-get install -y --no-install-recommends libonig-dev unzip \
    && docker-php-ext-install mbstring pdo_mysql \
    && rm -rf /var/lib/apt/lists/* \
    && (a2dismod mpm_event 2>/dev/null || true) \
    && (a2dismod mpm_worker 2>/dev/null || true) \
    && a2enmod mpm_prefork rewrite \
    && for module in /etc/apache2/mods-enabled/mpm_*.load; do \
        [ "$module" = "/etc/apache2/mods-enabled/mpm_prefork.load" ] || rm -f "$module"; \
    done \
    && test "$(find /etc/apache2/mods-enabled -maxdepth 1 -type l -name 'mpm_*.load' | wc -l)" -eq 1 \
    && apache2 -l \
    && grep -R "LoadModule mpm_" /etc/apache2 \
    && apachectl configtest

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

COPY . .

RUN composer install --no-dev --no-interaction --prefer-dist --optimize-autoloader \
    && sed -ri -e "s!/var/www/html!${APACHE_DOCUMENT_ROOT}!g" /etc/apache2/sites-available/*.conf \
    && printf '<Directory %s>\n    AllowOverride All\n    Require all granted\n</Directory>\n' "$APACHE_DOCUMENT_ROOT" >> /etc/apache2/apache2.conf \
    && chown -R www-data:www-data storage bootstrap/cache \
    && chmod -R ug+rwx storage bootstrap/cache

COPY railway-start.sh /usr/local/bin/railway-start
RUN chmod +x /usr/local/bin/railway-start

EXPOSE 8080

CMD ["/usr/local/bin/railway-start"]
