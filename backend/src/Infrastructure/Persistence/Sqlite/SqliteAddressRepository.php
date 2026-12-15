<?php

namespace App\Infrastructure\Persistence\Sqlite;

use App\Domain\Ordering\Address;
use App\Domain\Ordering\AddressRepository;

final class SqliteAddressRepository implements AddressRepository
{
    public function __construct(private SqliteConnection $connection)
    {
    }

    public function findByUser(string $userId): array
    {
        $statement = $this->connection->pdo()->prepare('
            SELECT MIN(id) AS id, user_id, street, zip_code, city, country
            FROM addresses
            WHERE user_id = :user
            GROUP BY street, zip_code, city, country
            ORDER BY MIN(rowid)
        ');
        $statement->execute(['user' => $userId]);

        return array_map(
            static fn (array $row): Address => new Address($row['id'], $row['user_id'], $row['street'], $row['zip_code'], $row['city'], $row['country']),
            $statement->fetchAll(),
        );
    }
}
