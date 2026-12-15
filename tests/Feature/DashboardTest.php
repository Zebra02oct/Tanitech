<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_redirected_to_the_login_page()
    {
        $response = $this->get(route('dashboard'));
        $response->assertRedirect(route('login'));
    }

    public function test_authenticated_users_can_visit_the_dashboard()
    {
        $this->seed(RoleSeeder::class);
        $user = User::factory()->create();
        $user->assignRole(User::ROLE_FARMER);
        $user->farmerProfile()->create();
        $this->actingAs($user);

        $this->get(route('dashboard'))->assertRedirect(route('farmer.dashboard'));
        $this->get(route('farmer.dashboard'))->assertOk();
    }
}
