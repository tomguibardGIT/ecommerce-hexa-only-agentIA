<?php

namespace App\Application\Identity;

use App\Application\Port\IdentitySession;
use App\Application\Port\PasswordHasher;
use App\Domain\Identity\User;
use App\Domain\Identity\UserRepository;

final class AuthenticateUser
{
    public function __construct(
        private UserRepository $users,
        private PasswordHasher $passwords,
        private IdentitySession $session,
    ) {
    }

    public function execute(string $email, string $password): User
    {
        $user = $this->users->findByEmail(strtolower(trim($email)));
        if (!$user || !$this->passwords->verify($password, $user->passwordHash)) {
            throw new \DomainException('Adresse e-mail ou mot de passe incorrect.');
        }

        $this->session->authenticate($user->id);

        return $user;
    }
}
