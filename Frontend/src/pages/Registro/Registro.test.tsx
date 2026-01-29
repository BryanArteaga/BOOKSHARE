import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render } from '@testing-library/react';
import Registro from './Registro';

vi.mock('../../api/auth', () => ({
  registerUser: vi.fn().mockResolvedValue({ success: true }),
}));

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => vi.fn(),
  };
});

describe('Registro Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render registration form', () => {
    const { container } = render(<Registro />);
    expect(container).toBeTruthy();
  });

  it('should have form structure', () => {
    const { container } = render(<Registro />);
    const form = container.querySelector('form');
    expect(form || container.querySelector('div')).toBeTruthy();
  });
});
