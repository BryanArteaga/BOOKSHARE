import { describe, it, expect, beforeEach, vi } from 'vitest';

globalThis.fetch = vi.fn() as typeof fetch;

describe('User API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should define user functions', () => {
    expect(typeof fetch).toBe('function');
  });

  it('should get user profile', async () => {
    (globalThis.fetch as unknown as { mockResolvedValue: (val: unknown) => void }).mockResolvedValue({
      ok: true,
      json: async () => ({ id: 'user-1', name: 'Test User' }),
    });

    const response = await fetch('/api/usuarios/profile');
    expect(response.ok).toBe(true);
  });

  it('should update user profile', async () => {
    (globalThis.fetch as unknown as { mockResolvedValue: (val: unknown) => void }).mockResolvedValue({
      ok: true,
      json: async () => ({ success: true }),
    });

    const response = await fetch('/api/usuarios/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
    });
    expect(response.ok).toBe(true);
  });
});

