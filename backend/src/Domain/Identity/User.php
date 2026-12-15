<?php

namespace App\Domain\Identity;

final readonly class User
{
    public function __construct(
        public string $id,
        public string $firstname,
        public string $lastname,
        public string $email,
        public string $passwordHash,
    ) {
    }
}
