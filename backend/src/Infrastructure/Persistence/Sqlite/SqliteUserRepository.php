<?php

namespace App\Infrastructure\Persistence\Sqlite;

use App\Domain\Identity\EmailAlreadyRegistered;
use App\Domain\Identity\User;
use App\Domain\Identity\UserRepository;
use PDOException;

final class SqliteUserRepository implements UserRepository
{
    public function __construct(private SqliteConnection $connection)
    {
    }

    public function findById(string $id): ?User
    {
        $statement = $this->connection->pdo()->prepare('SELECT * FROM users WHERE id = :id');
        $statement->execute(['id' => $id]);
        $row = $statement->fetch();

        return $row ? self::map($row) : null;
    }

    public function findByEmail(string $email): ?User
    {
        $statement = $this->connection->pdo()->prepare('SELECT * FROM users WHERE email = :email');
        $statement->execute(['email' => $email]);
        $row = $statement->fetch();

        return $row ? self::map($row) : null;
    }

    public function save(User $user): void
    {
        try {
            $statement = $this->connection->pdo()->prepare('
                INSERT INTO users(id, firstname, lastname, password, email)
                VALUES(:id, :firstname, :lastname, :password, :email)
            ');
            $statement->execute([
                'id' => $user->id,
                'firstname' => $user->firstname,
                'lastname' => $user->lastname,
                'password' => $user->passwordHash,
                'email' => $user->email,
            ]);
        } catch (PDOException $error) {
            if (str_contains($error->getMessage(), 'UNIQUE')) {
                throw new EmailAlreadyRegistered('Cette adresse e-mail est déjà utilisée.', previous: $error);
            }
            throw $error;
        }
    }

    private static function map(array $row): User
    {
        return new User($row['id'], $row['firstname'], $row['lastname'], $row['email'], $row['password']);
    }
}
