<?php

declare(strict_types=1);

/**
 * Docker healthcheck: something must accept connections on port 8000 (php artisan serve).
 * TCP-only avoids relying on allow_url_fopen for HTTP.
 */
$errno = 0;
$errstr = '';
$fp = @stream_socket_client('tcp://127.0.0.1:8000', $errno, $errstr, 3);
if ($fp !== false) {
    fclose($fp);
    exit(0);
}

exit(1);
