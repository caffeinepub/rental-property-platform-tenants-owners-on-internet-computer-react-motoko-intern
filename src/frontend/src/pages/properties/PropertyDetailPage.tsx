import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetProperty } from '../../hooks/useQueries';
import { LoadingState } from '../../components/states/LoadingState';
import { ErrorState } from '../../components/states/ErrorState';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { MapPin, ArrowLeft } from 'lucide-react';
import { normalizeError } from '../../lib/errorHandling';
import { ImageGallery } from '../../components/properties/ImageGallery';
import { RequestActionPanel } from '../../components/requests/RequestActionPanel';
import { SaveButton } from '../../components/wishlist/SaveButton';
import { useAuthSession } from '../../hooks/useAuthSession';

export function PropertyDetailPage() {
  const { propertyId } = useParams({ from: '/property/$propertyId' });
  const navigate = useNavigate();
  const { data: property, isLoading, error } = useGetProperty(propertyId);
  const { isTenant } = useAuthSession();

  if (isLoading) {
    return (
      <div className="container py-12">
        <LoadingState message="Loading property details..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="container py-12">
        <ErrorState 
          title="Failed to load property"
          message={normalizeError(error)} 
          onRetry={() => window.location.reload()} 
        />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="container py-12">
        <ErrorState 
          title="Property not found"
          message="The property you're looking for doesn't exist or has been removed." 
        />
      </div>
    );
  }

  const propertyTypeLabel = property.propertyType.charAt(0).toUpperCase() + property.propertyType.slice(1);

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="container py-8">
        <Button variant="ghost" onClick={() => navigate({ to: '/' })} className="mb-6">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Listings
        </Button>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardContent className="p-6">
                <ImageGallery images={property.images} title={property.title} />
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h1 className="text-3xl font-bold mb-2">{property.title}</h1>
                    <div className="flex items-center text-muted-foreground">
                      <MapPin className="h-5 w-5 mr-2" />
                      <span>
                        {property.city}, {property.pincode}
                      </span>
                    </div>
                  </div>
                  {isTenant && (
                    <div className="flex gap-2">
                      <SaveButton propertyId={property.id} />
                    </div>
                  )}
                </div>

                <Badge variant="secondary" className="mb-4">
                  {propertyTypeLabel}
                </Badge>

                <div className="prose max-w-none">
                  <h3 className="text-lg font-semibold mb-2">Description</h3>
                  <p className="text-muted-foreground whitespace-pre-wrap">{property.description}</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardContent className="p-6">
                <div className="text-3xl font-bold text-primary mb-6">
                  ₹{Number(property.price).toLocaleString()}/mo
                </div>
                <RequestActionPanel propertyId={property.id} />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
