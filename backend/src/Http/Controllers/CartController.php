<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Services\CartService;
use InvalidArgumentException;
use Throwable;

final class CartController
{
    public function __construct(private readonly CartService $service)
    {
    }

    public function show(): void
    {
        $this->respond($this->service->getCart());
    }

    public function add(): void
    {
        try {
            $payload = $this->getJsonPayload();
            $cart = $this->service->addItem($payload);
            $this->respond($cart, 201);
        } catch (InvalidArgumentException $exception) {
            $this->respond(['message' => $exception->getMessage()], 422);
        } catch (Throwable $exception) {
            $this->respond(['message' => $exception->getMessage()], 500);
        }
    }

    public function update(string $id): void
    {
        try {
            $payload = $this->getJsonPayload();
            $cart = $this->service->updateQuantity((int) $id, (int) ($payload['quantity'] ?? 0));
            $this->respond($cart);
        } catch (Throwable $exception) {
            $this->respond(['message' => $exception->getMessage()], 500);
        }
    }

    public function remove(string $id): void
    {
        try {
            $cart = $this->service->removeItem((int) $id);
            $this->respond($cart);
        } catch (Throwable $exception) {
            $this->respond(['message' => $exception->getMessage()], 500);
        }
    }

    /**
     * @return array<string, mixed>
     */
    private function getJsonPayload(): array
    {
        $raw = file_get_contents('php://input');
        $decoded = json_decode($raw ?: '[]', true);
        // Treat bad JSON as empty input instead of exploding on the client.
        return is_array($decoded) ? $decoded : [];
    }

    /**
     * @param array<string, mixed> $data
     */
    private function respond(array $data, int $status = 200): void
    {
        http_response_code($status);
        header('Content-Type: application/json');
        header('Access-Control-Allow-Origin: *');
        header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
        header('Access-Control-Allow-Headers: Content-Type');

        // Keep responses predictable for the frontend and stamp when they were minted.
        echo json_encode([
            'data' => $data,
            'meta' => [
                'generatedAt' => (new \DateTimeImmutable('now', new \DateTimeZone('UTC')))->format(DATE_ATOM),
            ],
        ], JSON_PRETTY_PRINT);
    }
}
