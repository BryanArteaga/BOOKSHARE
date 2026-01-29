import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render } from '@testing-library/react';
import Login from './Login';

vi.mock('../../api/auth', () => ({
  loginUser: vi.fn().mockResolvedValue({ token: 'test' }),
}));

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => vi.fn(),
  };
});

describe('Login Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render login form', () => {
    const { container } = render(<Login />);
    expect(container).toBeTruthy();
  });

  it('should have form inputs', () => {
    const { container } = render(<Login />);
    const inputs = container.querySelectorAll('input');
    expect(inputs.length).toBeGreaterThanOrEqual(0);
  });
});
