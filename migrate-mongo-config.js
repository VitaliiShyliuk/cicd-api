// migrate-mongo configuration.
// The same code runs migrations on every environment: only MONGO_URI changes
// (Jenkins injects it for testing / production, locally it comes from .env).
require('dotenv').config();

if (!process.env.MONGO_URI) {
  throw new Error('MONGO_URI is not set: cannot run migrations');
}

module.exports = {
  mongodb: {
    url: process.env.MONGO_URI,
    // Database name is taken from MONGO_URI (e.g. mongodb://host:27017/cicd-api).
    // Set MONGO_DB_NAME only if the URI has no database part.
    databaseName: process.env.MONGO_DB_NAME || undefined,
    options: {},
  },
  migrationsDir: 'migrations',
  changelogCollectionName: 'changelog',
  lockCollectionName: 'changelog_lock',
  lockTtl: 0,
  migrationFileExtension: '.js',
  useFileHash: false,
  moduleSystem: 'commonjs',
};
