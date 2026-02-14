export function validatePrice(price: string): string | null {
  const num = Number(price);
  if (isNaN(num) || num <= 0) {
    return 'Price must be a positive number';
  }
  return null;
}

export function validatePincode(pincode: string): string | null {
  if (!pincode.trim()) {
    return 'Pincode is required';
  }
  if (!/^\d{5,6}$/.test(pincode)) {
    return 'Pincode must be 5-6 digits';
  }
  return null;
}

export function validatePhone(phone: string): string | null {
  if (!phone.trim()) {
    return 'Phone number is required';
  }
  if (!/^\+?[\d\s-()]{10,}$/.test(phone)) {
    return 'Please enter a valid phone number';
  }
  return null;
}

export function validateRequired(value: string, fieldName: string): string | null {
  if (!value.trim()) {
    return `${fieldName} is required`;
  }
  return null;
}

export function validateImageUrl(url: string): string | null {
  if (!url.trim()) {
    return 'Image URL is required';
  }
  try {
    new URL(url);
    return null;
  } catch {
    return 'Please enter a valid URL';
  }
}
