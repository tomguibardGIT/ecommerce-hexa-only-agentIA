<?php

namespace App\Infrastructure\Security;

use App\Application\Port\PasswordHasher;

final class NativePasswordHasher implements PasswordHasher
{
    public function hash(string $password): string
    {
        $hash = password_hash($password, PASSWORD_DEFAULT);
        if ($hash === false) {
            throw new \RuntimeException('Impossible de sécuriser le mot de passe.');
        }

        return $hash;
    }

    public function verify(string $password, string $hash): bool
    {
        return password_verify($password, $hash);
    }
}
