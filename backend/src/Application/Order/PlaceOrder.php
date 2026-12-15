<?php

namespace App\Application\Order;

use App\Application\Identity\Unauthenticated;
use App\Application\Port\IdentitySession;
use App\Domain\Catalog\ProductRepository;
use App\Domain\Ordering\Address;
use App\Domain\Ordering\Order;
use App\Domain\Ordering\OrderLine;
use App\Domain\Ordering\OrderRepository;
use App\Domain\Shared\Uuid;

final class PlaceOrder
{
    public function __construct(
        private IdentitySession $session,
        private ProductRepository $products,
        private OrderRepository $orders,
    ) {
    }

    /**
     * @param array<array{productId?: mixed, quantity?: mixed}> $items
     * @param array{street?: mixed, zipCode?: mixed, city?: mixed, country?: mixed} $addressData
     */
    public function execute(array $items, array $addressData): Order
    {
        $userId = $this->session->userId();
        if (!$userId) {
            throw new Unauthenticated('Connectez-vous à votre compte avant de passer commande.');
        }
        if (!$items) {
            throw new \InvalidArgumentException('La commande doit contenir au moins un article.');
        }

        $addressFields = [];
        foreach (['street', 'zipCode', 'city', 'country'] as $field) {
            $value = $addressData[$field] ?? null;
            if (!is_string($value) || trim($value) === '') {
                throw new \InvalidArgumentException('Veuillez renseigner une adresse complète.');
            }
            $addressFields[$field] = trim($value);
        }
        $address = new Address(
            Uuid::generate(),
            $userId,
            $addressFields['street'],
            $addressFields['zipCode'],
            $addressFields['city'],
            $addressFields['country'],
        );

        $lines = [];
        foreach ($items as $item) {
            if (!is_array($item)) {
                throw new \InvalidArgumentException('Un article de la commande est invalide.');
            }
            $productId = $item['productId'] ?? null;
            $quantity = filter_var($item['quantity'] ?? null, FILTER_VALIDATE_INT);
            if (!is_string($productId) || $productId === '' || $quantity === false) {
                throw new \InvalidArgumentException('Un article de la commande est invalide.');
            }

            $product = $this->products->findById($productId);
            if (!$product) {
                throw new \InvalidArgumentException('Un produit de la commande n’existe plus.');
            }
            $lines[] = new OrderLine($product->id, $quantity, $product->priceCents);
        }

        $order = Order::place($userId, $address, $lines);
        $this->orders->save($order);

        return $order;
    }
}
