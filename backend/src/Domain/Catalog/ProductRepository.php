<?php

namespace App\Domain\Catalog;

interface ProductRepository
{
    /** @return Product[] */
    public function findAll(ProductCriteria $criteria): array;

    public function findById(string $id): ?Product;
}
