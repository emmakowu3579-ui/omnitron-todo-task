export interface AuthFieldErrors {
  email?: string;
  password?: string;
  form?: string;
}

export function validateAuthInputs(
  email: string,
  password: string,
  mode: 'login' | 'signup'
): AuthFieldErrors {
  const errors: AuthFieldErrors = {};
  const trimmedEmail = email.trim();

  if (!trimmedEmail) {
    errors.email = 'Please enter your email address.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!password) {
    errors.password = 'Please enter your password.';
  } else if (mode === 'signup' && password.length < 6) {
    errors.password = 'Password must be at least 6 characters long.';
  }

  return errors;
}

export function mapFirebaseAuthError(error: unknown, mode: 'login' | 'signup'): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password. Please check your credentials and try again.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try signing in instead.';
    case 'auth/weak-password':
      return 'Password is too weak. Please use at least 6 characters.';
    case 'auth/invalid-email':
      return 'That email address does not look valid.';
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Please wait a moment and try again.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your connection and try again.';
    default:
      return mode === 'signup'
        ? 'Could not create your account right now. Please try again.'
        : 'Could not sign you in right now. Please try again.';
  }
}
