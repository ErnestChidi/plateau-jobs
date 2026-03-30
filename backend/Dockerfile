FROM php:8.4-cli-bookworm

ENV COMPOSER_ALLOW_SUPERUSER=1 \
    COMPOSER_NO_AUDIT=1

RUN apt-get update && apt-get install -y --no-install-recommends \
    git \
    unzip \
    libpq-dev \
    libzip-dev \
    libicu-dev \
    libxml2-dev \
    zip \
    && docker-php-ext-configure intl \
    && docker-php-ext-install -j$(nproc) intl pdo pdo_pgsql zip bcmath pcntl \
    && rm -rf /var/lib/apt/lists/*

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

COPY . .

# Composer runs in entrypoint.sh when vendor/ is empty (named volume). That avoids
# build-time failures from blocked Packagist/proxy/timeouts; runtime usually has working DNS.
RUN chmod +x docker/entrypoint.sh

EXPOSE 8000

# Use `sh` so the bind-mounted repo copy does not need the executable bit (volume hides image chmod).
ENTRYPOINT ["sh", "/var/www/html/docker/entrypoint.sh"]
CMD ["php", "artisan", "serve", "--host=0.0.0.0", "--port=8000"]
