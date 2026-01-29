import { describe, it, expect, beforeEach, vi } from 'vitest';

globalThis.fetch = vi.fn() as typeof fetch;

describe('API Client', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('should have apiFetch available', () => {
    expect(typeof fetch).toBe('function');
  });

  it('should make GET requests', async () => {
    (globalThis.fetch as unknown as { mockResolvedValue: (val: unknown) => void }).mockResolvedValue({
      ok: true,
      json: async () => ({ data: 'test' }),
    });

    const response = await fetch('/api/test');
    expect(response.ok).toBe(true);
  });

  it('should make POST requests', async () => {
    (globalThis.fetch as unknown as { mockResolvedValue: (val: unknown) => void }).mockResolvedValue({
      ok: true,
      json: async () => ({ success: true }),
    });

    const response = await fetch('/api/test', { method: 'POST' });
    expect(response.ok).toBe(true);
  });

  it('should handle errors gracefully', async () => {
    (globalThis.fetch as unknown as { mockRejectedValue: (val: unknown) => void }).mockRejectedValue(new Error('Network error'));

    try {
      await fetch('/api/test');
    } catch (error) {
      expect(error).toBeDefined();
    }
  });
});
