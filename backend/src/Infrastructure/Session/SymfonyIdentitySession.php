<?php

namespace App\Infrastructure\Session;

use App\Application\Port\IdentitySession;
use Symfony\Component\HttpFoundation\RequestStack;

final class SymfonyIdentitySession implements IdentitySession
{
    public function __construct(private RequestStack $requests)
    {
    }

    public function authenticate(string $userId): void
    {
        $session = $this->requests->getSession();
        $session->migrate(true);
        $session->set('user_id', $userId);
    }

    public function userId(): ?string
    {
        $userId = $this->requests->getSession()->get('user_id');

        return is_string($userId) ? $userId : null;
    }

    public function clear(): void
    {
        $this->requests->getSession()->remove('user_id');
    }
}
