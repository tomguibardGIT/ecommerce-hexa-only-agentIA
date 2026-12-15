<?php

namespace App\Domain\Ordering;

final readonly class OrderSummary
{
    public function __construct(
        public string $id,
        public string $status,
        public int $totalPriceCents,
    ) {
    }
}
