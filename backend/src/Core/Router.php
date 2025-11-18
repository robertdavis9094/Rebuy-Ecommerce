<?php

declare(strict_types=1);

namespace App\Core;

final class Router
{
    /** @var array<int, array{method:string, pattern:string, handler:callable}> */
    private array $routes = [];

    public function get(string $pattern, callable $handler): void
    {
        $this->addRoute('GET', $pattern, $handler);
    }

    public function post(string $pattern, callable $handler): void
    {
        $this->addRoute('POST', $pattern, $handler);
    }

    public function put(string $pattern, callable $handler): void
    {
        $this->addRoute('PUT', $pattern, $handler);
    }

    public function delete(string $pattern, callable $handler): void
    {
        $this->addRoute('DELETE', $pattern, $handler);
    }

    public function options(string $pattern, callable $handler): void
    {
        $this->addRoute('OPTIONS', $pattern, $handler);
    }

    public function dispatch(string $method, string $uri): void
    {
        $path = parse_url($uri, PHP_URL_PATH) ?? '/';

        // Walk through until a route matches; no bells or whistles needed here.
        foreach ($this->routes as $route) {
            if ($route['method'] !== $method) {
                continue;
            }

            $pattern = $this->convertPatternToRegex($route['pattern']);
            if (preg_match($pattern, $path, $matches)) {
                $params = $this->extractParams($matches);
                call_user_func_array($route['handler'], $params);
                return;
            }
        }

        // Fallback JSON keeps the client from guessing what went wrong.
        http_response_code(404);
        header('Content-Type: application/json');
        echo json_encode(['message' => 'Route not found']);
    }

    private function addRoute(string $method, string $pattern, callable $handler): void
    {
        $this->routes[] = [
            'method' => strtoupper($method),
            'pattern' => $pattern,
            'handler' => $handler,
        ];
    }

    private function convertPatternToRegex(string $pattern): string
    {
        $regex = preg_replace('#\{[^/]+\}#', '([^/]+)', $pattern);
        return '#^' . $regex . '$#';
    }

    /**
     * @param array<int, string> $matches
     * @return array<int, string>
     */
    private function extractParams(array $matches): array
    {
        array_shift($matches);
        return array_values($matches);
    }
}
