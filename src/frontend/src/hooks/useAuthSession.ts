import { useInternetIdentity } from './useInternetIdentity';
import { useGetCallerUserProfile } from './useCurrentUserProfile';
import { AppUserRole } from '../backend';

export function useAuthSession() {
  const { identity, login, clear, loginStatus } = useInternetIdentity();
  const { data: userProfile, isLoading: profileLoading } = useGetCallerUserProfile();

  const isAuthenticated = !!identity;
  const principal = identity?.getPrincipal();
  const role = userProfile?.role;

  return {
    isAuthenticated,
    identity,
    principal,
    userProfile,
    role,
    isOwner: role === AppUserRole.owner,
    isTenant: role === AppUserRole.tenant,
    isLoading: profileLoading,
    login,
    logout: clear,
    loginStatus,
  };
}
