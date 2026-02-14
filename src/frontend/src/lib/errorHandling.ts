export function normalizeError(error: unknown): string {
  if (typeof error === 'string') {
    return error;
  }

  if (error instanceof Error) {
    // Extract meaningful message from IC errors
    let message = error.message;
    
    // Handle common IC error patterns
    if (message.includes('Unauthorized:')) {
      const cleanMessage = message.replace('Unauthorized:', '').trim();
      return cleanMessage || 'You are not authorized to perform this action';
    }
    
    // Handle trap errors from canister
    if (message.includes('trap:')) {
      const trapMessage = message.split('trap:')[1]?.trim();
      if (trapMessage) {
        // Remove any "Canister trapped explicitly:" prefix
        return trapMessage.replace('Canister trapped explicitly:', '').trim();
      }
    }

    // Handle "Call was rejected" errors
    if (message.includes('Call was rejected')) {
      const rejectionMatch = message.match(/rejected:\s*(.+?)(?:\s*\(|$)/);
      if (rejectionMatch && rejectionMatch[1]) {
        return rejectionMatch[1].trim();
      }
      return 'Request was rejected by the server';
    }

    // Handle nested error objects
    if (message.includes('error:')) {
      const errorMatch = message.match(/error:\s*(.+?)(?:\s*\(|$)/);
      if (errorMatch && errorMatch[1]) {
        return errorMatch[1].trim();
      }
    }

    return message;
  }

  // Handle error objects with nested structure
  if (error && typeof error === 'object') {
    if ('message' in error && typeof error.message === 'string') {
      return normalizeError(error.message);
    }
    if ('error' in error) {
      return normalizeError(error.error);
    }
  }

  return 'An unexpected error occurred';
}
