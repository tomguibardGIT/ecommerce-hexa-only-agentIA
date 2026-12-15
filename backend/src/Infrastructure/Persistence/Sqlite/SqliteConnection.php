<?php

namespace App\Infrastructure\Persistence\Sqlite;

use PDO;

final class SqliteConnection
{
    private PDO $pdo;

    public function __construct(string $projectDir)
    {
        $directory = $projectDir.'/var';
        if (!is_dir($directory) && !mkdir($directory, 0775, true) && !is_dir($directory)) {
            throw new \RuntimeException('Impossible de créer le dossier de la base de données.');
        }

        $this->pdo = new PDO('sqlite:'.$directory.'/store.sqlite');
        $this->pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        $this->pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
        $this->pdo->exec('PRAGMA foreign_keys = ON');
        SqliteSchema::initialize($this->pdo);
    }

    public function pdo(): PDO
    {
        return $this->pdo;
    }
}
