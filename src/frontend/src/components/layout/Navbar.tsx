import { Link, useNavigate } from '@tanstack/react-router';
import { LoginMenu } from '../auth/LoginMenu';
import { Button } from '@/components/ui/button';
import { useAuthSession } from '../../hooks/useAuthSession';
import { Home, Building2, LayoutDashboard } from 'lucide-react';

export function Navbar() {
  const { isAuthenticated, role } = useAuthSession();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <img src="/assets/generated/rental-logo.dim_512x512.png" alt="RentHub" className="h-10 w-10" />
            <span className="text-xl font-bold">RentHub</span>
          </Link>
          
          <nav className="hidden md:flex items-center gap-6">
            <Link to="/" className="text-sm font-medium hover:text-primary transition-colors">
              Browse Properties
            </Link>
            {isAuthenticated && role === 'owner' && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate({ to: '/owner/properties' })}
                className="gap-2"
              >
                <Building2 className="h-4 w-4" />
                My Properties
              </Button>
            )}
            {isAuthenticated && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate({ to: role === 'tenant' ? '/tenant/dashboard' : '/owner/dashboard' })}
                className="gap-2"
              >
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </Button>
            )}
          </nav>
        </div>

        <LoginMenu />
      </div>
    </header>
  );
}
