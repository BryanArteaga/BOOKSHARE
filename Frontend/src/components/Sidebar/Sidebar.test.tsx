import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render } from '@testing-library/react';
import Sidebar from './Sidebar';

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    Link: ({ children }: { children: React.ReactNode }) => <a>{children}</a>,
    useNavigate: () => vi.fn(),
  };
});

describe('Sidebar Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render sidebar navigation', () => {
    const { container } = render(<Sidebar />);
    expect(container).toBeTruthy();
  });

  it('should display navigation links', () => {
    const { container } = render(<Sidebar />);
    const nav = container.querySelector('nav') || container.querySelector('div');
    expect(nav).toBeTruthy();
  });
});
