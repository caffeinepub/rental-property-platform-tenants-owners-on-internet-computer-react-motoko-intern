import { RoleGuard } from '../../components/auth/RoleGuard';
import { useGetTenantStats, useGetSavedProperties, useGetTenantRentalRequests } from '../../hooks/useQueries';
import { LoadingState } from '../../components/states/LoadingState';
import { EmptyState } from '../../components/states/EmptyState';
import { ErrorState } from '../../components/states/ErrorState';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PropertyCard } from '../../components/properties/PropertyCard';
import { Badge } from '@/components/ui/badge';
import { Heart, Send, User } from 'lucide-react';
import { ProfileEditor } from '../../components/profile/ProfileEditor';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AppUserRole } from '../../backend';
import { normalizeError } from '../../lib/errorHandling';

function TenantDashboardContent() {
  const { data: stats, isLoading: statsLoading, error: statsError } = useGetTenantStats();
  const { data: savedProperties = [], isLoading: savedLoading, error: savedError } = useGetSavedProperties();
  const { data: requests = [], isLoading: requestsLoading, error: requestsError } = useGetTenantRentalRequests();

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
      <h1 className="text-3xl font-bold mb-8">Tenant Dashboard</h1>

      {/* Stats Cards */}
      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Saved Properties</CardTitle>
            <Heart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Number(stats?.savedPropertiesCount || 0)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Rental Requests</CardTitle>
            <Send className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Number(stats?.requestsCount || 0)}</div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="saved" className="space-y-6">
        <TabsList>
          <TabsTrigger value="saved">Saved Properties</TabsTrigger>
          <TabsTrigger value="requests">My Requests</TabsTrigger>
          <TabsTrigger value="profile">Profile</TabsTrigger>
        </TabsList>

        <TabsContent value="saved" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Saved Properties</CardTitle>
            </CardHeader>
            <CardContent>
              {savedLoading && <LoadingState message="Loading saved properties..." />}
              {savedError && (
                <ErrorState
                  title="Failed to load saved properties"
                  message={normalizeError(savedError)}
                  onRetry={() => window.location.reload()}
                />
              )}
              {!savedLoading && !savedError && savedProperties.length === 0 && (
                <EmptyState
                  title="No saved properties"
                  description="Properties you save will appear here for easy access."
                  imageSrc="/assets/generated/empty-wishlist.dim_1200x800.png"
                />
              )}
              {!savedLoading && !savedError && savedProperties.length > 0 && (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {savedProperties.map((property) => (
                    <PropertyCard key={property.id} property={property} showSaveButton={false} />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="requests" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>My Rental Requests</CardTitle>
            </CardHeader>
            <CardContent>
              {requestsLoading && <LoadingState message="Loading requests..." />}
              {requestsError && (
                <ErrorState
                  title="Failed to load requests"
                  message={normalizeError(requestsError)}
                  onRetry={() => window.location.reload()}
                />
              )}
              {!requestsLoading && !requestsError && requests.length === 0 && (
                <EmptyState
                  title="No requests sent"
                  description="Rental requests you send to property owners will appear here."
                />
              )}
              {!requestsLoading && !requestsError && requests.length > 0 && (
                <div className="space-y-4">
                  {requests.map((request) => (
                    <div key={request.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-medium">Request #{request.id.slice(0, 8)}</p>
                        <p className="text-sm text-muted-foreground">
                          Property: {request.propertyId.slice(0, 12)}...
                        </p>
                      </div>
                      <Badge
                        variant={
                          request.status === 'accepted'
                            ? 'default'
                            : request.status === 'rejected'
                            ? 'destructive'
                            : 'secondary'
                        }
                      >
                        {request.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="profile" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Profile Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ProfileEditor />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export function TenantDashboardPage() {
  return (
    <RoleGuard allowedRole={AppUserRole.tenant}>
      <TenantDashboardContent />
    </RoleGuard>
  );
}
