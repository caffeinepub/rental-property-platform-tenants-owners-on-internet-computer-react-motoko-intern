import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useAuthSession } from '../../hooks/useAuthSession';
import { useCreateRentalRequest, useGetTenantRentalRequests } from '../../hooks/useQueries';
import { toast } from 'sonner';
import { normalizeError } from '../../lib/errorHandling';
import { Send, CheckCircle, Loader2 } from 'lucide-react';
import { RentalRequest, RentalRequestStatus } from '../../backend';

interface RequestActionPanelProps {
  propertyId: string;
}

export function RequestActionPanel({ propertyId }: RequestActionPanelProps) {
  const { isAuthenticated, isTenant, principal } = useAuthSession();
  const { data: tenantRequests = [], isLoading: requestsLoading, error: requestsError } = useGetTenantRentalRequests();
  const { mutate: createRequest, isPending } = useCreateRentalRequest();

  // Check if user already has a request for this property
  const existingRequest = tenantRequests.find((req) => req.propertyId === propertyId);

  const handleSendRequest = () => {
    if (!principal) {
      toast.error('Please sign in to send a request');
      return;
    }

    const request: RentalRequest = {
      id: `${propertyId}-${principal.toString()}-${Date.now()}`,
      propertyId,
      tenant: principal,
      status: RentalRequestStatus.pending,
      createdAt: BigInt(Date.now() * 1_000_000), // Convert to nanoseconds
    };

    createRequest(request, {
      onSuccess: () => {
        toast.success('Rental request sent successfully');
      },
      onError: (error) => {
        toast.error(normalizeError(error));
      },
    });
  };

  if (!isAuthenticated || !isTenant) {
    return (
      <div className="text-center p-4 bg-muted rounded-lg">
        <p className="text-sm text-muted-foreground">
          Please sign in as a tenant to send a rental request
        </p>
      </div>
    );
  }

  if (requestsLoading) {
    return (
      <div className="flex items-center justify-center p-4">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (requestsError) {
    return (
      <div className="text-center p-4 bg-destructive/10 rounded-lg">
        <p className="text-sm text-destructive">
          {normalizeError(requestsError)}
        </p>
      </div>
    );
  }

  if (existingRequest) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2 p-4 bg-muted rounded-lg">
          <CheckCircle className="h-5 w-5 text-green-600" />
          <div>
            <p className="font-medium">Request Sent</p>
            <p className="text-sm text-muted-foreground">
              Status: <span className="capitalize">{existingRequest.status}</span>
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Button onClick={handleSendRequest} disabled={isPending} className="w-full" size="lg">
      {isPending ? (
        <>
          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          Sending...
        </>
      ) : (
        <>
          <Send className="h-4 w-4 mr-2" />
          Send Rental Request
        </>
      )}
    </Button>
  );
}
