<?php

namespace App\Application\Account;

use App\Application\Identity\Unauthenticated;
use App\Application\Port\IdentitySession;
use App\Domain\Identity\UserRepository;
use App\Domain\Ordering\AddressRepository;
use App\Domain\Ordering\OrderRepository;

final class GetAccount
{
    public function __construct(
        private IdentitySession $session,
        private UserRepository $users,
        private AddressRepository $addresses,
        private OrderRepository $orders,
    ) {
    }

    public function execute(): AccountSnapshot
    {
        $userId = $this->session->userId();
        if (!$userId || !$this->users->findById($userId)) {
            $this->session->clear();
            throw new Unauthenticated('Connectez-vous pour accéder à votre compte.');
        }

        return new AccountSnapshot(
            $this->addresses->findByUser($userId),
            $this->orders->findSummariesByUser($userId),
        );
    }
}
