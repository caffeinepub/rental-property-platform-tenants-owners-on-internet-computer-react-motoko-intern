import { Button } from '@/components/ui/button';
import { Heart, Loader2 } from 'lucide-react';
import { useIsPropertySaved, useSaveProperty, useUnsaveProperty } from '../../hooks/useQueries';
import { useAuthSession } from '../../hooks/useAuthSession';
import { toast } from 'sonner';
import { normalizeError } from '../../lib/errorHandling';

interface SaveButtonProps {
  propertyId: string;
}

export function SaveButton({ propertyId }: SaveButtonProps) {
  const { isAuthenticated, isTenant } = useAuthSession();
  const { data: isSaved = false, isLoading: checkingStatus } = useIsPropertySaved(propertyId);
  const { mutate: saveProperty, isPending: isSaving } = useSaveProperty();
  const { mutate: unsaveProperty, isPending: isUnsaving } = useUnsaveProperty();

  const isPending = isSaving || isUnsaving;

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();

    if (!isAuthenticated) {
      toast.error('Please sign in to save properties');
      return;
    }

    if (!isTenant) {
      toast.error('Only tenants can save properties');
      return;
    }

    if (isSaved) {
      unsaveProperty(propertyId, {
        onSuccess: () => {
          toast.success('Property removed from wishlist');
        },
        onError: (error) => {
          toast.error(normalizeError(error));
        },
      });
    } else {
      saveProperty(propertyId, {
        onSuccess: () => {
          toast.success('Property saved to wishlist');
        },
        onError: (error) => {
          toast.error(normalizeError(error));
        },
      });
    }
  };

  if (!isAuthenticated || !isTenant) {
    return null;
  }

  return (
    <Button
      size="icon"
      variant={isSaved ? 'default' : 'secondary'}
      className="rounded-full"
      onClick={handleToggle}
      disabled={isPending || checkingStatus}
    >
      {isPending ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Heart className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
      )}
    </Button>
  );
}
