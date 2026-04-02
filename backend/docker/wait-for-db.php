<?php

declare(strict_types=1);

$host = getenv('DB_HOST') ?: 'postgres';
$port = getenv('DB_PORT') ?: '5432';
$db = getenv('DB_DATABASE') ?: 'plateau';
$user = getenv('DB_USERNAME') ?: 'plateau';
$pass = getenv('DB_PASSWORD') ?: 'plateau';

try {
    $dsn = sprintf(
        'pgsql:host=%s;port=%s;dbname=%s;sslmode=%s',
        $host,
        $port,
        $db,
        getenv('DB_SSLMODE') ?: 'prefer'
    );
    new PDO(
        $dsn,
        $user,
        $pass,
        [PDO::ATTR_TIMEOUT => 3]
    );
    exit(0);
} catch (Throwable) {
    exit(1);
}
