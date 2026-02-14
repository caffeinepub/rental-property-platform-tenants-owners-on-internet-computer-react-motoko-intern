import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { useInternetIdentity } from './useInternetIdentity';
import { normalizeError } from '../lib/errorHandling';
import type { Property, RentalRequest, RentalRequestStatus, PropertyType } from '../backend';

// Properties
export function useGetAllProperties() {
  const { actor, isFetching } = useActor();

  return useQuery<Property[]>({
    queryKey: ['properties'],
    queryFn: async () => {
      if (!actor) return [];
      try {
        const properties = await actor.getAllProperties();
        // Filter out any null/undefined entries
        return properties.filter((p): p is Property => p != null);
      } catch (error) {
        console.error('Error fetching properties:', normalizeError(error));
        throw error;
      }
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetProperty(propertyId: string) {
  const { actor, isFetching } = useActor();

  return useQuery<Property | null>({
    queryKey: ['property', propertyId],
    queryFn: async () => {
      if (!actor) return null;
      try {
        return await actor.getProperty(propertyId);
      } catch (error) {
        console.error('Error fetching property:', normalizeError(error));
        throw error;
      }
    },
    enabled: !!actor && !isFetching && !!propertyId,
  });
}

export function useGetOwnerProperties() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();
  const isAuthenticated = identity && !identity.getPrincipal().isAnonymous();

  return useQuery<Property[]>({
    queryKey: ['ownerProperties'],
    queryFn: async () => {
      if (!actor) return [];
      try {
        const properties = await actor.getOwnerProperties();
        return properties.filter((p): p is Property => p != null);
      } catch (error) {
        console.error('Error fetching owner properties:', normalizeError(error));
        throw error;
      }
    },
    enabled: !!actor && !isFetching && !!isAuthenticated,
  });
}

export function useCreateProperty() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (property: Property) => {
      if (!actor) throw new Error('Actor not available');
      try {
        await actor.createProperty(property);
      } catch (error) {
        throw new Error(normalizeError(error));
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['properties'] });
      queryClient.invalidateQueries({ queryKey: ['ownerProperties'] });
      queryClient.invalidateQueries({ queryKey: ['ownerStats'] });
    },
  });
}

export function useUpdateProperty() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (property: Property) => {
      if (!actor) throw new Error('Actor not available');
      try {
        await actor.updateProperty(property);
      } catch (error) {
        throw new Error(normalizeError(error));
      }
    },
    onSuccess: (_, property) => {
      queryClient.invalidateQueries({ queryKey: ['properties'] });
      queryClient.invalidateQueries({ queryKey: ['ownerProperties'] });
      queryClient.invalidateQueries({ queryKey: ['property', property.id] });
    },
  });
}

export function useDeleteProperty() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (propertyId: string) => {
      if (!actor) throw new Error('Actor not available');
      try {
        await actor.deleteProperty(propertyId);
      } catch (error) {
        throw new Error(normalizeError(error));
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['properties'] });
      queryClient.invalidateQueries({ queryKey: ['ownerProperties'] });
      queryClient.invalidateQueries({ queryKey: ['ownerStats'] });
    },
  });
}

// Rental Requests
export function useGetTenantRentalRequests() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();
  const isAuthenticated = identity && !identity.getPrincipal().isAnonymous();

  return useQuery<RentalRequest[]>({
    queryKey: ['tenantRentalRequests'],
    queryFn: async () => {
      if (!actor) return [];
      try {
        const requests = await actor.getTenantRentalRequests();
        return requests.filter((r): r is RentalRequest => r != null);
      } catch (error) {
        console.error('Error fetching tenant requests:', normalizeError(error));
        throw error;
      }
    },
    enabled: !!actor && !isFetching && !!isAuthenticated,
  });
}

export function useGetRentalRequestsByProperty(propertyId: string) {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();
  const isAuthenticated = identity && !identity.getPrincipal().isAnonymous();

  return useQuery<RentalRequest[]>({
    queryKey: ['rentalRequests', propertyId],
    queryFn: async () => {
      if (!actor) return [];
      try {
        const requests = await actor.getRentalRequestsByProperty(propertyId);
        return requests.filter((r): r is RentalRequest => r != null);
      } catch (error) {
        console.error('Error fetching property requests:', normalizeError(error));
        throw error;
      }
    },
    enabled: !!actor && !isFetching && !!propertyId && !!isAuthenticated,
  });
}

