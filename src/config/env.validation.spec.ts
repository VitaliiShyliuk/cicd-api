import { NodeEnv, validateEnv } from './env.validation';

describe('validateEnv', () => {
  it('accepts a valid config and converts PORT to a number', () => {
    const env = validateEnv({
      PORT: '3000',
      NODE_ENV: 'testing',
      MONGO_URI: 'mongodb://localhost:27017/cicd-api',
    });

    expect(env.PORT).toBe(3000);
    expect(env.NODE_ENV).toBe(NodeEnv.Testing);
  });

  it('throws when MONGO_URI is missing', () => {
    expect(() => validateEnv({ PORT: '3000', NODE_ENV: 'production' })).toThrow(/MONGO_URI/);
  });

  it('throws on unknown NODE_ENV', () => {
    expect(() =>
      validateEnv({ PORT: '3000', NODE_ENV: 'staging', MONGO_URI: 'mongodb://x/db' }),
    ).toThrow(/NODE_ENV/);
  });
});
