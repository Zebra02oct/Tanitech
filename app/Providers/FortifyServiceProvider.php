<?php

namespace App\Providers;

use App\Actions\Fortify\CreateNewUser;
use App\Actions\Fortify\ResetUserPassword;
use Illuminate\Http\Request;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;
use Laravel\Fortify\Features;
use Laravel\Fortify\Fortify;

class FortifyServiceProvider extends ServiceProvider
{
    /**
     * Register any authentication / authorization services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any authentication / authorization services.
     */
    public function boot(): void
    {
        Fortify::createUsersUsing(CreateNewUser::class);
        Fortify::resetUserPasswordsUsing(ResetUserPassword::class);

        Fortify::loginView(fn (Request $request) => inertia('auth/login', [
            'canResetPassword' => Features::enabled(Features::resetPasswords()),
            'status' => $request->session()->get('status'),
        ]));
        Fortify::registerView(fn () => inertia('auth/register', [
            'passwordRules' => Password::default()->toPasswordRulesString(),
        ]));
        Fortify::requestPasswordResetLinkView(fn (Request $request) => inertia('auth/forgot-password', [
            'status' => $request->session()->get('status'),
        ]));
        Fortify::resetPasswordView(fn (Request $request) => inertia('auth/reset-password', [
            'email' => $request->query('email'),
            'token' => $request->route('token'),
            'passwordRules' => Password::default()->toPasswordRulesString(),
        ]));
        Fortify::verifyEmailView(fn (Request $request) => inertia('auth/verify-email', [
            'status' => $request->session()->get('status'),
        ]));
        Fortify::confirmPasswordView(fn () => inertia('auth/confirm-password'));
        Fortify::twoFactorChallengeView(fn () => inertia('auth/two-factor-challenge'));
    }
}
