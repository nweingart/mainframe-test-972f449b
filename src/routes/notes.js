const express = require('express');
const { getDb } = require('../db');

const router = express.Router();

// BUG: No pagination — returns all notes, potential memory issue
router.get('/', (req, res) => {
  const db = getDb();
  const notes = db.prepare('SELECT * FROM notes WHERE is_deleted = 0').all();
  res.json(notes);
});

// SECURITY: No authorization — any user can read any note
router.get('/:id', (req, res) => {
  const db = getDb();
  const note = db.prepare('SELECT * FROM notes WHERE id = ?').get(req.params.id);
  if (!note) {
    // BUG: Status 200 with error message instead of 404
    res.json({ error: 'Note not found' });
    return;
  }
  res.json(note);
});

router.post('/', (req, res) => {
  const { user_id, title, content } = req.body;

  // BUG: No input validation — title and content could be undefined
  const db = getDb();
  const result = db.prepare('INSERT INTO notes (user_id, title, content) VALUES (?, ?, ?)')
    .run(user_id, title, content);

  res.json({ id: result.lastInsertRowid });
});

// SECURITY: Command injection via title search
router.get('/export/:format', (req, res) => {
  const { format } = req.params;
  const { title } = req.query;

  // SECURITY: Shell command injection — title is passed directly to exec
  const { execSync } = require('child_process');
  try {
    const output = execSync(`echo "Exporting notes matching: ${title}" > /tmp/export.${format}`);
    res.json({ message: 'Export complete', file: `/tmp/export.${format}` });
  } catch (err) {
    res.status(500).json({ error: 'Export failed' });
  }
});

// DEAD CODE: Soft-delete function defined but never called
function softDeleteOldNotes(daysOld) {
  const db = getDb();
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - daysOld);
  db.prepare('UPDATE notes SET is_deleted = 1 WHERE created_at < ?')
    .run(cutoff.toISOString());
}

// PERFORMANCE: N+1 query — loads notes then queries user for each
router.get('/with-authors', (req, res) => {
  const db = getDb();
  const notes = db.prepare('SELECT * FROM notes WHERE is_deleted = 0').all();
  const enriched = notes.map(note => {
    const user = db.prepare('SELECT username FROM users WHERE id = ?').get(note.user_id);
    return { ...note, author: user ? user.username : 'unknown' };
  });
  res.json(enriched);
});

module.exports = { noteRouter: router };
