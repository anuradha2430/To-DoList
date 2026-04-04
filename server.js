const loadTasks = () => {
    if (fs.existsSync(FILE)) {
        tasks = JSON.parse(fs.readFileSync(FILE));
    } else {
        tasks = [];
    }
};

app.post('/add', (req, res) => {

    loadTasks();

    let { task } = req.body;

    if (!task) {
        return res.status(400).json({ success: false, message: 'Task required' });
    }

    task = task.trim().toLowerCase();

    if (!isNaN(Number(task))) {
        return res.status(400).json({ success: false, message: 'Only text tasks allowed' });
    }

    if (tasks.some(t => t.task.toLowerCase() === task)) {
        return res.status(400).json({ success: false, message: 'Task already exists' });
    }

    tasks.push({ task });

    fs.writeFileSync(FILE, JSON.stringify(tasks, null, 2));

    res.json({ success: true, message: 'Task added successfully' });
});