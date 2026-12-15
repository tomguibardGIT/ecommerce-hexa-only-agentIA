<?php

namespace App\Infrastructure\Persistence\Sqlite;

use App\Domain\Shared\Uuid;
use PDO;

final class SqliteSchema
{
    public static function initialize(PDO $pdo): void
    {
        $pdo->exec(<<<'SQL'
            CREATE TABLE IF NOT EXISTS categories (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL UNIQUE
            );
            CREATE TABLE IF NOT EXISTS brands (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL UNIQUE
            );
            CREATE TABLE IF NOT EXISTS products (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                price INTEGER NOT NULL,
                rating INTEGER NOT NULL DEFAULT 0,
                photo_name TEXT NOT NULL,
                reviews INTEGER NOT NULL DEFAULT 0,
                badge TEXT,
                category_id TEXT NOT NULL REFERENCES categories(id),
                brand_id TEXT NOT NULL REFERENCES brands(id)
            );
            CREATE TABLE IF NOT EXISTS users (
                id TEXT PRIMARY KEY,
                firstname TEXT NOT NULL,
                lastname TEXT NOT NULL,
                password TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE
            );
            CREATE TABLE IF NOT EXISTS addresses (
                id TEXT PRIMARY KEY,
                user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                street TEXT NOT NULL,
                zip_code TEXT NOT NULL,
                city TEXT NOT NULL,
                country TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS orders (
                id TEXT PRIMARY KEY,
                billing_address_id TEXT REFERENCES addresses(id),
                delivery_address_id TEXT REFERENCES addresses(id),
                user_id TEXT NOT NULL REFERENCES users(id),
                total_price INTEGER NOT NULL,
                status TEXT NOT NULL DEFAULT 'pending'
            );
            CREATE TABLE IF NOT EXISTS order_products (
                order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
                product_id TEXT NOT NULL REFERENCES products(id),
                quantity INTEGER NOT NULL CHECK(quantity > 0),
                unit_price INTEGER NOT NULL,
                PRIMARY KEY(order_id, product_id)
            );
        SQL);

        if ((int) $pdo->query('SELECT COUNT(*) FROM products')->fetchColumn() > 0) {
            return;
        }

        self::seedProducts($pdo);
    }

    private static function seedProducts(PDO $pdo): void
    {
        $products = [
            ['Freinage', 'Brembo', 'Disque de frein ventilé', 6490, 48, 124, 'brake-disc.svg', 'Best-seller'],
            ['Filtration', 'Bosch', 'Filtre à huile P 3314', 1290, 47, 86, 'oil-filter.svg', null],
            ['Suspension', 'Monroe', 'Amortisseur avant Reflex', 8990, 46, 52, 'shock-absorber.svg', null],
            ['Électricité', 'Varta', 'Batterie Blue Dynamic 60 Ah', 10990, 49, 103, 'battery.svg', 'Très bien noté'],
            ['Freinage', 'TRW', 'Jeu de plaquettes de frein', 3890, 48, 71, 'brake-pads.svg', null],
            ['Allumage', 'NGK', 'Bougie d’allumage Iridium', 1650, 47, 44, 'spark-plug.svg', null],
        ];

        $pdo->beginTransaction();
        try {
            $insertProduct = $pdo->prepare('
                INSERT INTO products(id, name, price, rating, photo_name, reviews, badge, category_id, brand_id)
                VALUES(:id, :name, :price, :rating, :photo, :reviews, :badge, :category, :brand)
            ');
            foreach ($products as [$category, $brand, $name, $price, $rating, $reviews, $photo, $badge]) {
                $insertProduct->execute([
                    'id' => Uuid::generate(),
                    'name' => $name,
                    'price' => $price,
                    'rating' => $rating,
                    'photo' => $photo,
                    'reviews' => $reviews,
                    'badge' => $badge,
                    'category' => self::findOrCreateId($pdo, 'categories', $category),
                    'brand' => self::findOrCreateId($pdo, 'brands', $brand),
                ]);
            }
            $pdo->commit();
        } catch (\Throwable $error) {
            $pdo->rollBack();
            throw $error;
        }
    }

    private static function findOrCreateId(PDO $pdo, string $table, string $name): string
    {
        $find = $pdo->prepare("SELECT id FROM $table WHERE name = :name");
        $find->execute(['name' => $name]);
        $id = $find->fetchColumn();
        if ($id !== false) {
            return $id;
        }

        $id = Uuid::generate();
        $insert = $pdo->prepare("INSERT INTO $table(id, name) VALUES(:id, :name)");
        $insert->execute(['id' => $id, 'name' => $name]);

        return $id;
    }
}
