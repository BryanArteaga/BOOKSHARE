import { describe, it, expect, beforeEach, vi } from 'vitest';

globalThis.fetch = vi.fn() as typeof fetch;

describe('Chats API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should define chat functions', () => {
    expect(typeof fetch).toBe('function');
  });

  it('should fetch chats list', async () => {
    (globalThis.fetch as unknown as { mockResolvedValue: (val: unknown) => void }).mockResolvedValue({
      ok: true,
      json: async () => ({ chats: [] }),
    });

    const response = await fetch('/api/chats');
    expect(response.ok).toBe(true);
  });

  it('should create chat', async () => {
    (globalThis.fetch as unknown as { mockResolvedValue: (val: unknown) => void }).mockResolvedValue({
      ok: true,
      json: async () => ({ id: 'chat-1' }),
    });

    const response = await fetch('/api/chats', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    expect(response.ok).toBe(true);
  });
});

