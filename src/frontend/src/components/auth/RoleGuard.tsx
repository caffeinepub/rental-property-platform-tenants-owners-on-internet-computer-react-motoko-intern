import { ReactNode } from 'react';
import { useAuthSession } from '../../hooks/useAuthSession';
import { AccessDeniedState } from '../states/AccessDeniedState';
import { LoadingState } from '../states/LoadingState';
import { AppUserRole } from '../../backend';

interface RoleGuardProps {
  children: ReactNode;
  allowedRole: AppUserRole;
}

export function RoleGuard({ children, allowedRole }: RoleGuardProps) {
  const { isAuthenticated, role, isLoading } = useAuthSession();

  if (isLoading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <LoadingState message="Checking permissions..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AccessDeniedState message="Please sign in to access this page." />;
  }

  if (role !== allowedRole) {
    return (
      <AccessDeniedState
        message={`This page is only accessible to ${allowedRole}s.`}
      />
    );
  }

  return <>{children}</>;
}
