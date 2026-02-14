import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MapPin, Eye } from 'lucide-react';
import { useNavigate } from '@tanstack/react-router';
import type { Property } from '../../backend';
import { SaveButton } from '../wishlist/SaveButton';
import { useAuthSession } from '../../hooks/useAuthSession';

interface PropertyCardProps {
  property: Property;
  showSaveButton?: boolean;
}

export function PropertyCard({ property, showSaveButton = true }: PropertyCardProps) {
  const navigate = useNavigate();
  const { isTenant } = useAuthSession();

  const firstImage = property.images[0] || '/assets/generated/rental-hero.dim_1600x900.png';
  const propertyTypeLabel = property.propertyType.charAt(0).toUpperCase() + property.propertyType.slice(1);

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow">
      <div className="relative aspect-video overflow-hidden bg-muted">
        <img src={firstImage} alt={property.title} className="w-full h-full object-cover" />
        {showSaveButton && isTenant && (
          <div className="absolute top-3 right-3">
            <SaveButton propertyId={property.id} />
          </div>
        )}
        <Badge className="absolute bottom-3 left-3" variant="secondary">
          {propertyTypeLabel}
        </Badge>
      </div>
      <CardContent className="p-4">
        <h3 className="font-semibold text-lg mb-2 line-clamp-1">{property.title}</h3>
        <div className="flex items-center text-sm text-muted-foreground mb-3">
          <MapPin className="h-4 w-4 mr-1" />
          <span className="line-clamp-1">
            {property.city}, {property.pincode}
          </span>
        </div>
        <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{property.description}</p>
        <div className="text-2xl font-bold text-primary">₹{Number(property.price).toLocaleString()}/mo</div>
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <Button
          className="w-full"
          variant="outline"
          onClick={() => navigate({ to: '/property/$propertyId', params: { propertyId: property.id } })}
        >
          <Eye className="h-4 w-4 mr-2" />
          View Details
        </Button>
      </CardFooter>
    </Card>
  );
}
