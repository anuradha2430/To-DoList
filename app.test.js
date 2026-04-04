const fs = require('fs');

beforeEach(() => {
    fs.writeFileSync('./tasks.json', '[]');
});
const request = require('supertest');
const app = require('./server');

test('Health check', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toBe(200);
});

test('Add task', async () => {
    const res = await request(app)
        .post('/add')
        .send({ task: 'Study DevOps' });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
});

test('Invalid task', async () => {
    const res = await request(app)
        .post('/add')
        .send({});

    expect(res.statusCode).toBe(400);
});
