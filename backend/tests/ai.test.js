const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
jest.mock('axios', () => ({ post: jest.fn() }));
const axios = require('axios');
const app = require('../src/app');
const User = require('../src/models/User');
const jwt = require('jsonwebtoken');
let mongo, token;
process.env.JWT_SECRET = 'test-secret-at-least-32-characters';
beforeAll(async () => { mongo = await MongoMemoryServer.create(); await mongoose.connect(mongo.getUri()); });
beforeEach(async () => {
  await User.deleteMany({});
  const user = await User.create({ name:'Test', email:'ai@example.com', password:'hashed-password' });
  token = jwt.sign({ id:user._id }, process.env.JWT_SECRET);
});
afterAll(async () => { await mongoose.disconnect(); await mongo.stop(); });
test('returns grounded AI response from mocked service', async () => {
  axios.post.mockResolvedValue({ data:{ answer:'The handbook says submit ID proof.', sources:['handbook.pdf'] } });
  const res = await request(app).post('/api/ai/chat').set('Authorization', `Bearer ${token}`).send({ question:'What should I submit?' });
  expect(res.status).toBe(200);
  expect(res.body.sources).toContain('handbook.pdf');
});
test('handles unavailable AI service', async () => {
  axios.post.mockRejectedValue(new Error('offline'));
  const res = await request(app).post('/api/ai/chat').set('Authorization', `Bearer ${token}`).send({ question:'What is the policy?' });
  expect(res.status).toBe(503);
});
test('protects AI route without token', async () => {
  const res = await request(app).post('/api/ai/chat').send({ question:'Hello' });
  expect(res.status).toBe(401);
});
