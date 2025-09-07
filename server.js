const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// simple in-memory store
let todos = [];
let nextId = 1;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// REST API

// Get all todos
app.get('/api/todos', (req, res) => {
  res.json(todos);
});

// Create a todo
app.post('/api/todos', (req, res) => {
  const { title, description } = req.body;
  if (!title || typeof title !== 'string' || !title.trim()) {
    return res.status(400).json({ error: 'Title is required' });
  }
  const todo = {
    id: nextId++,
    title: title.trim(),
    description: description ? String(description).trim() : '',
    completed: false,
    createdAt: new Date().toISOString()
  };
  todos.push(todo);
  res.status(201).json(todo);
});

// Update a todo (replace properties)
app.put('/api/todos/:id', (req, res) => {
  const id = Number(req.params.id);
  const { title, description, completed } = req.body;
  const idx = todos.findIndex(t => t.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });

  if (title && typeof title === 'string') todos[idx].title = title.trim();
  if (typeof description !== 'undefined') todos[idx].description = String(description).trim();
  if (typeof completed === 'boolean') todos[idx].completed = completed;

  todos[idx].updatedAt = new Date().toISOString();
  res.json(todos[idx]);
});

// Toggle completed
app.patch('/api/todos/:id/toggle', (req, res) => {
  const id = Number(req.params.id);
  const todo = todos.find(t => t.id === id);
  if (!todo) return res.status(404).json({ error: 'Not found' });
  todo.completed = !todo.completed;
  todo.updatedAt = new Date().toISOString();
  res.json(todo);
});

// Delete
app.delete('/api/todos/:id', (req, res) => {
  const id = Number(req.params.id);
  const idx = todos.findIndex(t => t.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  const removed = todos.splice(idx, 1)[0];
  res.json({ success: true, todo: removed });
});

// Fallback — serve index.html (for SPA behavior if needed)
app.get(/.*/, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
  });
  

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
