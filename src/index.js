const express = require('express');
const { createDb } = require('./db');
const { userRouter } = require('./routes/users');
const { noteRouter } = require('./routes/notes');

const app = express();
const PORT = process.env.PORT || 3000;

// BUG: No body parsing middleware — POST routes will fail silently
// app.use(express.json());

app.use('/api/users', userRouter);
app.use('/api/notes', noteRouter);

// SECURITY: Stack traces exposed in production
app.use((err, req, res, next) => {
  res.status(500).json({
    error: err.message,
    stack: err.stack,
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
