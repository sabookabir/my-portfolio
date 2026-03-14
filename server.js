const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ──
app.use(cors());
app.use(express.json());
app.use(express.static('.'));  // serves your HTML/CSS/JS files

// ── MySQL Connection ──
const db = mysql.createConnection({
  host:     process.env.DB_HOST,
  user:     process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});

db.connect((err) => {
  if (err) {
    console.error('❌ MySQL connection failed:', err.message);
    return;
  }
  console.log('✅ Connected to MySQL database!');

  // Auto-create the messages table if it doesn't exist
  const createTable = `
    CREATE TABLE IF NOT EXISTS messages (
      id         INT AUTO_INCREMENT PRIMARY KEY,
      name       VARCHAR(100)  NOT NULL,
      email      VARCHAR(100)  NOT NULL,
      message    TEXT          NOT NULL,
      created_at TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
    )
  `;
  db.query(createTable, (err) => {
    if (err) console.error('❌ Table creation failed:', err.message);
    else console.log('✅ Messages table ready!');
  });
});

// ── POST /api/contact — Save form submission ──
app.post('/api/contact', (req, res) => {
  const { name, email, message } = req.body;

  // Basic validation
  if (!name || !email || !message) {
    return res.status(400).json({ success: false, error: 'All fields are required.' });
  }

  const sql = 'INSERT INTO messages (name, email, message) VALUES (?, ?, ?)';
  db.query(sql, [name, email, message], (err, result) => {
    if (err) {
      console.error('❌ DB insert error:', err.message);
      return res.status(500).json({ success: false, error: 'Database error.' });
    }
    console.log(`📩 New message from ${name} (${email})`);
    res.status(200).json({ success: true, message: 'Message saved successfully!' });
  });
});

// ── GET /api/messages — View all messages (optional) ──
app.get('/api/messages', (req, res) => {
  db.query('SELECT * FROM messages ORDER BY created_at DESC', (err, results) => {
    if (err) return res.status(500).json({ success: false, error: 'Database error.' });
    res.json({ success: true, data: results });
  });
});

// ── Start Server ──
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
