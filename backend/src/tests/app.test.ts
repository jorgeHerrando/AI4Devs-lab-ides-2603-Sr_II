import request from 'supertest';
import { createApp } from '../app';

describe('GET /', () => {
  const app = createApp({ corsOrigins: ['http://localhost:3000'] });

  it('responds with Hola LTI!', async () => {
    const response = await request(app).get('/');
    expect(response.statusCode).toBe(200);
    expect(response.text).toBe('Hola LTI!');
  });

  it('returns CORS header for allowed origins', async () => {
    const response = await request(app)
      .get('/')
      .set('Origin', 'http://localhost:3000');

    expect(response.statusCode).toBe(200);
    expect(response.headers['access-control-allow-origin']).toBe(
      'http://localhost:3000',
    );
  });

  it('rejects non-allowed CORS origin', async () => {
    const response = await request(app)
      .get('/')
      .set('Origin', 'http://malicious.local');

    expect(response.statusCode).toBe(403);
    expect(response.body.error.code).toBe('CORS_FORBIDDEN');
  });
});
