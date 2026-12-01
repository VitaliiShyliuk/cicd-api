import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectConnection } from '@nestjs/mongoose';
import { ApiOkResponse, ApiServiceUnavailableResponse, ApiTags } from '@nestjs/swagger';
import { Connection, ConnectionStates } from 'mongoose';
import { EnvironmentVariables } from '../config/env.validation';

export interface HealthResponse {
  status: 'ok' | 'error';
  env: string;
  db: string;
}

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(
    @InjectConnection() private readonly connection: Connection,
    private readonly config: ConfigService<EnvironmentVariables, true>,
  ) {}

  /**
   * Smoke-test endpoint for Jenkins: 200 when DB is connected, 503 otherwise,
   * so `curl -f` fails the pipeline if the deploy is broken.
   */
  @Get()
  @ApiOkResponse({ description: 'Service and DB are up' })
  @ApiServiceUnavailableResponse({ description: 'DB is not connected' })
  check(): HealthResponse {
    const state = this.connection.readyState;
    const db = ConnectionStates[state] ?? 'unknown';
    const env = this.config.get('NODE_ENV', { infer: true });

    if (state !== ConnectionStates.connected) {
      throw new ServiceUnavailableException({ status: 'error', env, db });
    }

    return { status: 'ok', env, db };
  }
}
