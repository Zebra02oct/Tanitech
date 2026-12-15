// Components
import { Form, Head } from '@inertiajs/react';
import { LoaderCircle, Mail } from 'lucide-react';
import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AuthHeader from '@/components/auth-header';
import { login } from '@/routes';
import { email } from '@/routes/password';

export default function ForgotPassword({ status }: { status?: string }) {
    return (
        <>
            <Head title="Lupa Password - TANI TECH" />

            <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-green-50 via-white to-emerald-50 p-4 dark:from-zinc-900 dark:via-zinc-900 dark:to-green-900/20">
                <div className="w-full max-w-md">
                    {/* Card Container */}
                    <div className="border-border rounded-2xl border bg-white p-8 shadow-xl dark:bg-zinc-800">
                        <AuthHeader />

                        {/* Icon */}
                        <div className="mb-6 flex justify-center">
                            <div className="bg-tani-green/10 flex h-16 w-16 items-center justify-center rounded-full">
                                <Mail className="text-tani-green h-8 w-8" />
                            </div>
                        </div>

                        <div className="mb-6 text-center">
                            <h2 className="mb-2 text-lg font-semibold">
                                Lupa Password?
                            </h2>
                            <p className="text-muted-foreground text-sm">
                                Masukkan alamat email Anda dan kami akan
                                mengirimkan tautan untuk mengatur ulang
                                password.
                            </p>
                        </div>

                        {status && (
                            <div className="mb-4 rounded-lg border border-green-200 bg-green-50 p-4 text-center text-sm text-green-700">
                                {status}
                            </div>
                        )}

                        <Form {...email.form()} className="space-y-5">
                            {({ processing, errors }) => (
                                <>
                                    <div className="grid gap-2">
                                        <Label htmlFor="email">
                                            Alamat Email
                                        </Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            name="email"
                                            autoComplete="email"
                                            autoFocus
                                            placeholder="email@contoh.com"
                                            className="h-11"
                                        />
                                        <InputError message={errors.email} />
                                    </div>

                                    <Button
                                        type="submit"
                                        className="bg-tani-green hover:bg-tani-green/90 h-11 w-full rounded-lg font-medium text-white"
                                        disabled={processing}
                                        data-test="email-password-reset-link-button"
                                    >
                                        {processing ? (
                                            <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                                        ) : null}
                                        Kirim Tautan Reset Password
                                    </Button>
                                </>
                            )}
                        </Form>

                        <div className="mt-6 text-center text-sm">
                            <span className="text-muted-foreground">
                                Ingat password Anda?{' '}
                            </span>
                            <TextLink
                                href={login()}
                                className="text-tani-green font-medium hover:underline"
                            >
                                Masuk
                            </TextLink>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="text-muted-foreground mt-6 text-center text-xs">
                        <p>&copy; 2026 TANI TECH. Hak cipta dilindungi.</p>
                        <div className="mt-2 space-x-2">
                            <a
                                href="/privacy-policy"
                                className="hover:text-tani-green"
                            >
                                Kebijakan Privasi
                            </a>
                            <span>•</span>
                            <a
                                href="/terms-of-service"
                                className="hover:text-tani-green"
                            >
                                Syarat & Ketentuan
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

ForgotPassword.layout = {
    title: 'Lupa Password',
    description: 'Atur ulang password akun TANI TECH Anda',
};
