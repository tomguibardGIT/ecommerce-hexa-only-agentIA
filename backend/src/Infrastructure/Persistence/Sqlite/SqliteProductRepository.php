<?php

namespace App\Infrastructure\Persistence\Sqlite;

use App\Domain\Catalog\Product;
use App\Domain\Catalog\ProductCriteria;
use App\Domain\Catalog\ProductRepository;
use PDO;

final class SqliteProductRepository implements ProductRepository
{
    public function __construct(private SqliteConnection $connection)
    {
    }

    public function findAll(ProductCriteria $criteria): array
    {
        $sql = $this->selectProducts();
        $conditions = [];
        $parameters = [];
        if ($criteria->category !== null && $criteria->category !== '') {
            $conditions[] = 'c.name = :category';
            $parameters['category'] = $criteria->category;
        }
        if ($criteria->brand !== null && $criteria->brand !== '') {
            $conditions[] = 'b.name = :brand';
            $parameters['brand'] = $criteria->brand;
        }
        if ($criteria->search !== null && trim($criteria->search) !== '') {
            $conditions[] = '(LOWER(p.name) LIKE :productSearch OR LOWER(b.name) LIKE :brandSearch)';
            $search = '%'.mb_strtolower(trim($criteria->search)).'%';
            $parameters['productSearch'] = $search;
            $parameters['brandSearch'] = $search;
        }
        if ($criteria->minPriceCents !== null) {
            $conditions[] = 'p.price >= :minPrice';
            $parameters['minPrice'] = $criteria->minPriceCents;
        }
        if ($criteria->maxPriceCents !== null) {
            $conditions[] = 'p.price <= :maxPrice';
            $parameters['maxPrice'] = $criteria->maxPriceCents;
        }
        if ($conditions) {
            $sql .= ' WHERE '.implode(' AND ', $conditions);
        }
        $sql .= match ($criteria->sort) {
            'price-asc' => ' ORDER BY p.price ASC',
            'price-desc' => ' ORDER BY p.price DESC',
            'rating' => ' ORDER BY p.rating DESC',
            default => ' ORDER BY p.rowid ASC',
        };

        $statement = $this->connection->pdo()->prepare($sql);
        $statement->execute($parameters);

        return array_map(self::map(...), $statement->fetchAll());
    }

    public function findById(string $id): ?Product
    {
        $statement = $this->connection->pdo()->prepare($this->selectProducts().' WHERE p.id = :id');
        $statement->execute(['id' => $id]);
        $row = $statement->fetch();

        return $row ? self::map($row) : null;
    }

    private function selectProducts(): string
    {
        return 'SELECT p.id, p.name, p.price, p.rating, p.photo_name, p.reviews, p.badge, c.name AS category, b.name AS brand
                FROM products p
                JOIN categories c ON c.id = p.category_id
                JOIN brands b ON b.id = p.brand_id';
    }

    private static function map(array $row): Product
    {
        return new Product(
            $row['id'],
            $row['name'],
            (int) $row['price'],
            (int) $row['rating'],
            $row['photo_name'],
            (int) $row['reviews'],
            $row['badge'],
            $row['category'],
            $row['brand'],
        );
    }
}
