const pool = require('./db');

(async () => {
    try {
        const [rows] = await pool.query('SELECT 1 + 1 AS result');
        console.log('DB connected! Result:', rows[0].result);
    } catch (err) {
        console.error('DB connection failed:', err);
    }
})();