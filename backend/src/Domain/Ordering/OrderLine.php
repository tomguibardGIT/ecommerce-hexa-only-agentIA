<?php

namespace App\Domain\Ordering;

final readonly class OrderLine
{
    public function __construct(
        public string $productId,
        public int $quantity,
        public int $unitPriceCents,
    ) {
        if ($productId === '') {
            throw new \InvalidArgumentException('La référence du produit est obligatoire.');
        }
        if ($quantity < 1 || $quantity > 30) {
            throw new \InvalidArgumentException('La quantité doit être comprise entre 1 et 30.');
        }
        if ($unitPriceCents < 0) {
            throw new \InvalidArgumentException('Le prix unitaire ne peut pas être négatif.');
        }
    }

    public function totalCents(): int
    {
        return $this->quantity * $this->unitPriceCents;
    }
}
