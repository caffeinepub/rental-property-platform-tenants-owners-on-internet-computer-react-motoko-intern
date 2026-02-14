import { ReactNode } from 'react';
import { Button } from '@/components/ui/button';

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: {
    label: string;
    onClick: () => void;
  };
  imageSrc?: string;
}

export function EmptyState({ title, description, icon, action, imageSrc }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      {imageSrc && (
        <img src={imageSrc} alt={title} className="w-64 h-auto mb-6 opacity-80" />
      )}
      {!imageSrc && icon && <div className="mb-6">{icon}</div>}
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      {description && <p className="text-muted-foreground text-center mb-6 max-w-md">{description}</p>}
      {action && (
        <Button onClick={action.onClick} variant="default">
          {action.label}
        </Button>
      )}
    </div>
  );
}
