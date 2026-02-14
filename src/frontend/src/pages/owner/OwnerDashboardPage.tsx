import { RoleGuard } from '../../components/auth/RoleGuard';
import { useGetOwnerStats, useGetOwnerProperties } from '../../hooks/useQueries';
import { LoadingState } from '../../components/states/LoadingState';
import { ErrorState } from '../../components/states/ErrorState';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Building2, Send, Plus } from 'lucide-react';
import { useNavigate } from '@tanstack/react-router';
import { OwnerRequestsTable } from '../../components/requests/OwnerRequestsTable';
import { AppUserRole } from '../../backend';
import { normalizeError } from '../../lib/errorHandling';

function OwnerDashboardContent() {
  const { data: stats, isLoading: statsLoading, error: statsError } = useGetOwnerStats();
  const { data: properties = [], error: propertiesError } = useGetOwnerProperties();
  const navigate = useNavigate();

  if (statsLoading) {
    return <LoadingState message="Loading dashboard..." />;
  }

  if (statsError) {
    return (
      <div className="container py-8">
        <ErrorState
          title="Failed to load dashboard"
          message={normalizeError(statsError)}
          onRetry={() => window.location.reload()}
        />
      </div>
    );
  }

  return (
    <div className="container py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Owner Dashboard</h1>
        <Button onClick={() => navigate({ to: '/owner/properties' })}>
          <Plus className="h-4 w-4 mr-2" />
          Add Property
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Properties</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Number(stats?.totalProperties || 0)}</div>
            <Button
              variant="link"
              className="px-0 h-auto mt-2"
              onClick={() => navigate({ to: '/owner/properties' })}
            >
              Manage Properties →
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Requests</CardTitle>
            <Send className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Number(stats?.totalRequests || 0)}</div>
          </CardContent>
        </Card>
      </div>

      {/* Rental Requests */}
      <Card>
        <CardHeader>
          <CardTitle>Rental Requests</CardTitle>
        </CardHeader>
        <CardContent>
          {propertiesError ? (
            <ErrorState
              title="Failed to load properties"
              message={normalizeError(propertiesError)}
              onRetry={() => window.location.reload()}
            />
          ) : (
            <OwnerRequestsTable properties={properties} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export function OwnerDashboardPage() {
  return (
    <RoleGuard allowedRole={AppUserRole.owner}>
      <OwnerDashboardContent />
    </RoleGuard>
  );
}
