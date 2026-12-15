<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Laravel\Fortify\Features;
use RuntimeException;

abstract class TestCase extends BaseTestCase
{
    protected function refreshApplication(): void
    {
        parent::refreshApplication();

        $connection = config('database.default');
        $database = config("database.connections.{$connection}");
        $isolated = empty($database['url']) && match ($connection) {
            'sqlite' => $database['database'] === ':memory:',
            'mysql' => in_array($database['host'], ['127.0.0.1', 'localhost', '::1'], true)
                && str_ends_with($database['database'], '_test'),
            default => false,
        };

        if (! app()->environment('testing') || ! $isolated) {
            throw new RuntimeException('Tests require in-memory SQLite or a dedicated loopback MySQL database ending in _test.');
        }
    }

    protected function setUp(): void
    {
        parent::setUp();

        $this->withoutVite();
    }

    protected function skipUnlessFortifyHas(string $feature, ?string $message = null): void
    {
        if (! Features::enabled($feature)) {
            $this->markTestSkipped($message ?? "Fortify feature [{$feature}] is not enabled.");
        }
    }
}
