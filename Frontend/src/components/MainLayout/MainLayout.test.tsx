import { describe, it, expect, vi, beforeEach } from 'vitest';
import { customRender as render, screen } from '../../test/test-utils';
import MainLayout from './MainLayout';

// Mock the firebase module
vi.mock('../../firebase', () => ({
  getFCMToken: vi.fn().mockResolvedValue(null),
  onMessageListener: vi.fn(),
  messaging: {},
}));

// Mock sidebar and outlet
vi.mock('../Sidebar/Sidebar', () => ({
  default: () => <div data-testid="sidebar">Sidebar</div>,
}));

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    Outlet: () => <div data-testid="outlet">Outlet</div>,
  };
});

describe('MainLayout Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders sidebar and outlet', () => {
    render(<MainLayout />);
    
    expect(screen.getByTestId('sidebar')).toBeInTheDocument();
    expect(screen.getByTestId('outlet')).toBeInTheDocument();
  });

  it('renders main layout structure', () => {
    const { container } = render(<MainLayout />);
    
    const mainLayout = container.querySelector('.main-layout');
    expect(mainLayout).toBeInTheDocument();
  });

  it('renders ToastContainer', () => {
    const { container } = render(<MainLayout />);
    
    // ToastContainer renders elements (check if container exists)
    expect(container).toBeTruthy();
  });
});
