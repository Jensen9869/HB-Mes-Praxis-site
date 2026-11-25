import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  createTestApp,
  resetAllTables,
  type TestApp,
} from '../helpers/test-app.js';

const ADMIN_KEY =
  process.env.ADMIN_API_KEY ?? 'bm-teamhub-dev-admin-key-change-me';

// 1x1 transparent PNG.
const PNG_BYTES = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  'base64',
);

describe('Media API', () => {
  let t: TestApp;

  beforeAll(async () => {
    t = await createTestApp();
    await resetAllTables(t.handle);
  });

  afterAll(async () => {
    await t.handle.sqlite.close();
  });

  it('POST /api/v1/media requires authentication', async () => {
    const res = await request(t.app)
      .post('/api/v1/media')
      .attach('file', PNG_BYTES, {
        filename: 'test.png',
        contentType: 'image/png',
      })
      .expect(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('POST /api/v1/media uploads an image and returns a URL', async () => {
    const res = await request(t.app)
      .post('/api/v1/media')
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .attach('file', PNG_BYTES, {
        filename: 'avatar.png',
        contentType: 'image/png',
      })
      .expect(201);
    expect(res.body.data.mimeType).toBe('image/png');
    expect(res.body.data.url).toMatch(/\/uploads\//);
  });

  it('POST /api/v1/media rejects non-image files', async () => {
    const res = await request(t.app)
      .post('/api/v1/media')
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .attach('file', Buffer.from('#!/usr/bin/env node\n'), {
        filename: 'script.js',
        contentType: 'text/javascript',
      })
      .expect(415);
    expect(res.body.error.code).toBe('UNSUPPORTED_MEDIA_TYPE');
  });

  it('GET /api/v1/media lists uploaded media (admin)', async () => {
    const res = await request(t.app)
      .get('/api/v1/media')
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .expect(200);
    expect(res.body.data).toHaveLength(1);
  });

  it('DELETE /api/v1/media/:id removes a media record', async () => {
    const created = await request(t.app)
      .post('/api/v1/media')
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .attach('file', PNG_BYTES, {
        filename: 'delete-me.png',
        contentType: 'image/png',
      })
      .expect(201);

    const res = await request(t.app)
      .delete(`/api/v1/media/${created.body.data.id}`)
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .expect(200);
    expect(res.body.data.deleted).toBe(true);
  });
});