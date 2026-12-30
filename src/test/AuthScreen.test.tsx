import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AuthScreen } from '../components/AuthScreen';

describe('AuthScreen', () => {
  it('shows clear errors when submitting empty fields', async () => {
    const user = userEvent.setup();
    render(<AuthScreen resolvedScheme="light" onToggleTheme={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(screen.getByText(/please enter your email address/i)).toBeInTheDocument();
    expect(screen.getByText(/please enter your password/i)).toBeInTheDocument();
  });

  it('switches to sign-up mode and enforces password length', async () => {
    const user = userEvent.setup();
    render(<AuthScreen resolvedScheme="light" onToggleTheme={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: /create an account/i }));
    expect(
      screen.getByRole('heading', { name: /create your account/i })
    ).toBeInTheDocument();

    await user.type(screen.getByLabelText(/email address/i), 'dev@omnitron.ai');
    await user.type(screen.getByLabelText(/^password$/i), '123');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(
      screen.getByText(/at least 6 characters/i)
    ).toBeInTheDocument();
  });

  it('toggles password visibility via the show password button', async () => {
    const user = userEvent.setup();
    render(<AuthScreen resolvedScheme="light" onToggleTheme={vi.fn()} />);

    const passwordInput = screen.getByLabelText(/^password$/i);
    expect(passwordInput).toHaveAttribute('type', 'password');

    await user.click(screen.getByRole('button', { name: /show password/i }));
    expect(passwordInput).toHaveAttribute('type', 'text');
  });
});
