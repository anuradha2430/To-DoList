const express = require('express');
const fs = require('fs');
const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static('.'));

const FILE = './tasks.json';
let tasks = [];

// Load tasks
if (fs.existsSync(FILE)) {
    tasks = JSON.parse(fs.readFileSync(FILE));
}

// Add task
app.post('/add', (req, res) => {
    let { task } = req.body;

    if (!task) {
        return res.status(400).json({ success: false, message: 'Task required' });
    }

    task = task.trim().toLowerCase();

    // ❌ Reject numbers only
    if (!isNaN(task)) {
        return res.status(400).json({ success: false, message: 'Only text tasks allowed' });
    }

    // ❌ Reject duplicate
    if (tasks.some(t => t.task.toLowerCase() === task)) {
        return res.status(400).json({ success: false, message: 'Task already exists' });
    }

    tasks.push({ task });

    fs.writeFileSync(FILE, JSON.stringify(tasks, null, 2));

    res.json({ success: true, message: 'Task added successfully' });
});

// Get tasks
app.get('/tasks', (req, res) => {
    res.json(tasks);
});

// Delete task
app.delete('/delete/:index', (req, res) => {
    const index = req.params.index;

    if (index < 0 || index >= tasks.length) {
        return res.status(400).json({ success: false, message: 'Invalid index' });
    }

    tasks.splice(index, 1);

    fs.writeFileSync(FILE, JSON.stringify(tasks, null, 2));

    res.json({ success: true, message: 'Task deleted' });
});

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'OK' });
});

if (process.env.NODE_ENV !== 'test') {
    app.listen(PORT, () => console.log(`Server running on ${PORT}`));
}

module.exports = app;