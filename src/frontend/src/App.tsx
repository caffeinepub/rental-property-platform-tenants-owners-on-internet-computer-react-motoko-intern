import { createRouter, RouterProvider, createRoute, createRootRoute, Outlet } from '@tanstack/react-router';
import { useInternetIdentity } from './hooks/useInternetIdentity';
import { useGetCallerUserProfile } from './hooks/useCurrentUserProfile';
import { AppLayout } from './components/layout/AppLayout';
import { ProfileSetupModal } from './components/auth/ProfileSetupModal';
import { PropertyListingPage } from './pages/properties/PropertyListingPage';
import { PropertyDetailPage } from './pages/properties/PropertyDetailPage';
import { TenantDashboardPage } from './pages/tenant/TenantDashboardPage';
import { OwnerDashboardPage } from './pages/owner/OwnerDashboardPage';
import { OwnerPropertiesPage } from './pages/owner/OwnerPropertiesPage';
import { LoadingState } from './components/states/LoadingState';

function RootComponent() {
  const { identity, isInitializing } = useInternetIdentity();
  const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();
  
  const isAuthenticated = !!identity;
  const showProfileSetup = isAuthenticated && !profileLoading && isFetched && userProfile === null;

  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingState message="Initializing..." />
      </div>
    );
  }

  return (
    <>
      <AppLayout>
        <Outlet />
      </AppLayout>
      {showProfileSetup && <ProfileSetupModal />}
    </>
  );
}

const rootRoute = createRootRoute({
  component: RootComponent,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: PropertyListingPage,
});

const propertyDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/property/$propertyId',
  component: PropertyDetailPage,
});

const tenantDashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/tenant/dashboard',
  component: TenantDashboardPage,
});

const ownerDashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/owner/dashboard',
  component: OwnerDashboardPage,
});

const ownerPropertiesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/owner/properties',
  component: OwnerPropertiesPage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  propertyDetailRoute,
  tenantDashboardRoute,
  ownerDashboardRoute,
  ownerPropertiesRoute,
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
