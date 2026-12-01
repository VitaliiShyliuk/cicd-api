import { ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { getConnectionToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import { ConnectionStates } from 'mongoose';
import { HealthController } from './health.controller';

describe('HealthController', () => {
  const connection = { readyState: ConnectionStates.connected };

  async function createController(): Promise<HealthController> {
    const moduleRef = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        { provide: getConnectionToken(), useValue: connection },
        { provide: ConfigService, useValue: { get: () => 'testing' } },
      ],
    }).compile();

    return moduleRef.get(HealthController);
  }

  it('returns ok when Mongo is connected', async () => {
    connection.readyState = ConnectionStates.connected;
    const controller = await createController();

    expect(controller.check()).toEqual({ status: 'ok', env: 'testing', db: 'connected' });
  });

  it('throws 503 when Mongo is disconnected', async () => {
    connection.readyState = ConnectionStates.disconnected;
    const controller = await createController();

    expect(() => controller.check()).toThrow(ServiceUnavailableException);
  });
});
