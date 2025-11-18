<?php

declare(strict_types=1);

use App\Core\Router;
use App\Http\Controllers\CartController;
use App\Repositories\CartRepository;
use App\Services\CartService;
use Throwable;

require __DIR__ . '/../vendor/autoload.php';

$repository = new CartRepository(__DIR__ . '/../storage/cart.json');
$service = new CartService($repository);
$controller = new CartController($service);
$router = new Router();

$corsResponder = static function (): void {
    header('Access-Control-Allow-Origin: *');
    header('Access-Control-Allow-Headers: Content-Type');
    header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
    http_response_code(204);
};

// Keep boilerplate wiring in here so the controller stays lean.
$router->options('/api/cart', $corsResponder);

$router->options('/api/cart/add', $corsResponder);
$router->options('/api/cart/update/{id}', $corsResponder);
$router->options('/api/cart/remove/{id}', $corsResponder);
$router->get('/api/cart', [$controller, 'show']);
$router->post('/api/cart/add', [$controller, 'add']);
$router->put('/api/cart/update/{id}', [$controller, 'update']);
$router->delete('/api/cart/remove/{id}', [$controller, 'remove']);

try {
    $router->dispatch($_SERVER['REQUEST_METHOD'], $_SERVER['REQUEST_URI']);
} catch (Throwable $exception) {
    // Keep the client informed even when something unexpected blows up.
    http_response_code(500);
    header('Content-Type: application/json');
    header('Access-Control-Allow-Origin: *');
    echo json_encode([
        'message' => 'Unexpected server error',
        'error' => $exception->getMessage(),
    ]);
}
