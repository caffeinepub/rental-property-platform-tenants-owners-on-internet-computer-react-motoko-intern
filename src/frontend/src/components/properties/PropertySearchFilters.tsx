import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import type { SearchFilters } from '../../hooks/usePropertySearch';
import { PropertyType } from '../../backend';
import { X } from 'lucide-react';

interface PropertySearchFiltersProps {
  filters: SearchFilters;
  onFiltersChange: (filters: SearchFilters) => void;
}

const CLEAR_SENTINEL = '__clear__';

export function PropertySearchFilters({ filters, onFiltersChange }: PropertySearchFiltersProps) {
  const hasActiveFilters = Object.values(filters).some((v) => v !== undefined && v !== '');

  const clearFilters = () => {
    onFiltersChange({});
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="space-y-2">
          <Label htmlFor="city">City</Label>
          <Input
            id="city"
            placeholder="Enter city"
            value={filters.city || ''}
            onChange={(e) => onFiltersChange({ ...filters, city: e.target.value })}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="pincode">Pincode</Label>
          <Input
            id="pincode"
            placeholder="Enter pincode"
            value={filters.pincode || ''}
            onChange={(e) => onFiltersChange({ ...filters, pincode: e.target.value })}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="propertyType">Property Type</Label>
          <Select
            value={filters.propertyType || CLEAR_SENTINEL}
            onValueChange={(value) =>
              onFiltersChange({ 
                ...filters, 
                propertyType: value === CLEAR_SENTINEL ? undefined : (value as PropertyType) 
              })
            }
          >
            <SelectTrigger id="propertyType">
              <SelectValue placeholder="All types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={CLEAR_SENTINEL}>All types</SelectItem>
              <SelectItem value="apartment">Apartment</SelectItem>
              <SelectItem value="house">House</SelectItem>
              <SelectItem value="villa">Villa</SelectItem>
              <SelectItem value="studio">Studio</SelectItem>
              <SelectItem value="commercial">Commercial</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="sortBy">Sort By</Label>
          <Select
            value={filters.sortBy || CLEAR_SENTINEL}
            onValueChange={(value) =>
              onFiltersChange({ 
                ...filters, 
                sortBy: value === CLEAR_SENTINEL ? undefined : (value as any) 
              })
            }
          >
            <SelectTrigger id="sortBy">
              <SelectValue placeholder="Default" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={CLEAR_SENTINEL}>Default</SelectItem>
              <SelectItem value="price-asc">Price: Low to High</SelectItem>
              <SelectItem value="price-desc">Price: High to Low</SelectItem>
              <SelectItem value="title">Title: A to Z</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="minPrice">Min Price</Label>
          <Input
            id="minPrice"
            type="number"
            placeholder="Min price"
            value={filters.minPrice || ''}
            onChange={(e) =>
              onFiltersChange({ ...filters, minPrice: e.target.value ? Number(e.target.value) : undefined })
            }
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="maxPrice">Max Price</Label>
          <Input
            id="maxPrice"
            type="number"
            placeholder="Max price"
            value={filters.maxPrice || ''}
            onChange={(e) =>
              onFiltersChange({ ...filters, maxPrice: e.target.value ? Number(e.target.value) : undefined })
            }
          />
        </div>
      </div>

      {hasActiveFilters && (
        <div className="flex justify-end">
          <Button variant="outline" size="sm" onClick={clearFilters}>
            <X className="h-4 w-4 mr-2" />
            Clear Filters
          </Button>
        </div>
      )}
    </div>
  );
}
