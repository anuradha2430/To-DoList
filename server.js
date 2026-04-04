const express = require('express');
const fs = require('fs');

const app = express();   // ✅ MUST be at top
const PORT = 3000;

app.use(express.json());
app.use(express.static('.'));

// File path
const FILE = './tasks.json';
let tasks = [];

// 🔄 Load tasks from file
const loadTasks = () => {
    if (fs.existsSync(FILE)) {
        try {
            tasks = JSON.parse(fs.readFileSync(FILE, 'utf8'));
        } catch (err) {
            tasks = [];
        }
    } else {
        tasks = [];
    }
};

// ➕ Add Task
app.post('/add', (req, res) => {

    loadTasks(); // ✅ always reload latest data

    let { task } = req.body;

    if (!task) {
        return res.status(400).json({ success: false, message: 'Task required' });
    }

    task = task.trim().toLowerCase();

    // ❌ Reject empty or numbers
    if (task === '' || !isNaN(Number(task))) {
        return res.status(400).json({ success: false, message: 'Only valid text tasks allowed' });
    }

    // ❌ Prevent duplicate
    if (tasks.some(t => t.task.toLowerCase() === task)) {
        return res.status(400).json({ success: false, message: 'Task already exists' });
    }

    tasks.push({ task });

    fs.writeFileSync(FILE, JSON.stringify(tasks, null, 2));

    res.json({ success: true, message: 'Task added successfully' });
});

// 📋 Get Tasks
app.get('/tasks', (req, res) => {
    loadTasks();
    res.json(tasks);
});

// ❌ Delete Task
app.delete('/delete/:index', (req, res) => {

    loadTasks();

    const index = parseInt(req.params.index);

    if (isNaN(index) || index < 0 || index >= tasks.length) {
        return res.status(400).json({ success: false, message: 'Invalid index' });
    }

    tasks.splice(index, 1);

    fs.writeFileSync(FILE, JSON.stringify(tasks, null, 2));

    res.json({ success: true, message: 'Task deleted' });
});

// ❤️ Health Check
app.get('/health', (req, res) => {
    res.json({ status: 'OK' });
});

// 🚀 Start server (avoid in test)
if (process.env.NODE_ENV !== 'test') {
    app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
    });
}

module.exports = app;