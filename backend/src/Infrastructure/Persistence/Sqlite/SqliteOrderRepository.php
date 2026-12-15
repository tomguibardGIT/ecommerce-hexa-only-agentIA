<?php

namespace App\Infrastructure\Persistence\Sqlite;

use App\Domain\Ordering\Order;
use App\Domain\Ordering\OrderRepository;
use App\Domain\Ordering\OrderSummary;

final class SqliteOrderRepository implements OrderRepository
{
    public function __construct(private SqliteConnection $connection)
    {
    }

    public function save(Order $order): void
    {
        $pdo = $this->connection->pdo();
        $pdo->beginTransaction();
        try {
            $address = $order->deliveryAddress;
            $insertAddress = $pdo->prepare('
                INSERT INTO addresses(id, user_id, street, zip_code, city, country)
                VALUES(:id, :user, :street, :zip, :city, :country)
            ');
            $insertAddress->execute([
                'id' => $address->id,
                'user' => $address->userId,
                'street' => $address->street,
                'zip' => $address->zipCode,
                'city' => $address->city,
                'country' => $address->country,
            ]);

            $insertOrder = $pdo->prepare('
                INSERT INTO orders(id, billing_address_id, delivery_address_id, user_id, total_price, status)
                VALUES(:id, :billing, :delivery, :user, :total, :status)
            ');
            $insertOrder->execute([
                'id' => $order->id,
                'billing' => $address->id,
                'delivery' => $address->id,
                'user' => $order->userId,
                'total' => $order->totalPriceCents,
                'status' => $order->status,
            ]);

            $insertLine = $pdo->prepare('
                INSERT INTO order_products(order_id, product_id, quantity, unit_price)
                VALUES(:order, :product, :quantity, :price)
            ');
            foreach ($order->lines as $line) {
                $insertLine->execute([
                    'order' => $order->id,
                    'product' => $line->productId,
                    'quantity' => $line->quantity,
                    'price' => $line->unitPriceCents,
                ]);
            }
            $pdo->commit();
        } catch (\Throwable $error) {
            $pdo->rollBack();
            throw $error;
        }
    }

    public function findSummariesByUser(string $userId): array
    {
        $statement = $this->connection->pdo()->prepare('
            SELECT id, status, total_price
            FROM orders
            WHERE user_id = :user
            ORDER BY rowid DESC
        ');
        $statement->execute(['user' => $userId]);

        return array_map(
            static fn (array $row): OrderSummary => new OrderSummary($row['id'], $row['status'], (int) $row['total_price']),
            $statement->fetchAll(),
        );
    }
}
