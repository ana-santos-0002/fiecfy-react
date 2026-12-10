<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthenticationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        if (!extension_loaded('pdo_sqlite')) {
            $this->markTestSkipped('The pdo_sqlite extension is required for isolated database tests.');
        }

        parent::setUp();
    }

    public function test_registration_persists_a_user_and_returns_a_sanctum_token(): void
    {
        $response = $this->postJson('/api/auth/register', [
            'name' => 'Ana Silva',
            'email' => 'ana@example.com',
            'password' => 'senha-segura-123',
            'password_confirmation' => 'senha-segura-123',
        ]);

        $response->assertCreated()
            ->assertJsonPath('token_type', 'Bearer');
        $this->assertNotEmpty($response->json('token'));
        $this->assertDatabaseHas('users', ['email' => 'ana@example.com', 'name' => 'Ana Silva']);
        $this->assertDatabaseHas('personal_access_tokens', ['tokenable_type' => User::class]);
    }

    public function test_registration_rejects_an_email_that_already_exists(): void
    {
        User::factory()->create(['email' => 'ana@example.com']);

        $this->postJson('/api/auth/register', [
            'name' => 'Outra Ana',
            'email' => 'ana@example.com',
            'password' => 'senha-segura-123',
            'password_confirmation' => 'senha-segura-123',
        ])->assertUnprocessable()->assertJsonValidationErrors('email');
    }

    public function test_login_profile_and_logout_use_the_authenticated_token(): void
    {
        $user = User::factory()->create([
            'email' => 'ana@example.com',
            'password' => 'senha-segura-123',
        ]);

        $login = $this->postJson('/api/auth/login', [
            'email' => 'ana@example.com',
            'password' => 'senha-segura-123',
        ]);

        $login->assertOk()->assertJsonPath('token_type', 'Bearer');
        $token = $login->json('token');
        $this->assertNotEmpty($token);

        $this->withToken($token)->getJson('/api/me')->assertOk()->assertJsonPath('data.id', $user->id);
        $this->withToken($token)->postJson('/api/auth/logout')->assertOk();
        $this->withToken($token)->getJson('/api/me')->assertUnauthorized();
    }

    public function test_login_rejects_invalid_credentials(): void
    {
        User::factory()->create(['email' => 'ana@example.com', 'password' => 'senha-correta-123']);

        $this->postJson('/api/auth/login', [
            'email' => 'ana@example.com',
            'password' => 'senha-incorreta',
        ])->assertUnprocessable()->assertJsonValidationErrors('email');
    }
}
