import { useState, useEffect } from 'react';
import { useCreateProperty, useUpdateProperty } from '../../hooks/useQueries';
import { useAuthSession } from '../../hooks/useAuthSession';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { normalizeError } from '../../lib/errorHandling';
import { validatePrice, validatePincode, validateRequired } from '../../lib/validation';
import { ImagePicker } from './ImagePicker';
import { Property, PropertyType } from '../../backend';
import { ArrowLeft } from 'lucide-react';

interface PropertyFormProps {
  property?: Property;
  onClose: () => void;
}

export function PropertyForm({ property, onClose }: PropertyFormProps) {
  const { principal } = useAuthSession();
  const { mutate: createProperty, isPending: isCreating } = useCreateProperty();
  const { mutate: updateProperty, isPending: isUpdating } = useUpdateProperty();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');
  const [propertyType, setPropertyType] = useState<PropertyType>(PropertyType.apartment);
  const [images, setImages] = useState<string[]>([]);

  useEffect(() => {
    if (property) {
      setTitle(property.title);
      setDescription(property.description);
      setPrice(property.price.toString());
      setCity(property.city);
      setPincode(property.pincode);
      setPropertyType(property.propertyType);
      setImages(property.images);
    }
  }, [property]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const titleError = validateRequired(title, 'Title');
    if (titleError) {
      toast.error(titleError);
      return;
    }

    const descError = validateRequired(description, 'Description');
    if (descError) {
      toast.error(descError);
      return;
    }

    const priceError = validatePrice(price);
    if (priceError) {
      toast.error(priceError);
      return;
    }

    const cityError = validateRequired(city, 'City');
    if (cityError) {
      toast.error(cityError);
      return;
    }

    const pincodeError = validatePincode(pincode);
    if (pincodeError) {
      toast.error(pincodeError);
      return;
    }

    if (images.length === 0) {
      toast.error('Please add at least one image');
      return;
    }

    if (!principal) {
      toast.error('Not authenticated');
      return;
    }

    const propertyData: Property = {
      id: property?.id || `prop_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      owner: principal,
      title,
      description,
      price: BigInt(price),
      city,
      pincode,
      propertyType,
      images,
    };

    if (property) {
      updateProperty(propertyData, {
        onSuccess: () => {
          toast.success('Property updated successfully');
          onClose();
        },
        onError: (error) => {
          toast.error(normalizeError(error));
        },
      });
    } else {
      createProperty(propertyData, {
        onSuccess: () => {
          toast.success('Property created successfully');
          onClose();
        },
        onError: (error) => {
          toast.error(normalizeError(error));
        },
      });
    }
  };

  const isPending = isCreating || isUpdating;

  return (
    <div className="max-w-3xl mx-auto">
      <Button variant="ghost" onClick={onClose} className="mb-6">
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>{property ? 'Edit Property' : 'Add New Property'}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title">Property Title *</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Spacious 2BHK Apartment"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe your property..."
                rows={4}
                required
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="price">Monthly Rent (₹) *</Label>
                <Input
                  id="price"
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="e.g., 15000"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="propertyType">Property Type *</Label>
                <Select value={propertyType} onValueChange={(value) => setPropertyType(value as PropertyType)}>
                  <SelectTrigger id="propertyType">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={PropertyType.apartment}>Apartment</SelectItem>
                    <SelectItem value={PropertyType.house}>House</SelectItem>
                    <SelectItem value={PropertyType.villa}>Villa</SelectItem>
                    <SelectItem value={PropertyType.studio}>Studio</SelectItem>
                    <SelectItem value={PropertyType.commercial}>Commercial</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="city">City *</Label>
                <Input
                  id="city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g., Mumbai"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="pincode">Pincode *</Label>
                <Input
                  id="pincode"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="e.g., 400001"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Property Images *</Label>
              <ImagePicker images={images} onChange={setImages} />
            </div>

            <div className="flex gap-4">
              <Button type="submit" disabled={isPending} className="flex-1">
                {isPending ? 'Saving...' : property ? 'Update Property' : 'Create Property'}
              </Button>
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
