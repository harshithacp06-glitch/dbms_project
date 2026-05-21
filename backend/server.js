const express = require('express');
const cors = require('cors');
const pool = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Read tasks
app.get('/tasks', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT
        Task_ID AS id,
        User_ID AS userId,
        Task_Title AS title,
        Task_Description AS description,
        Due_Date AS dueDate,
        Status AS status
      FROM tasks`
    );
    return res.json(rows);
  } catch (error) {
    console.error('SQL error in GET /tasks:', error);
    return res.status(500).json({ error: 'Database error' });
  }
});

// Create task
app.post('/tasks', async (req, res) => {
  const { title, description = '', dueDate = null, status = 'Pending' } = req.body;
  if (!title) {
    return res.status(400).json({ error: 'Title is required' });
  }

  try {
    const [result] = await pool.execute(
      'INSERT INTO tasks (User_ID, Task_Title, Task_Description, Due_Date, Status) VALUES (?, ?, ?, ?, ?)',
      [1, title, description, dueDate, status]
    );

    return res.json({
      id: result.insertId,
      userId: 1,
      title,
      description,
      dueDate,
      status,
    });
  } catch (error) {
    console.error('SQL error in POST /tasks:', error);
    return res.status(500).json({ error: 'Database error' });
  }
});

// Update task
app.put('/tasks/:id', async (req, res) => {
  const { id } = req.params;
  const { title, description = '', dueDate = null, status = 'Pending' } = req.body;

  if (!title) {
    return res.status(400).json({ error: 'Title is required' });
  }

  try {
    const [result] = await pool.execute(
      'UPDATE tasks SET Task_Title = ?, Task_Description = ?, Due_Date = ?, Status = ? WHERE Task_ID = ?',
      [title, description, dueDate, status, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    return res.json({ id: Number(id), title, description, dueDate, status });
  } catch (error) {
    console.error('SQL error in PUT /tasks/:id:', error);
    return res.status(500).json({ error: 'Database error' });
  }
});

// Delete task
app.delete('/tasks/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const [result] = await pool.execute('DELETE FROM tasks WHERE Task_ID = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    return res.json({ success: true });
  } catch (error) {
    console.error('SQL error in DELETE /tasks/:id:', error);
    return res.status(500).json({ error: 'Database error' });
  }
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
