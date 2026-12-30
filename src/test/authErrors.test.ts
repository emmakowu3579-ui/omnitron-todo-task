import { describe, expect, it } from 'vitest';
import { mapFirebaseAuthError, validateAuthInputs } from '../lib/authErrors';

describe('validateAuthInputs', () => {
  it('flags empty email and password', () => {
    const errs = validateAuthInputs('', '', 'login');
    expect(errs.email).toMatch(/enter your email/i);
    expect(errs.password).toMatch(/enter your password/i);
  });

  it('flags malformed email addresses', () => {
    const errs = validateAuthInputs('not-an-email', 'secret123', 'login');
    expect(errs.email).toMatch(/valid email/i);
    expect(errs.password).toBeUndefined();
  });

  it('enforces minimum password length on signup', () => {
    const errs = validateAuthInputs('user@example.com', '12345', 'signup');
    expect(errs.password).toMatch(/at least 6 characters/i);
  });

  it('passes valid login inputs', () => {
    const errs = validateAuthInputs('user@example.com', '123456', 'login');
    expect(errs).toEqual({});
  });
});

describe('mapFirebaseAuthError', () => {
  it('returns clear message for duplicate account', () => {
    const msg = mapFirebaseAuthError({ code: 'auth/email-already-in-use' }, 'signup');
    expect(msg).toMatch(/already exists/i);
  });

  it('returns clear message for invalid credentials', () => {
    const msg = mapFirebaseAuthError({ code: 'auth/invalid-credential' }, 'login');
    expect(msg).toMatch(/invalid email or password/i);
  });
});
