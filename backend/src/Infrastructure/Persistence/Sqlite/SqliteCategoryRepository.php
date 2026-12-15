<?php

namespace App\Infrastructure\Persistence\Sqlite;

use App\Domain\Catalog\CategoryRepository;
use PDO;

final class SqliteCategoryRepository implements CategoryRepository
{
    public function __construct(private SqliteConnection $connection)
    {
    }

    public function findAllNames(): array
    {
        return $this->connection->pdo()->query('SELECT name FROM categories ORDER BY name')->fetchAll(PDO::FETCH_COLUMN);
    }
}
