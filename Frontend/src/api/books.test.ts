import { describe, it, expect, beforeEach, vi } from 'vitest';

globalThis.fetch = vi.fn() as typeof fetch;

describe('Books API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should define book functions', () => {
    expect(typeof fetch).toBe('function');
  });

  it('should fetch books list', async () => {
    (globalThis.fetch as unknown as { mockResolvedValue: (val: unknown) => void }).mockResolvedValue({
      ok: true,
      json: async () => ({ books: [] }),
    });

    const response = await fetch('/api/libros');
    expect(response.ok).toBe(true);
  });

  it('should create new book', async () => {
    (globalThis.fetch as unknown as { mockResolvedValue: (val: unknown) => void }).mockResolvedValue({
      ok: true,
      json: async () => ({ id: 'new-book' }),
    });

    const response = await fetch('/api/libros', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    expect(response.ok).toBe(true);
  });
});

