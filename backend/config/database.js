const { Pool } = require('pg');
require('dotenv').config();

const config = {
  development: {
    connectionString: process.env.DATABASE_URL,
    ssl: false,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
  },
  production: {
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
  },
  test: {
    connectionString: process.env.TEST_DATABASE_URL || process.env.DATABASE_URL,
    ssl: false,
    max: 5,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
  }
};

const environment = process.env.NODE_ENV || 'development';
const poolConfig = config[environment];

const pool = new Pool(poolConfig);

// Event listeners for connection pool
pool.on('connect', () => {
  console.log('✅ New client connected to database');
});

pool.on('error', (err, client) => {
  console.error('❌ Database connection error:', err);
});

pool.on('remove', () => {
  console.log('ℹ️ Client removed from connection pool');
});

// Test connection function
const testConnection = async () => {
  try {
    const client = await pool.connect();
    const result = await client.query('SELECT NOW()');
    console.log('✅ Database connection test successful:', result.rows[0].now);
    client.release();
    return true;
  } catch (error) {
    console.error('❌ Database connection test failed:', error.message);
    return false;
  }
};

// Graceful shutdown
const gracefulShutdown = () => {
  console.log('🔄 Closing database connections...');
  pool.end(() => {
    console.log('✅ Database connections closed');
    process.exit(0);
  });
};

process.on('SIGINT', gracefulShutdown);
process.on('SIGTERM', gracefulShutdown);

module.exports = {
  pool,
  testConnection,
  query: (text, params) => pool.query(text, params),
  getClient: () => pool.connect(),
};