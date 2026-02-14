import { useState } from 'react';
import { useGetRentalRequestsByProperty, useUpdateRentalRequestStatus } from '../../hooks/useQueries';
import { LoadingState } from '../states/LoadingState';
import { EmptyState } from '../states/EmptyState';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Check, X } from 'lucide-react';
import { toast } from 'sonner';
import { normalizeError } from '../../lib/errorHandling';
import { Property, RentalRequestStatus } from '../../backend';

interface OwnerRequestsTableProps {
  properties: Property[];
}

export function OwnerRequestsTable({ properties }: OwnerRequestsTableProps) {
  const [selectedPropertyId, setSelectedPropertyId] = useState<string>(properties[0]?.id || '');
  const { data: requests = [], isLoading } = useGetRentalRequestsByProperty(selectedPropertyId);
  const { mutate: updateStatus, isPending } = useUpdateRentalRequestStatus();

  const handleStatusUpdate = (requestId: string, status: RentalRequestStatus) => {
    updateStatus(
      { requestId, status },
      {
        onSuccess: () => {
          toast.success(`Request ${status}`);
        },
        onError: (error) => {
          toast.error(normalizeError(error));
        },
      }
    );
  };

  if (properties.length === 0) {
    return <EmptyState title="No properties" description="Add properties to start receiving rental requests." />;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <label className="text-sm font-medium">Select Property:</label>
        <Select value={selectedPropertyId} onValueChange={setSelectedPropertyId}>
          <SelectTrigger className="w-[300px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {properties.map((property) => (
              <SelectItem key={property.id} value={property.id}>
                {property.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading && <LoadingState message="Loading requests..." />}

      {!isLoading && requests.length === 0 && (
        <EmptyState title="No requests yet" description="Rental requests for this property will appear here." />
      )}

      {!isLoading && requests.length > 0 && (
        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Request ID</TableHead>
                <TableHead>Tenant</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {requests.map((request) => (
                <TableRow key={request.id}>
                  <TableCell className="font-mono text-sm">{request.id.slice(0, 12)}...</TableCell>
                  <TableCell className="font-mono text-sm">{request.tenant.toString().slice(0, 12)}...</TableCell>
                  <TableCell>{new Date(Number(request.createdAt) / 1000000).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        request.status === RentalRequestStatus.accepted
                          ? 'default'
                          : request.status === RentalRequestStatus.rejected
                          ? 'destructive'
                          : 'secondary'
                      }
                    >
                      {request.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {request.status === RentalRequestStatus.pending && (
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="default"
                          onClick={() => handleStatusUpdate(request.id, RentalRequestStatus.accepted)}
                          disabled={isPending}
                        >
                          <Check className="h-4 w-4 mr-1" />
                          Accept
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleStatusUpdate(request.id, RentalRequestStatus.rejected)}
                          disabled={isPending}
                        >
                          <X className="h-4 w-4 mr-1" />
                          Reject
                        </Button>
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
