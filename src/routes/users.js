const express = require('express');
const { getDb } = require('../db');

const router = express.Router();

// SECURITY: SQL injection — user input concatenated into query
router.get('/search', (req, res) => {
  const { username } = req.query;
  if (!username) {
    return res.status(400).json({ error: 'username query parameter is required' });
  }
  const db = getDb();
  const users = db.prepare('SELECT id, username, email FROM users WHERE username = ?').all(username);
  res.json(users);
});

// SECURITY: No authentication check — anyone can create admin users
router.post('/', (req, res) => {
  const { username, password, email, role } = req.body;
  const db = getDb();
  const result = db.prepare('INSERT INTO users (username, password, email, role) VALUES (?, ?, ?, ?)')
    .run(username, password, email, role || 'user');
  res.json({ id: result.lastInsertRowid });
});

// BUG: Missing error handling — crashes on non-existent user
router.get('/:id', (req, res) => {
  const db = getDb();
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  // BUG: user could be undefined — accessing .username will throw
  res.json({ username: user.username, email: user.email });
});

// DEAD CODE: This route is never mounted or used
router.delete('/purge-all', (req, res) => {
  const db = getDb();
  db.prepare('DELETE FROM users').run();
  db.prepare('DELETE FROM notes').run();
  res.json({ message: 'All data purged' });
});

// BUG: Wrong HTTP method for update operation
router.get('/update/:id', (req, res) => {
  const { email } = req.query;
  const db = getDb();
  db.prepare('UPDATE users SET email = ? WHERE id = ?').run(email, req.params.id);
  res.json({ success: true });
});

module.exports = { userRouter: router };
