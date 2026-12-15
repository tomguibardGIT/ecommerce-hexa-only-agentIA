<?php

namespace App\Application\Catalog;

use App\Domain\Catalog\ProductCriteria;
use App\Domain\Catalog\ProductRepository;

final class ListProducts
{
    public function __construct(private ProductRepository $products)
    {
    }

    /** @return \App\Domain\Catalog\Product[] */
    public function execute(ProductCriteria $criteria): array
    {
        return $this->products->findAll($criteria);
    }
}
