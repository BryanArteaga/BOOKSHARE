import request from 'supertest';
import app from '../src/app.js';

describe('Servidor Express', () => {
  it('Debe responder en la ruta raíz', async () => {
    const res = await request(app).get('/');
    expect(res.statusCode).toBe(200);
    expect(res.text).toContain('Servidor Express');
  });
});
