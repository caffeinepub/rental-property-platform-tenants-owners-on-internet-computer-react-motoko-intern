import { ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from '@tanstack/react-router';

interface AccessDeniedStateProps {
  message?: string;
}

export function AccessDeniedState({ message = 'You do not have permission to access this resource.' }: AccessDeniedStateProps) {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center min-h-[500px] px-4">
      <ShieldAlert className="h-20 w-20 text-destructive mb-6" />
      <h2 className="text-2xl font-semibold mb-2">Access Denied</h2>
      <p className="text-muted-foreground text-center mb-6 max-w-md">{message}</p>
      <Button onClick={() => navigate({ to: '/' })}>Return to Home</Button>
    </div>
  );
}
