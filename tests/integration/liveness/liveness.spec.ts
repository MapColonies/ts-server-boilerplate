import { jsLogger } from '@map-colonies/js-logger';
import { describe, beforeEach, it, expect, beforeAll } from 'vitest';
import { trace } from '@opentelemetry/api';
import type { Application } from 'express';
import httpStatusCodes from 'http-status-codes';
import { agent } from 'supertest';
import { getApp } from '@src/app';
import { SERVICES } from '@src/common/constants';
import { initConfig } from '@src/common/config';

describe('liveness', function () {
  let app: Application;

  beforeAll(async function () {
    await initConfig(true);
  });

  beforeEach(async function () {
    [app] = await getApp({
      override: [
        { token: SERVICES.LOGGER, provider: { useValue: await jsLogger({ enabled: false }) } },
        { token: SERVICES.TRACER, provider: { useValue: trace.getTracer('testTracer') } },
      ],
      useChild: true,
    });
  });

  it.each(['/liveness', '/liveness?token=some-token', '/liveness/'])('should return 200 for GET %s', async function (path) {
    const response = await agent(app).get(path);

    expect(response.status).toBe(httpStatusCodes.OK);
    expect(response.body).toEqual({ status: 'ok' });
  });
});
