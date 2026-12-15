<?php

namespace App\Domain\Ordering;

interface OrderRepository
{
    public function save(Order $order): void;

    /** @return OrderSummary[] */
    public function findSummariesByUser(string $userId): array;
}
