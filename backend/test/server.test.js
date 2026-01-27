/* eslint jest/globals: "off" */
import request from 'supertest';
import app from '../src/app.js';

describe('Servidor Express - Health Check', () => {
  it('Debe responder en la ruta raíz', async () => {
    const res = await request(app).get('/');
    expect(res.statusCode).toBe(200);
    expect(res.text).toContain('Servidor Express');
  });

  it('Debe tener CORS habilitado', async () => {
    const res = await request(app).get('/');
    expect(res.headers['access-control-allow-origin']).toBe('*');
  });
});
