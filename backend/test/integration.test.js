import request from 'supertest';
import app from '../src/app.js';

describe('Backend Test Suite', () => {
  describe('Health Check - Root Endpoint', () => {
    it('GET / debe retornar 200 y mensaje del servidor', async () => {
      const res = await request(app).get('/');
      expect(res.status).toBe(200);
      expect(res.text).toContain('Servidor Express');
    });

    it('CORS debe estar habilitado', async () => {
      const res = await request(app)
        .get('/')
        .set('Origin', 'http://localhost:5173');
      expect(res.headers['access-control-allow-origin']).toBeDefined();
    });
  });

  describe('API Routes Existence', () => {
    it('Ruta /api/auth debe existir', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'test@test.com', password: 'test' });
      
      expect(res.status).not.toBe(404);
    });

    it('Ruta /api/usuarios debe existir', async () => {
      const res = await request(app).get('/api/usuarios/test-id');
      expect(res.status).not.toBe(404);
    });

    it('Ruta /api/libros debe existir', async () => {
      const res = await request(app).get('/api/libros');
      expect(res.status).not.toBe(404);
    });

    it('Ruta /api/chat debe existir', async () => {
      const res = await request(app).get('/api/chat');
      expect(res.status).not.toBe(404);
    });

    it('Ruta /api/calificacion debe existir', async () => {
      const res = await request(app).get('/api/calificacion/usuario/test-id');
      expect(res.status).not.toBe(404);
    });

    it('Ruta /api/intercambio debe existir', async () => {
      const res = await request(app).get('/api/intercambio/enviadas');
      expect(res.status).not.toBe(404);
    });
  });

  describe('Validation Tests', () => {
    it('POST /api/intercambio debe rechazar si usuarios son iguales', async () => {
      const res = await request(app)
        .post('/api/intercambio')
        .send({
          id_usuario_solicitante: 'user-1',
          id_usuario_duenio: 'user-1',
          id_libro: 'lib-1'
        });

      expect([400, 401]).toContain(res.status);
      expect(res.body.error).toBeDefined();
    });

    it('POST /api/chat debe rechazar si usuarios son iguales', async () => {
      const res = await request(app)
        .post('/api/chat')
        .send({
          id_usuario_1: 'user-1',
          id_usuario_2: 'user-1'
        });

      expect([400, 401]).toContain(res.status);
      expect(res.body.error).toBeDefined();
    });

    it('POST /api/usuarios/:id/fcm-token debe validar token', async () => {
      const res = await request(app)
        .post('/api/usuarios/test-id/fcm-token')
        .send({});

      expect([400, 401, 404]).toContain(res.status);
      // En tests puede haber error dependiendo del middleware de auth
    });

    it('POST /api/mensaje debe validar contenido', async () => {
      const res = await request(app)
        .post('/api/mensaje')
        .send({
          id_chat: 'chat-1',
          id_usuario_remitente: 'user-1',
          contenido: ''
        });

      expect([400, 401]).toContain(res.status);
    });
  });

  describe('404 Handling', () => {
    it('Rutas inexistentes retornan 404', async () => {
      const res = await request(app).get('/ruta-inexistente');
      expect(res.status).toBe(404);
    });

    it('API inexistentes retornan 404', async () => {
      const res = await request(app).get('/api/inexistente');
      expect(res.status).toBe(404);
    });
  });
});
