import { useState } from 'react';
import { RoleGuard } from '../../components/auth/RoleGuard';
import { useGetOwnerProperties, useDeleteProperty } from '../../hooks/useQueries';
import { LoadingState } from '../../components/states/LoadingState';
import { EmptyState } from '../../components/states/EmptyState';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus, Edit, Trash2, MapPin } from 'lucide-react';
import { PropertyForm } from '../../components/properties/PropertyForm';
import { toast } from 'sonner';
import { normalizeError } from '../../lib/errorHandling';
import { Property, AppUserRole } from '../../backend';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

function OwnerPropertiesContent() {
  const { data: properties = [], isLoading } = useGetOwnerProperties();
  const { mutate: deleteProperty, isPending: isDeleting } = useDeleteProperty();
  const [showForm, setShowForm] = useState(false);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const handleDelete = (propertyId: string) => {
    deleteProperty(propertyId, {
      onSuccess: () => {
        toast.success('Property deleted successfully');
        setDeleteConfirm(null);
      },
      onError: (error) => {
        toast.error(normalizeError(error));
      },
    });
  };

  const handleEdit = (property: Property) => {
    setEditingProperty(property);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingProperty(null);
  };

  if (isLoading) {
    return <LoadingState message="Loading your properties..." />;
  }

  if (showForm) {
    return (
      <div className="container py-8">
        <PropertyForm property={editingProperty || undefined} onClose={handleCloseForm} />
      </div>
    );
  }

  return (
    <div className="container py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">My Properties</h1>
        <Button onClick={() => setShowForm(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Property
        </Button>
      </div>

      {properties.length === 0 && (
        <EmptyState
          title="No properties yet"
          description="Start by adding your first rental property."
          action={{
            label: 'Add Property',
            onClick: () => setShowForm(true),
          }}
        />
      )}

      {properties.length > 0 && (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {properties.map((property) => {
            const firstImage = property.images[0] || '/assets/generated/rental-hero.dim_1600x900.png';
            const propertyTypeLabel = property.propertyType.charAt(0).toUpperCase() + property.propertyType.slice(1);

            return (
              <Card key={property.id}>
                <CardHeader className="p-0">
                  <div className="relative aspect-video overflow-hidden rounded-t-lg bg-muted">
                    <img src={firstImage} alt={property.title} className="w-full h-full object-cover" />
                    <Badge className="absolute top-3 left-3" variant="secondary">
                      {propertyTypeLabel}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="p-4">
                  <CardTitle className="mb-2 line-clamp-1">{property.title}</CardTitle>
                  <div className="flex items-center text-sm text-muted-foreground mb-3">
                    <MapPin className="h-4 w-4 mr-1" />
                    <span className="line-clamp-1">
                      {property.city}, {property.pincode}
                    </span>
                  </div>
                  <div className="text-xl font-bold text-primary">₹{Number(property.price).toLocaleString()}/mo</div>
                </CardContent>
                <CardFooter className="p-4 pt-0 flex gap-2">
                  <Button variant="outline" className="flex-1" onClick={() => handleEdit(property)}>
                    <Edit className="h-4 w-4 mr-2" />
                    Edit
                  </Button>
                  <Button
                    variant="destructive"
                    className="flex-1"
                    onClick={() => setDeleteConfirm(property.id)}
                    disabled={isDeleting}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}

      <AlertDialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Property</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this property? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteConfirm && handleDelete(deleteConfirm)}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export function OwnerPropertiesPage() {
  return (
    <RoleGuard allowedRole={AppUserRole.owner}>
      <OwnerPropertiesContent />
    </RoleGuard>
  );
}
