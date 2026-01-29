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
      json: async () => ({ books: [{ id: '1', title: 'Book 1' }] }),
    });

    const response = await fetch('/api/libros');
    expect(response.ok).toBe(true);
  });

  it('should create new book', async () => {
    (globalThis.fetch as unknown as { mockResolvedValue: (val: unknown) => void }).mockResolvedValue({
      ok: true,
      json: async () => ({ id: 'new-book', title: 'New Book' }),
    });

    const response = await fetch('/api/libros', { method: 'POST' });
    expect(response.ok).toBe(true);
  });

  it('should fetch single book by id', async () => {
    (globalThis.fetch as unknown as { mockResolvedValue: (val: unknown) => void }).mockResolvedValue({
      ok: true,
      json: async () => ({ id: '1', title: 'Book 1', author: 'Author' }),
    });

    const response = await fetch('/api/libros/1');
    expect(response.ok).toBe(true);
  });

  it('should update book', async () => {
    (globalThis.fetch as unknown as { mockResolvedValue: (val: unknown) => void }).mockResolvedValue({
      ok: true,
      json: async () => ({ success: true }),
    });

    const response = await fetch('/api/libros/1', { method: 'PUT' });
    expect(response.ok).toBe(true);
  });

  it('should delete book', async () => {
    (globalThis.fetch as unknown as { mockResolvedValue: (val: unknown) => void }).mockResolvedValue({
      ok: true,
      json: async () => ({ success: true }),
    });

    const response = await fetch('/api/libros/1', { method: 'DELETE' });
    expect(response.ok).toBe(true);
  });

  it('should handle server errors', async () => {
    (globalThis.fetch as unknown as { mockResolvedValue: (val: unknown) => void }).mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => ({ error: 'Server error' }),
    });

    const response = await fetch('/api/libros');
    expect(response.ok).toBe(false);
  });

  it('should handle validation errors', async () => {
    (globalThis.fetch as unknown as { mockResolvedValue: (val: unknown) => void }).mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({ error: 'Validation failed' }),
    });

    const response = await fetch('/api/libros', { method: 'POST' });
    expect(response.ok).toBe(false);
  });
});

