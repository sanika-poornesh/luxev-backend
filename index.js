const express = require('express');
const { Pool } = require('pg');

const app = express();
app.use(express.json());

// PostgreSQL connection pool
const pool = new Pool({
  host: 'localhost',
  port: 5432,
  user: 'luxev',
  password: '1234',
  database: 'luxevdb',
});

// Health check route
app.get('/', (req, res) => {
  res.send('LUXEV backend is running');
});

// GET /vehicles - list active vehicles
app.get('/vehicles', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name, model_code, price, range_km, max_speed_kmph FROM vehicles WHERE is_active = TRUE'
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Error in /vehicles:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /contact - save contact form
app.post('/contact', async (req, res) => {
  const { name, email, phone, subject, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ error: 'name, email, message are required' });
  }

  try {
    await pool.query(
      `INSERT INTO contact_messages (name, email, phone, subject, message)
       VALUES ($1, $2, $3, $4, $5)`,
      [name, email, phone || null, subject || null, message]
    );
    res.json({ status: 'ok' });
  } catch (err) {
    console.error('Error in /contact:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`LUXEV backend running on http://localhost:${PORT}`);
});


