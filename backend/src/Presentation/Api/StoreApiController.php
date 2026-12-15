<?php

namespace App\Presentation\Api;

use App\Application\Account\GetAccount;
use App\Application\Catalog\ListCategories;
use App\Application\Catalog\ListProducts;
use App\Application\Identity\AuthenticateUser;
use App\Application\Identity\LogoutUser;
use App\Application\Identity\RegisterUser;
use App\Application\Identity\Unauthenticated;
use App\Application\Order\PlaceOrder;
use App\Domain\Catalog\Product;
use App\Domain\Catalog\ProductCriteria;
use App\Domain\Identity\EmailAlreadyRegistered;
use App\Domain\Identity\User;
use App\Domain\Ordering\Address;
use App\Domain\Ordering\Order;
use App\Domain\Ordering\OrderSummary;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/api')]
final class StoreApiController extends AbstractController
{
    public function __construct(
        private ListProducts $listProducts,
        private ListCategories $listCategories,
        private RegisterUser $registerUser,
        private AuthenticateUser $authenticateUser,
        private LogoutUser $logoutUser,
        private GetAccount $getAccount,
        private PlaceOrder $placeOrder,
    ) {
    }

    #[Route('/products', name: 'api_products', methods: ['GET'])]
    public function products(Request $request): JsonResponse
    {
        $criteria = new ProductCriteria(
            search: $this->queryString($request, 'search'),
            category: $this->queryString($request, 'category'),
            brand: $this->queryString($request, 'brand'),
            minPriceCents: $this->queryPrice($request, 'minPrice'),
            maxPriceCents: $this->queryPrice($request, 'maxPrice'),
            sort: $this->queryString($request, 'sort') ?? 'relevance',
        );

        return $this->json(array_map(self::productResponse(...), $this->listProducts->execute($criteria)));
    }

    #[Route('/categories', name: 'api_categories', methods: ['GET'])]
    public function categories(): JsonResponse
    {
        return $this->json($this->listCategories->execute());
    }

    #[Route('/auth/register', name: 'api_register', methods: ['POST'])]
    public function register(Request $request): JsonResponse
    {
        $data = $this->payload($request);
        try {
            $user = $this->registerUser->execute(
                $this->inputString($data, 'firstname'),
                $this->inputString($data, 'lastname'),
                $this->inputString($data, 'email'),
                $this->inputString($data, 'password'),
            );
        } catch (EmailAlreadyRegistered $error) {
            return $this->json(['error' => $error->getMessage()], 409);
        } catch (\InvalidArgumentException $error) {
            return $this->json(['error' => $error->getMessage()], 400);
        }

        return $this->json(['user' => self::userResponse($user)], 201);
    }

    #[Route('/auth/login', name: 'api_login', methods: ['POST'])]
    public function login(Request $request): JsonResponse
    {
        $data = $this->payload($request);
        try {
            $user = $this->authenticateUser->execute(
                $this->inputString($data, 'email'),
                $this->inputString($data, 'password'),
            );
        } catch (\DomainException $error) {
            return $this->json(['error' => $error->getMessage()], 401);
        }

        return $this->json(['user' => self::userResponse($user)]);
    }

    #[Route('/auth/logout', name: 'api_logout', methods: ['POST'])]
    public function logout(): JsonResponse
    {
        $this->logoutUser->execute();

        return $this->json(['message' => 'Déconnexion effectuée.']);
    }

    #[Route('/account', name: 'api_account', methods: ['GET'])]
    public function account(): JsonResponse
    {
        try {
            $account = $this->getAccount->execute();
        } catch (Unauthenticated $error) {
            return $this->json(['error' => $error->getMessage()], 401);
        }

        return $this->json([
            'addresses' => array_map(self::addressResponse(...), $account->addresses),
            'orders' => array_map(self::orderSummaryResponse(...), $account->orders),
        ]);
    }

    #[Route('/orders', name: 'api_order_create', methods: ['POST'])]
    public function createOrder(Request $request): JsonResponse
    {
        $data = $this->payload($request);
        if (!isset($data['items'], $data['address']) || !is_array($data['items']) || !is_array($data['address'])) {
            return $this->json(['error' => 'La commande ou l’adresse est invalide.'], 400);
        }
        try {
            $order = $this->placeOrder->execute($data['items'], $data['address']);
        } catch (Unauthenticated $error) {
            return $this->json(['error' => $error->getMessage()], 401);
        } catch (\InvalidArgumentException $error) {
            return $this->json(['error' => $error->getMessage()], 400);
        }

        return $this->json([
            'id' => $order->id,
            'totalPrice' => $order->totalPriceCents / 100,
        ], 201);
    }

    private function payload(Request $request): array
    {
        try {
            return $request->toArray();
        } catch (\JsonException) {
            return [];
        }
    }

    private function inputString(array $data, string $key): string
    {
        $value = $data[$key] ?? null;

        return is_string($value) ? $value : '';
    }

    private function queryString(Request $request, string $key): ?string
    {
        $value = $request->query->get($key);

        return is_string($value) ? $value : null;
    }

    private function queryPrice(Request $request, string $key): ?int
    {
        $value = $this->queryString($request, $key);
        if ($value === null || !is_numeric($value) || (float) $value < 0) {
            return null;
        }

        return (int) round((float) $value * 100);
    }

    private static function productResponse(Product $product): array
    {
        return [
            'id' => $product->id,
            'name' => $product->name,
            'price' => $product->priceCents / 100,
            'rating' => $product->ratingTenths / 10,
            'photoName' => $product->photoName,
            'reviews' => $product->reviews,
            'badge' => $product->badge,
            'category' => $product->category,
            'brand' => $product->brand,
        ];
    }

    private static function userResponse(User $user): array
    {
        return [
            'id' => $user->id,
            'firstname' => $user->firstname,
            'lastname' => $user->lastname,
            'email' => $user->email,
        ];
    }

    private static function addressResponse(Address $address): array
    {
        return [
            'id' => $address->id,
            'street' => $address->street,
            'zipCode' => $address->zipCode,
            'city' => $address->city,
            'country' => $address->country,
        ];
    }

    private static function orderSummaryResponse(OrderSummary $order): array
    {
        return [
            'id' => $order->id,
            'status' => $order->status,
            'totalPrice' => $order->totalPriceCents / 100,
        ];
    }
}
