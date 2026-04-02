#!/bin/sh
set -e

cd /var/www/html

if [ ! -f .env ]; then
  echo "No .env found; copying .env.example to .env"
  cp .env.example .env
fi

if [ ! -d vendor ] || [ ! -f vendor/autoload.php ]; then
  echo "Running composer install (first start or empty vendor volume)..."
  export COMPOSER_NO_AUDIT="${COMPOSER_NO_AUDIT:-1}"
  n=0
  until [ "$n" -ge 5 ]; do
    composer install --no-interaction --prefer-dist --no-scripts --no-progress && break
    n=$((n + 1))
    echo "composer install failed (attempt $n/5), retrying in 5s..."
    sleep 5
  done
  if [ ! -f vendor/autoload.php ]; then
    echo "composer install did not produce vendor/autoload.php — exiting."
    exit 1
  fi
  composer dump-autoload --optimize --no-scripts
fi

php artisan config:clear 2>/dev/null || true

if ! grep -q '^APP_KEY=base64:.\{20\}' .env 2>/dev/null; then
  php artisan key:generate --force --no-interaction
fi

php artisan package:discover --ansi --no-interaction 2>/dev/null || true

echo "Waiting for PostgreSQL..."
until php docker/wait-for-db.php; do
  sleep 2
done

php artisan migrate --force --no-interaction

php artisan storage:link --force --no-interaction 2>/dev/null || true

exec "$@"
