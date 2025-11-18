<?php

declare(strict_types=1);

namespace App\Repositories;

use RuntimeException;

final class CartRepository
{
    private string $directory;

    public function __construct(private readonly string $storagePath)
    {
        $this->directory = dirname($storagePath);
        // Keep storage local to the project and create it on the first boot.
        if (!is_dir($this->directory)) {
            mkdir($this->directory, 0775, true);
        }
    }

    /**
     * @return array<string, mixed>
     */
    public function load(): array
    {
        if (!file_exists($this->storagePath)) {
            // Seed an empty cart so downstream reads always have something sane.
            $this->persist($this->defaultCart());
        }

        $raw = file_get_contents($this->storagePath);
        if ($raw === false) {
            throw new RuntimeException('Unable to read cart storage.');
        }

        $data = json_decode($raw, true);
        if (!is_array($data)) {
            return $this->defaultCart();
        }

        return $data;
    }

    /**
     * @param array<string, mixed> $cart
     * @return array<string, mixed>
     */
    public function persist(array $cart): array
    {
        $encoded = json_encode($cart, JSON_PRETTY_PRINT);
        if (file_put_contents($this->storagePath, (string) $encoded) === false) {
            throw new RuntimeException('Unable to write cart storage.');
        }

        return $cart;
    }

    /**
     * @return array<string, mixed>
     */
    private function defaultCart(): array
    {
        return [
            'currency' => 'USD',
            'items' => [],
            'pricing' => [
                'subtotal' => 0,
                'discounts' => 0,
                'shipping' => 0,
                'taxes' => 0,
                'total' => 0,
            ],
        ];
    }
}
