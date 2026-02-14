import { useState } from 'react';
import { usePropertySearch, type SearchFilters } from '../../hooks/usePropertySearch';
import { PropertyCard } from '../../components/properties/PropertyCard';
import { PropertySearchFilters } from '../../components/properties/PropertySearchFilters';
import { LoadingState } from '../../components/states/LoadingState';
import { EmptyState } from '../../components/states/EmptyState';
import { ErrorState } from '../../components/states/ErrorState';
import { normalizeError } from '../../lib/errorHandling';
import { Search } from 'lucide-react';

export function PropertyListingPage() {
  const [filters, setFilters] = useState<SearchFilters>({});
  const { properties, isLoading, error } = usePropertySearch(filters);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary/10 via-background to-accent/10 border-b">
        <div className="container py-16 md:py-24">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <h1 className="text-4xl md:text-5xl font-bold mb-4 text-balance">
                Find Your Perfect Rental Home
              </h1>
              <p className="text-lg text-muted-foreground mb-6">
                Browse thousands of properties and connect directly with owners. Your dream home is just a search away.
              </p>
            </div>
            <div className="hidden md:block">
              <img
                src="/assets/generated/rental-hero.dim_1600x900.png"
                alt="Find your rental home"
                className="w-full h-auto rounded-lg shadow-lg"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Search and Filters */}
      <section className="border-b bg-muted/30">
        <div className="container py-6">
          <PropertySearchFilters filters={filters} onFiltersChange={setFilters} />
        </div>
      </section>

      {/* Property Listings */}
      <section className="container py-12">
        {isLoading && <LoadingState message="Loading properties..." />}

        {error && (
          <ErrorState
            message={normalizeError(error)}
            onRetry={() => window.location.reload()}
          />
        )}

        {!isLoading && !error && properties.length === 0 && (
          <EmptyState
            title="No properties found"
            description="Try adjusting your search filters to find more results."
            imageSrc="/assets/generated/empty-search.dim_1200x800.png"
            action={{
              label: 'Clear Filters',
              onClick: () => setFilters({}),
            }}
          />
        )}

        {!isLoading && !error && properties.length > 0 && (
          <>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-semibold">
                {properties.length} {properties.length === 1 ? 'Property' : 'Properties'} Available
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {properties.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
