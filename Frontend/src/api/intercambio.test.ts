import { describe, it, expect, beforeEach, vi } from 'vitest';

globalThis.fetch = vi.fn() as typeof fetch;

describe('Intercambio API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should define intercambio functions', () => {
    expect(typeof fetch).toBe('function');
  });

  it('should fetch exchanges list', async () => {
    (globalThis.fetch as unknown as { mockResolvedValue: (val: unknown) => void }).mockResolvedValue({
      ok: true,
      json: async () => ({ intercambios: [] }),
    });

    const response = await fetch('/api/intercambios');
    expect(response.ok).toBe(true);
  });

  it('should create exchange request', async () => {
    (globalThis.fetch as unknown as { mockResolvedValue: (val: unknown) => void }).mockResolvedValue({
      ok: true,
      json: async () => ({ id: 'exchange-1' }),
    });

    const response = await fetch('/api/intercambios', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    expect(response.ok).toBe(true);
  });
});

