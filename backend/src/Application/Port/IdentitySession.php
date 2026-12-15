<?php

namespace App\Application\Port;

interface IdentitySession
{
    public function authenticate(string $userId): void;

    public function userId(): ?string;

    public function clear(): void;
}
