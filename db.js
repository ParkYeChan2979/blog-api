const { Pool } = require('pg');

const pool = new Pool ({
    user: 'bag-yechan',
    host: 'localhost',
    database: 'blog_api',
    port: 5432,
});
module.exports = pool;