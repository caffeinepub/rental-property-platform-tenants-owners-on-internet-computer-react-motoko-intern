import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useSaveCallerUserProfile } from '../../hooks/useCurrentUserProfile';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { AppUserRole } from '../../backend';
import { Home, User } from 'lucide-react';

export function ProfileSetupModal() {
  const [role, setRole] = useState<AppUserRole | ''>('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const { mutate: saveProfile, isPending } = useSaveCallerUserProfile();
  const { identity } = useInternetIdentity();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!role || !name || !phone) return;

    saveProfile({
      name,
      phone,
      email: email || undefined,
      role: role as AppUserRole,
    });
  };

  const isValid = role && name.trim() && phone.trim();

  return (
    <Dialog open={true}>
      <DialogContent className="sm:max-w-md" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle className="text-2xl">Welcome! Complete Your Profile</DialogTitle>
          <DialogDescription>
            Tell us a bit about yourself to get started with the rental platform.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          <div className="space-y-3">
            <Label className="text-base font-medium">I am a...</Label>
            <RadioGroup value={role} onValueChange={(value) => setRole(value as AppUserRole)}>
              <div className="flex items-center space-x-3 border rounded-lg p-4 hover:bg-accent/50 transition-colors cursor-pointer">
                <RadioGroupItem value={AppUserRole.tenant} id="tenant" />
                <Label htmlFor="tenant" className="flex items-center gap-2 cursor-pointer flex-1">
                  <User className="h-5 w-5 text-primary" />
                  <div>
                    <div className="font-medium">Tenant</div>
                    <div className="text-sm text-muted-foreground">Looking for properties to rent</div>
                  </div>
                </Label>
              </div>
              <div className="flex items-center space-x-3 border rounded-lg p-4 hover:bg-accent/50 transition-colors cursor-pointer">
                <RadioGroupItem value={AppUserRole.owner} id="owner" />
                <Label htmlFor="owner" className="flex items-center gap-2 cursor-pointer flex-1">
                  <Home className="h-5 w-5 text-primary" />
                  <div>
                    <div className="font-medium">Owner</div>
                    <div className="text-sm text-muted-foreground">Listing properties for rent</div>
                  </div>
                </Label>
              </div>
            </RadioGroup>
          </div>

          <div className="space-y-2">
            <Label htmlFor="name">Full Name *</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Phone Number *</Label>
            <Input
              id="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Enter your phone number"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email (Optional)</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
            />
          </div>

          <Button type="submit" className="w-full" disabled={!isValid || isPending}>
            {isPending ? 'Setting up...' : 'Complete Setup'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
