<?php

declare(strict_types=1);

namespace App\Services;

use App\Repositories\CartRepository;
use InvalidArgumentException;

final class CartService
{
    public function __construct(private readonly CartRepository $repository)
    {
    }

    /**
     * @return array<string, mixed>
     */
    public function getCart(): array
    {
        $cart = $this->repository->load();
        return $this->finalize($cart);
    }

    /**
     * @param array<string, mixed> $payload
     * @return array<string, mixed>
     */
    public function addItem(array $payload): array
    {
        $cart = $this->repository->load();
        $item = $this->normalizePayload($payload);

        if ($item['productId'] === 0) {
            throw new InvalidArgumentException('productId is required.');
        }

        $items = $cart['items'] ?? [];
        foreach ($items as &$existing) {
            if ((int) $existing['productId'] === $item['productId']) {
                $existing['quantity'] = (int) $existing['quantity'] + $item['quantity'];
                $existing['variant'] = $item['variant'] ?: $existing['variant'];
                $cart['items'] = $items;
                return $this->finalize($cart);
            }
        }

        $items[] = $item;
        $cart['items'] = $items;

        return $this->finalize($cart);
    }

    /**
     * @return array<string, mixed>
     */
    public function updateQuantity(int $productId, int $quantity): array
    {
        $cart = $this->repository->load();
        $items = $cart['items'] ?? [];

        foreach ($items as $index => $existing) {
            if ((int) $existing['productId'] !== $productId) {
                continue;
            }

            if ($quantity <= 0) {
                unset($items[$index]);
            } else {
                $items[$index]['quantity'] = $quantity;
            }
            $cart['items'] = array_values($items);
            return $this->finalize($cart);
        }

        return $this->finalize($cart);
    }

    /**
     * @return array<string, mixed>
     */
    public function removeItem(int $productId): array
    {
        $cart = $this->repository->load();
        $items = array_values(array_filter(
            $cart['items'] ?? [],
            static fn (array $item): bool => (int) $item['productId'] !== $productId,
        ));

        $cart['items'] = $items;
        return $this->finalize($cart);
    }

    /**
     * @param array<string, mixed> $payload
     * @return array<string, mixed>
     */
    private function normalizePayload(array $payload): array
    {
        return [
            'productId' => (int) ($payload['productId'] ?? 0),
            'title' => (string) ($payload['title'] ?? 'Untitled Product'),
            'price' => round((float) ($payload['price'] ?? 0), 2),
            'thumbnail' => (string) ($payload['thumbnail'] ?? ''),
            'variant' => (string) ($payload['variant'] ?? ''),
            'quantity' => max(1, (int) ($payload['quantity'] ?? 1)),
        ];
    }

    /**
     * @param array<string, mixed> $cart
     * @return array<string, mixed>
     */
    private function finalize(array $cart): array
    {
        $cart['items'] = array_map(
            static function (array $item): array {
                $item['lineTotal'] = round(((float) $item['price']) * (int) $item['quantity'], 2);
                return $item;
            },
            $cart['items'] ?? [],
        );

        $subtotal = array_reduce(
            $cart['items'],
            static fn (float $carry, array $item): float => $carry + (float) $item['lineTotal'],
            0.0,
        );

        // Shipping and discounts stay intentionally simple to keep the demo honest.
        $discounts = $subtotal >= 200 ? round($subtotal * 0.05, 2) : 0.0;
        $shipping = $subtotal > 0 ? 12.0 : 0.0;
        $taxable = max(0, $subtotal - $discounts);
        $taxes = round($taxable * 0.0725, 2);
        $total = round($taxable + $shipping + $taxes, 2);

        $cart['pricing'] = [
            'subtotal' => round($subtotal, 2),
            'discounts' => $discounts,
            'shipping' => $shipping,
            'taxes' => $taxes,
            'total' => $total,
        ];

        return $this->repository->persist($cart);
    }
}
