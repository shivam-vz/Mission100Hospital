import request from 'supertest';
import app from '../server'; // Assuming app is exported from server.ts
import { User, OTPCode, RefreshToken } from '../models';
import mongoose from 'mongoose';

describe('Auth Endpoints', () => {
  beforeAll(async () => {
    // Connect to test database if needed
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    await User.deleteMany({});
    await OTPCode.deleteMany({});
    await RefreshToken.deleteMany({});
  });

  describe('POST /api/auth/register', () => {
    it('should register a new user successfully', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'test@example.com',
          password: 'Password123!',
          firstName: 'Test',
          lastName: 'User'
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user.email).toBe('test@example.com');
      expect(res.body.data.accessToken).toBeDefined();
    });

    it('should fail if email already exists', async () => {
      await User.create({ email: 'test@example.com', passwordHash: 'hash', role: 'PATIENT', profile: { firstName: 'A', lastName: 'B' }});
      
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'test@example.com',
          password: 'Password123!',
          firstName: 'Test',
          lastName: 'User'
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await request(app)
        .post('/api/auth/register')
        .send({
          email: 'login@example.com',
          password: 'Password123!',
          firstName: 'Login',
          lastName: 'User'
        });
    });

    it('should login successfully with correct credentials', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'login@example.com',
          password: 'Password123!'
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.accessToken).toBeDefined();
      expect(res.body.data.refreshToken).toBeDefined();
    });

    it('should fail with incorrect password', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'login@example.com',
          password: 'WrongPassword!'
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });
  
  describe('OTP Flow', () => {
    it('should request OTP successfully', async () => {
      const res = await request(app)
        .post('/api/auth/otp/request')
        .send({ phone: '+1234567890' });
        
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.otp).toBeDefined(); // Only exposed in DEV
    });
    
    it('should verify OTP and return tokens', async () => {
      const reqRes = await request(app)
        .post('/api/auth/otp/request')
        .send({ phone: '+1234567890' });
        
      const otp = reqRes.body.otp;
      
      const res = await request(app)
        .post('/api/auth/otp/verify')
        .send({ phone: '+1234567890', otp });
        
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.accessToken).toBeDefined();
    });
  });
});
