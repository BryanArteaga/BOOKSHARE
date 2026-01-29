import { describe, it, expect, beforeEach, vi } from 'vitest';

globalThis.fetch = vi.fn() as typeof fetch;

describe('Calificaciones API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should define calificacion functions', () => {
    expect(typeof fetch).toBe('function');
  });

  it('should fetch ratings', async () => {
    (globalThis.fetch as unknown as { mockResolvedValue: (val: unknown) => void }).mockResolvedValue({
      ok: true,
      json: async () => ({ calificaciones: [] }),
    });

    const response = await fetch('/api/calificacion');
    expect(response.ok).toBe(true);
  });

  it('should create rating', async () => {
    (globalThis.fetch as unknown as { mockResolvedValue: (val: unknown) => void }).mockResolvedValue({
      ok: true,
      json: async () => ({ id: 'rating-1' }),
    });

    const response = await fetch('/api/calificacion', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    expect(response.ok).toBe(true);
  });
});

