import { Form, Head, Link } from '@inertiajs/react';
import { useRef } from 'react';
import SecurityController from '@/actions/App/Http/Controllers/Settings/SecurityController';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Scale, Shield } from 'lucide-react';
import { edit } from '@/routes/security';
/* @chisel-passkeys */
import type { Props as ManagePasskeysProps } from '@/components/manage-passkeys';
import ManagePasskeys from '@/components/manage-passkeys';
/* @end-chisel-passkeys */
/* @chisel-2fa */
import type { Props as ManageTwoFactorProps } from '@/components/manage-two-factor';
import ManageTwoFactor from '@/components/manage-two-factor';
/* @end-chisel-2fa */

// oxfmt-ignore
type Props = {
    passwordRules: string;
} /* @chisel-passkeys */ & ManagePasskeysProps /* @end-chisel-passkeys */ /* @chisel-2fa */ &
    ManageTwoFactorProps; /* @end-chisel-2fa */

export default function Security(props: Props) {
    const passwordInput = useRef<HTMLInputElement>(null);
    const currentPasswordInput = useRef<HTMLInputElement>(null);

    return (
        <>
            <Head title="Keamanan - TANI TECH" />

            <div className="bg-background min-h-screen">
                {/* Header */}
                <header className="border-b bg-white dark:bg-zinc-900">
                    <div className="container mx-auto px-4 py-4">
                        <div className="flex items-center justify-between">
                            <Link href="/" className="flex items-center gap-2">
                                <div className="bg-tani-green flex h-10 w-10 items-center justify-center rounded-xl">
                                    <Scale className="h-6 w-6 text-white" />
                                </div>
                                <span className="text-tani-green text-xl font-bold">
                                    TANI TECH
                                </span>
                            </Link>
                            <Link
                                href="/logout"
                                method="post"
                                as="button"
                                className="text-muted-foreground hover:text-tani-green text-sm transition-colors"
                            >
                                Keluar
                            </Link>
                        </div>
                    </div>
                </header>

                <div className="container mx-auto max-w-2xl px-4 py-8">
                    {/* Page Title */}
                    <div className="mb-8">
                        <div className="flex items-center gap-3">
                            <div className="bg-tani-green/10 flex h-12 w-12 items-center justify-center rounded-xl">
                                <Shield className="text-tani-green h-6 w-6" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold">Keamanan</h1>
                                <p className="text-muted-foreground mt-1">
                                    Kelola kata sandi dan keamanan akun Anda
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Password Card */}
                    <div className="mb-6 rounded-xl border bg-white p-6 dark:border-zinc-700 dark:bg-zinc-800">
                        <h2 className="mb-1 text-lg font-semibold">
                            Ubah Password
                        </h2>
                        <p className="text-muted-foreground mb-6 text-sm">
                            Pastikan akun Anda menggunakan password yang kuat
                            dan unik.
                        </p>

                        <Form
                            {...SecurityController.update.form()}
                            options={{
                                preserveScroll: true,
                            }}
                            resetOnError={[
                                'password',
                                'password_confirmation',
                                'current_password',
                            ]}
                            resetOnSuccess
                            onError={(errors) => {
                                if (errors.password) {
                                    passwordInput.current?.focus();
                                }

                                if (errors.current_password) {
                                    currentPasswordInput.current?.focus();
                                }
                            }}
                            className="space-y-5"
                        >
                            {({ errors, processing }) => (
                                <>
                                    <div className="grid gap-2">
                                        <Label htmlFor="current_password">
                                            Password Saat Ini
                                        </Label>
                                        <PasswordInput
                                            id="current_password"
                                            ref={currentPasswordInput}
                                            name="current_password"
                                            autoComplete="current-password"
                                            placeholder="Masukkan password saat ini"
                                            className="h-11"
                                        />
                                        <InputError
                                            message={errors.current_password}
                                        />
                                    </div>

                                    <div className="grid gap-2">
                                        <Label htmlFor="password">
                                            Password Baru
                                        </Label>
                                        <PasswordInput
                                            id="password"
                                            ref={passwordInput}
                                            name="password"
                                            autoComplete="new-password"
                                            placeholder="Minimal 8 karakter"
                                            passwordrules={props.passwordRules}
                                            className="h-11"
                                        />
                                        <InputError message={errors.password} />
                                    </div>

                                    <div className="grid gap-2">
                                        <Label htmlFor="password_confirmation">
                                            Konfirmasi Password Baru
                                        </Label>
                                        <PasswordInput
                                            id="password_confirmation"
                                            name="password_confirmation"
                                            autoComplete="new-password"
                                            placeholder="Masukkan password baru lagi"
                                            passwordrules={props.passwordRules}
                                            className="h-11"
                                        />
                                        <InputError
                                            message={
                                                errors.password_confirmation
                                            }
                                        />
                                    </div>

                                    <Button
                                        className="bg-tani-green hover:bg-tani-green/90 text-white"
                                        disabled={processing}
                                        data-test="update-password-button"
                                    >
                                        {processing
                                            ? 'Menyimpan...'
                                            : 'Simpan Password'}
                                    </Button>
                                </>
                            )}
                        </Form>
                    </div>

                    {/* @chisel-2fa */}
                    <ManageTwoFactor
                        canManageTwoFactor={props.canManageTwoFactor}
                        requiresConfirmation={props.requiresConfirmation}
                        twoFactorEnabled={props.twoFactorEnabled}
                    />
                    {/* @end-chisel-2fa */}

                    {/* @chisel-passkeys */}
                    <ManagePasskeys
                        canManagePasskeys={props.canManagePasskeys}
                        passkeys={props.passkeys}
                    />
                    {/* @end-chisel-passkeys */}
                </div>
            </div>
        </>
    );
}

Security.layout = {
    breadcrumbs: [
        {
            title: 'Keamanan',
            href: edit(),
        },
    ],
};
