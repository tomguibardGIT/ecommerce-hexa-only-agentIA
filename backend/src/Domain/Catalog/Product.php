<?php

namespace App\Domain\Catalog;

final readonly class Product
{
    public function __construct(
        public string $id,
        public string $name,
        public int $priceCents,
        public int $ratingTenths,
        public string $photoName,
        public int $reviews,
        public ?string $badge,
        public string $category,
        public string $brand,
    ) {
    }
}
