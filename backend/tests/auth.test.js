const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
let mongo;
process.env.JWT_SECRET = 'test-secret-at-least-32-characters';
const app = require('../src/app');
beforeAll(async () => { mongo = await MongoMemoryServer.create(); await mongoose.connect(mongo.getUri()); });
afterAll(async () => { await mongoose.disconnect(); await mongo.stop(); });
afterEach(async () => { await mongoose.connection.db.dropDatabase(); });
describe('Authentication API', () => {
  test('registers an employee and hashes password', async () => {
    const res = await request(app).post('/api/auth/register').send({ name:'Test User', email:'test@example.com', password:'password123' });
    expect(res.status).toBe(201);
    expect(res.body.email).toBe('test@example.com');
    const user = await require('../src/models/User').findOne({ email:'test@example.com' }).select('+password');
    expect(user.password).not.toBe('password123');
  });
  test('rejects invalid registration input', async () => {
    const res = await request(app).post('/api/auth/register').send({ name:'X', email:'bad', password:'123' });
    expect(res.status).toBe(400);
  });
});
