<?php

namespace App\Application\Identity;

use App\Application\Port\IdentitySession;

final class LogoutUser
{
    public function __construct(private IdentitySession $session)
    {
    }

    public function execute(): void
    {
        $this->session->clear();
    }
}