export function useCreateRentalRequest() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (request: RentalRequest) => {
      if (!actor) throw new Error('Actor not available');
      try {
        await actor.createRentalRequest(request);
      } catch (error) {
        throw new Error(normalizeError(error));
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenantRentalRequests'] });
      queryClient.invalidateQueries({ queryKey: ['tenantStats'] });
    },
  });
}

export function useUpdateRentalRequestStatus() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ requestId, status }: { requestId: string; status: RentalRequestStatus }) => {
      if (!actor) throw new Error('Actor not available');
      try {
        await actor.updateRentalRequestStatus(requestId, status);
      } catch (error) {
        throw new Error(normalizeError(error));
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rentalRequests'] });
      queryClient.invalidateQueries({ queryKey: ['ownerStats'] });
    },
  });
}

// Wishlist
export function useGetSavedProperties() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();
  const isAuthenticated = identity && !identity.getPrincipal().isAnonymous();

  return useQuery<Property[]>({
    queryKey: ['savedProperties'],
    queryFn: async () => {
      if (!actor) return [];
      try {
        const properties = await actor.getSavedProperties();
        // Filter out any null/undefined entries (in case saved property was deleted)
        return properties.filter((p): p is Property => p != null);
      } catch (error) {
        console.error('Error fetching saved properties:', normalizeError(error));
        throw error;
      }
    },
    enabled: !!actor && !isFetching && !!isAuthenticated,
  });
}

export function useIsPropertySaved(propertyId: string) {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();
  const isAuthenticated = identity && !identity.getPrincipal().isAnonymous();

  return useQuery<boolean>({
    queryKey: ['isPropertySaved', propertyId],
    queryFn: async () => {
      if (!actor) return false;
      try {
        return await actor.isPropertySaved(propertyId);
      } catch (error) {
        console.error('Error checking if property is saved:', normalizeError(error));
        return false;
      }
    },
    enabled: !!actor && !isFetching && !!propertyId && !!isAuthenticated,
  });
}

export function useSaveProperty() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (propertyId: string) => {
      if (!actor) throw new Error('Actor not available');
      try {
        await actor.saveProperty(propertyId);
      } catch (error) {
        throw new Error(normalizeError(error));
      }
    },
    onSuccess: (_, propertyId) => {
      queryClient.invalidateQueries({ queryKey: ['savedProperties'] });
      queryClient.invalidateQueries({ queryKey: ['isPropertySaved', propertyId] });
      queryClient.invalidateQueries({ queryKey: ['tenantStats'] });
    },
  });
}

export function useUnsaveProperty() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (propertyId: string) => {
      if (!actor) throw new Error('Actor not available');
      try {
        await actor.unsaveProperty(propertyId);
      } catch (error) {
        throw new Error(normalizeError(error));
      }
    },
    onSuccess: (_, propertyId) => {
      queryClient.invalidateQueries({ queryKey: ['savedProperties'] });
      queryClient.invalidateQueries({ queryKey: ['isPropertySaved', propertyId] });
      queryClient.invalidateQueries({ queryKey: ['tenantStats'] });
    },
  });
}

// Dashboard Stats
export function useGetOwnerStats() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();
  const isAuthenticated = identity && !identity.getPrincipal().isAnonymous();

  return useQuery<{ totalProperties: bigint; totalRequests: bigint }>({
    queryKey: ['ownerStats'],
    queryFn: async () => {
      if (!actor) return { totalProperties: BigInt(0), totalRequests: BigInt(0) };
      try {
        return await actor.getOwnerStats();
      } catch (error) {
        console.error('Error fetching owner stats:', normalizeError(error));
        throw error;
      }
    },
    enabled: !!actor && !isFetching && !!isAuthenticated,
  });
}

export function useGetTenantStats() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();
  const isAuthenticated = identity && !identity.getPrincipal().isAnonymous();

  return useQuery<{ savedPropertiesCount: bigint; requestsCount: bigint }>({
    queryKey: ['tenantStats'],
    queryFn: async () => {
      if (!actor) return { savedPropertiesCount: BigInt(0), requestsCount: BigInt(0) };
      try {
        return await actor.getTenantStats();
      } catch (error) {
        console.error('Error fetching tenant stats:', normalizeError(error));
        throw error;
      }
    },
    enabled: !!actor && !isFetching && !!isAuthenticated,
  });
}
