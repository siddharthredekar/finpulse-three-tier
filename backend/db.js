const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,

  ssl: {
    ca: fs.readFileSync(
      path.join(__dirname, 'certs', 'global-bundle.pem'),
      'utf8'
    ),
    rejectUnauthorized: true
  }
});

module.exports = pool;
