<?php

namespace App\Domain\Ordering;

interface AddressRepository
{
    /** @return Address[] */
    public function findByUser(string $userId): array;
}
