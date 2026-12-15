<?php

namespace App\Domain\Catalog;

final readonly class ProductCriteria
{
    public function __construct(
        public ?string $search = null,
        public ?string $category = null,
        public ?string $brand = null,
        public ?int $minPriceCents = null,
        public ?int $maxPriceCents = null,
        public string $sort = 'relevance',
    ) {
    }
}
