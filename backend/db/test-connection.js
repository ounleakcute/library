
const path = require('path');
const dotenv = require('dotenv');
const { Pool } = require('pg');

// Load .env from backend folder
dotenv.config({
  path: path.resolve(__dirname, '..', '.env')
});

// Connect to Supabase PostgreSQL
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

// Check database connection errors
pool.on('error', (err) => {
  console.error('Database connection error:', err.message);
});

module.exports = pool;
