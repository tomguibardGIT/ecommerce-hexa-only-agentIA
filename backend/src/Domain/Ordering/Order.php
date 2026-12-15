<?php

namespace App\Domain\Ordering;

use App\Domain\Shared\Uuid;

final readonly class Order
{
    public const SHIPPING_THRESHOLD_CENTS = 9900;
    public const SHIPPING_FEE_CENTS = 590;

    /** @param OrderLine[] $lines */
    private function __construct(
        public string $id,
        public string $userId,
        public Address $deliveryAddress,
        public array $lines,
        public int $totalPriceCents,
        public string $status = 'pending',
    ) {
    }

    /** @param OrderLine[] $lines */
    public static function place(string $userId, Address $deliveryAddress, array $lines): self
    {
        if (!$lines) {
            throw new \InvalidArgumentException('La commande doit contenir au moins un article.');
        }
        if ($deliveryAddress->userId !== $userId) {
            throw new \InvalidArgumentException('L’adresse doit appartenir au client.');
        }
        $productIds = [];
        foreach ($lines as $line) {
            if (!$line instanceof OrderLine) {
                throw new \InvalidArgumentException('La commande contient une ligne invalide.');
            }
            if (isset($productIds[$line->productId])) {
                throw new \InvalidArgumentException('Un produit ne peut apparaître qu’une fois dans une commande.');
            }
            $productIds[$line->productId] = true;
        }

        $subtotal = array_sum(array_map(static fn (OrderLine $line): int => $line->totalCents(), $lines));
        $total = $subtotal + ($subtotal < self::SHIPPING_THRESHOLD_CENTS ? self::SHIPPING_FEE_CENTS : 0);

        return new self(Uuid::generate(), $userId, $deliveryAddress, $lines, $total);
    }
}
