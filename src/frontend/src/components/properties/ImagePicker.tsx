import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, X } from 'lucide-react';
import { validateImageUrl } from '../../lib/validation';
import { toast } from 'sonner';

interface ImagePickerProps {
  images: string[];
  onChange: (images: string[]) => void;
}

export function ImagePicker({ images, onChange }: ImagePickerProps) {
  const [newImageUrl, setNewImageUrl] = useState('');

  const handleAddImage = () => {
    const error = validateImageUrl(newImageUrl);
    if (error) {
      toast.error(error);
      return;
    }

    onChange([...images, newImageUrl]);
    setNewImageUrl('');
  };

  const handleRemoveImage = (index: number) => {
    onChange(images.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Input
          placeholder="Enter image URL"
          value={newImageUrl}
          onChange={(e) => setNewImageUrl(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleAddImage();
            }
          }}
        />
        <Button type="button" onClick={handleAddImage} variant="secondary">
          <Plus className="h-4 w-4 mr-2" />
          Add
        </Button>
      </div>

      {images.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {images.map((image, index) => (
            <div key={index} className="relative group aspect-video rounded-lg overflow-hidden border">
              <img src={image} alt={`Property ${index + 1}`} className="w-full h-full object-cover" />
              <Button
                type="button"
                size="icon"
                variant="destructive"
                className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={() => handleRemoveImage(index)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      )}

      <p className="text-sm text-muted-foreground">
        Add image URLs for your property. You can add multiple images.
      </p>
    </div>
  );
}
