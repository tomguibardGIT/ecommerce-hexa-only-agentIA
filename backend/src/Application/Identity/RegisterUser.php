<?php

namespace App\Application\Identity;

use App\Application\Port\IdentitySession;
use App\Application\Port\PasswordHasher;
use App\Domain\Identity\EmailAlreadyRegistered;
use App\Domain\Identity\User;
use App\Domain\Identity\UserRepository;
use App\Domain\Shared\Uuid;

final class RegisterUser
{
    public function __construct(
        private UserRepository $users,
        private PasswordHasher $passwords,
        private IdentitySession $session,
    ) {
    }

    public function execute(string $firstname, string $lastname, string $email, string $password): User
    {
        $firstname = trim($firstname);
        $lastname = trim($lastname);
        $email = strtolower(trim($email));

        if ($firstname === '' || $lastname === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 8) {
            throw new \InvalidArgumentException('E-mail invalide ou champs manquants. Le mot de passe doit contenir au moins 8 caractères.');
        }
        if ($this->users->findByEmail($email)) {
            throw new EmailAlreadyRegistered('Cette adresse e-mail est déjà utilisée.');
        }

        $user = new User(Uuid::generate(), $firstname, $lastname, $email, $this->passwords->hash($password));
        $this->users->save($user);
        $this->session->authenticate($user->id);

        return $user;
    }
}
