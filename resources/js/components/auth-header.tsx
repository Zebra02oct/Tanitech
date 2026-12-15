import { Leaf } from 'lucide-react';

interface AuthHeaderProps {
    title?: string;
    subtitle?: string;
    showLogo?: boolean;
}

export default function AuthHeader({
    title = 'TANI TECH',
    subtitle = 'Connect. Compare. Trade.',
    showLogo = true,
}: AuthHeaderProps) {
    return (
        <div className="mb-8 text-center">
            {showLogo && (
                <div className="bg-tani-green mb-4 inline-flex h-16 w-16 items-center justify-center rounded-2xl">
                    <Leaf className="h-8 w-8 text-white" />
                </div>
            )}
            <h1 className="text-tani-green text-2xl font-bold">{title}</h1>
            <p className="text-muted-foreground mt-1 text-sm">{subtitle}</p>
        </div>
    );
}
