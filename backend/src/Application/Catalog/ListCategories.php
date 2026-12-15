<?php

namespace App\Application\Catalog;

use App\Domain\Catalog\CategoryRepository;

final class ListCategories
{
    public function __construct(private CategoryRepository $categories)
    {
    }

    /** @return string[] */
    public function execute(): array
    {
        return $this->categories->findAllNames();
    }
}
