<?php

namespace App\Domain\Ordering;

final readonly class Address
{
    public function __construct(
        public string $id,
        public string $userId,
        public string $street,
        public string $zipCode,
        public string $city,
        public string $country,
    ) {
    }
}
