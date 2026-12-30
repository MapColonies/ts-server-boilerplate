import { jsLogger } from '@map-colonies/js-logger';
import { describe, beforeEach, it, expect, beforeAll } from 'vitest';
import { trace } from '@opentelemetry/api';
import httpStatusCodes from 'http-status-codes';
import { createRequestSender, type RequestSender } from '@map-colonies/openapi-supertest';
import type { paths, operations } from '@openapi';
import { getApp } from '@src/app';
import { SERVICES } from '@common/constants';
import { initConfig } from '@src/common/config';

describe('resourceName', function () {
  let requestSender: RequestSender<paths, operations>;

  beforeAll(async function () {
    await initConfig(true);
  });

  beforeEach(async function () {
    const [app] = await getApp({
      override: [
        { token: SERVICES.LOGGER, provider: { useValue: await jsLogger({ enabled: false }) } },
        { token: SERVICES.TRACER, provider: { useValue: trace.getTracer('testTracer') } },
      ],
      useChild: true,
    });
    requestSender = await createRequestSender<paths, operations>('openapi3.yaml', app);
  });

  describe('Happy Path', function () {
    it('should return 200 status code and the resource', async function () {
      const response = await requestSender.getResourceName();

      expect(response.status).toBe(httpStatusCodes.OK);

      const resource = response.body as paths['/resourceName']['get']['responses'][200]['content']['application/json'];

      expect(response).toSatisfyApiSpec();
      expect(resource.id).toBe(1);
      expect(resource.name).toBe('ronin');
      expect(resource.description).toBe('can you do a logistics run?');
    });

    it('should return 200 status code and create the resource', async function () {
      const response = await requestSender.createResource({
        requestBody: {
          description: 'aaa',
          id: 1,
          name: 'aaa',
        },
      });

      expect(response).toSatisfyApiSpec();
      expect(response.status).toBe(httpStatusCodes.CREATED);
    });
  });

  describe('Bad Path', function () {
    it.each([
      ['above', Number.MAX_SAFE_INTEGER + 1],
      ['below', Number.MIN_SAFE_INTEGER - 1],
    ])('should return 400 status code when the id is %s the safe integer range', async function (_, id) {
      const response = await requestSender.createResource({
        requestBody: {
          description: 'aaa',
          id,
          name: 'aaa',
        },
      });

      expect(response).toSatisfyApiSpec();
      expect(response.status).toBe(httpStatusCodes.BAD_REQUEST);
      expect(response.body).toHaveProperty('message', expect.stringContaining('request/body/id must be'));
    });
  });

  describe('Sad Path', function () {
    // All requests with status code 4XX-5XX
    it('should in theory test 500 status code', function () {
      expect(true).toBe(true);
    });
  });
});
