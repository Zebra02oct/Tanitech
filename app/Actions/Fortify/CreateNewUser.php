<?php

namespace App\Actions\Fortify;

use App\Concerns\PasswordValidationRules;
use App\Concerns\ProfileValidationRules;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use Laravel\Fortify\Contracts\CreatesNewUsers;

class CreateNewUser implements CreatesNewUsers
{
    use PasswordValidationRules, ProfileValidationRules;

    /** @param array<string, mixed> $input */
    public function create(array $input): User
    {
        $validated = Validator::make($input, [
            ...$this->profileRules(),
            'password' => $this->passwordRules(),
            'role' => ['required', Rule::in([User::ROLE_FARMER, User::ROLE_BUYER])],
        ])->validate();

        return DB::transaction(function () use ($validated): User {
            $user = User::create([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'password' => $validated['password'],
            ]);
            $user->assignRole($validated['role']);

            if ($validated['role'] === User::ROLE_FARMER) {
                $user->farmerProfile()->create();
            } else {
                $buyer = $user->buyerProfile()->create([
                    'business_name' => $user->name,
                    'phone' => '',
                ]);
                $buyer->service()->create();
            }

            return $user;
        });
    }
}
