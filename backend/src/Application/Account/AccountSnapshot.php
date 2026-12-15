<?php

namespace App\Application\Account;

use App\Domain\Ordering\Address;
use App\Domain\Ordering\OrderSummary;

final readonly class AccountSnapshot
{
    /** @param Address[] $addresses @param OrderSummary[] $orders */
    public function __construct(
        public array $addresses,
        public array $orders,
    ) {
    }
}
