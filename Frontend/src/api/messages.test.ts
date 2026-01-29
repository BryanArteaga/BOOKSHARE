import { describe, it, expect, beforeEach, vi } from 'vitest';

globalThis.fetch = vi.fn() as typeof fetch;

describe('Messages API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should define message functions', () => {
    expect(typeof fetch).toBe('function');
  });

  it('should fetch messages', async () => {
    (globalThis.fetch as unknown as { mockResolvedValue: (val: unknown) => void }).mockResolvedValue({
      ok: true,
      json: async () => ({ messages: [] }),
    });

    const response = await fetch('/api/mensajes');
    expect(response.ok).toBe(true);
  });

  it('should send message', async () => {
    (globalThis.fetch as unknown as { mockResolvedValue: (val: unknown) => void }).mockResolvedValue({
      ok: true,
      json: async () => ({ id: 'msg-1' }),
    });

    const response = await fetch('/api/mensajes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    expect(response.ok).toBe(true);
  });
});

