<?php

namespace App\Domain\Catalog;

interface CategoryRepository
{
    /** @return string[] */
    public function findAllNames(): array;
}
