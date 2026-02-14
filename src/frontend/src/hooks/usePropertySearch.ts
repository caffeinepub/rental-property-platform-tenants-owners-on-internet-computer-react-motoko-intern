import { useMemo } from 'react';
import { useGetAllProperties } from './useQueries';
import type { Property, PropertyType } from '../backend';

export interface SearchFilters {
  city?: string;
  pincode?: string;
  minPrice?: number;
  maxPrice?: number;
  propertyType?: PropertyType;
  sortBy?: 'price-asc' | 'price-desc' | 'title';
}

export function usePropertySearch(filters: SearchFilters) {
  const { data: allProperties = [], isLoading, error } = useGetAllProperties();

  const filteredAndSortedProperties = useMemo(() => {
    let result = [...allProperties];

    // Apply filters
    if (filters.city) {
      const cityLower = filters.city.toLowerCase();
      result = result.filter((p) => p.city.toLowerCase().includes(cityLower));
    }

    if (filters.pincode) {
      result = result.filter((p) => p.pincode.includes(filters.pincode!));
    }

    if (filters.minPrice !== undefined) {
      result = result.filter((p) => Number(p.price) >= filters.minPrice!);
    }

    if (filters.maxPrice !== undefined) {
      result = result.filter((p) => Number(p.price) <= filters.maxPrice!);
    }

    if (filters.propertyType) {
      result = result.filter((p) => p.propertyType === filters.propertyType);
    }

    // Apply sorting
    if (filters.sortBy === 'price-asc') {
      result.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (filters.sortBy === 'price-desc') {
      result.sort((a, b) => Number(b.price) - Number(a.price));
    } else if (filters.sortBy === 'title') {
      result.sort((a, b) => a.title.localeCompare(b.title));
    }

    return result;
  }, [allProperties, filters]);

  return {
    properties: filteredAndSortedProperties,
    isLoading,
    error,
  };
}
