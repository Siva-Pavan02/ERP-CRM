import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import express from 'express';
import cors from 'cors';
import { env } from '../src/config/env';
import { errorMiddleware } from '../src/middlewares/error.middleware';
import authRoutes from '../src/modules/auth/auth.routes';

const app = express();
app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
app.use(express.json());
app.use('/api/v1/auth', authRoutes);
app.use(errorMiddleware);

const validCredentials = {
  email: 'admin@example.com',
  password: 'Admin@123',
};

const salesCredentials = {
  email: 'sales@example.com',
  password: 'Sales@123',
};

const warehouseCredentials = {
  email: 'warehouse@example.com',
  password: 'Warehouse@123',
};

const accountsCredentials = {
  email: 'accounts@example.com',
  password: 'Accounts@123',
};

let adminToken: string;
let salesToken: string;
let warehouseToken: string;
let accountsToken: string;

describe('Authentication & RBAC Tests', () => {
  beforeAll(async () => {
    const loginRes = await request(app).post('/api/v1/auth/login').send(validCredentials);
    adminToken = loginRes.body.data.token;

    const salesRes = await request(app).post('/api/v1/auth/login').send(salesCredentials);
    salesToken = salesRes.body.data.token;

    const warehouseRes = await request(app).post('/api/v1/auth/login').send(warehouseCredentials);
    warehouseToken = warehouseRes.body.data.token;

    const accountsRes = await request(app).post('/api/v1/auth/login').send(accountsCredentials);
    accountsToken = accountsRes.body.data.token;
  });

  describe('POST /api/v1/auth/login', () => {
    it('should login successfully with valid admin credentials', async () => {
      const res = await request(app).post('/api/v1/auth/login').send(validCredentials);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('user');
      expect(res.body.data).toHaveProperty('token');
      expect(res.body.data.user).toHaveProperty('id');
      expect(res.body.data.user).toHaveProperty('email', 'admin@example.com');
      expect(res.body.data.user).toHaveProperty('name', 'System Admin');
      expect(res.body.data.user).toHaveProperty('role', 'ADMIN');
      expect(res.body.data.user).not.toHaveProperty('passwordHash');
      expect(res.body.data.user).not.toHaveProperty('password');
    });

    it('should login successfully with valid sales credentials', async () => {
      const res = await request(app).post('/api/v1/auth/login').send(salesCredentials);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user.role).toBe('SALES');
    });

    it('should login successfully with valid warehouse credentials', async () => {
      const res = await request(app).post('/api/v1/auth/login').send(warehouseCredentials);

      expect(res.status).toBe(200);
      expect(res.body.data.user.role).toBe('WAREHOUSE');
    });

    it('should login successfully with valid accounts credentials', async () => {
      const res = await request(app).post('/api/v1/auth/login').send(accountsCredentials);

      expect(res.status).toBe(200);
      expect(res.body.data.user.role).toBe('ACCOUNTS');
    });

    it('should reject invalid email', async () => {
      const res = await request(app).post('/api/v1/auth/login').send({
        email: 'nonexistent@example.com',
        password: 'Admin@123',
      });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.error.message).toBe('Invalid credentials');
    });

    it('should reject invalid password', async () => {
      const res = await request(app).post('/api/v1/auth/login').send({
        email: 'admin@example.com',
        password: 'WrongPassword',
      });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.error.message).toBe('Invalid credentials');
    });

    it('should reject missing email field', async () => {
      const res = await request(app).post('/api/v1/auth/login').send({
        password: 'Admin@123',
      });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.error.message).toBe('Validation failed');
    });

    it('should reject missing password field', async () => {
      const res = await request(app).post('/api/v1/auth/login').send({
        email: 'admin@example.com',
      });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.error.message).toBe('Validation failed');
    });

    it('should reject empty email', async () => {
      const res = await request(app).post('/api/v1/auth/login').send({
        email: '',
        password: 'Admin@123',
      });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should reject invalid email format', async () => {
      const res = await request(app).post('/api/v1/auth/login').send({
        email: 'not-an-email',
        password: 'Admin@123',
      });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /api/v1/auth/me', () => {
    it('should return current user with valid token', async () => {
      const res = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('id');
      expect(res.body.data).toHaveProperty('email', 'admin@example.com');
      expect(res.body.data).toHaveProperty('name', 'System Admin');
      expect(res.body.data).toHaveProperty('role', 'ADMIN');
      expect(res.body.data).not.toHaveProperty('passwordHash');
    });

    it('should reject request without token', async () => {
      const res = await request(app).get('/api/v1/auth/me');

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.error.message).toBe('Missing or invalid Authorization header');
    });

    it('should reject request with invalid token', async () => {
      const res = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', 'Bearer invalid-token');

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.error.message).toBe('Invalid or expired token');
    });

    it('should reject request with malformed Authorization header', async () => {
      const res = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', 'InvalidHeader');

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should return correct user for sales role', async () => {
      const res = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${salesToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.role).toBe('SALES');
    });

    it('should return correct user for warehouse role', async () => {
      const res = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${warehouseToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.role).toBe('WAREHOUSE');
    });

    it('should return correct user for accounts role', async () => {
      const res = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${accountsToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.role).toBe('ACCOUNTS');
    });
  });

  describe('JWT Token', () => {
    it('should generate token with correct payload structure', async () => {
      const res = await request(app).post('/api/v1/auth/login').send(validCredentials);

      const token = res.body.data.token;
      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
      expect(token.split('.').length).toBe(3);
    });

    it('should not contain password or password hash in token', async () => {
      const res = await request(app).post('/api/v1/auth/login').send(validCredentials);

      const token = res.body.data.token;
      const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString());

      expect(payload).not.toHaveProperty('password');
      expect(payload).not.toHaveProperty('passwordHash');
      expect(payload).toHaveProperty('userId');
      expect(payload).toHaveProperty('email');
      expect(payload).toHaveProperty('role');
    });
  });

  describe('Role-Based Access Control', () => {
    const createTestRoute = async (allowedRoles: string[]) => {
      const testApp = express();
      testApp.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
      testApp.use(express.json());
      const { rbacMiddleware } = await import('../src/middlewares/rbac.middleware');
      const { authenticateMiddleware } = await import('../src/middlewares/authenticate.middleware');
      testApp.get('/test', authenticateMiddleware, rbacMiddleware(allowedRoles as any), (req, res) => {
        res.json({ success: true, role: req.user?.role });
      });
      testApp.use(errorMiddleware);
      return testApp;
    };

    it('should allow ADMIN role when ADMIN is allowed', async () => {
      const testApp = await createTestRoute(['ADMIN']);
      const res = await request(testApp).get('/test').set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('should reject SALES role when only ADMIN is allowed', async () => {
      const testApp = await createTestRoute(['ADMIN']);
      const res = await request(testApp).get('/test').set('Authorization', `Bearer ${salesToken}`);
      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });

    it('should allow SALES role when SALES is allowed', async () => {
      const testApp = await createTestRoute(['SALES']);
      const res = await request(testApp).get('/test').set('Authorization', `Bearer ${salesToken}`);
      expect(res.status).toBe(200);
    });

    it('should allow WAREHOUSE role when WAREHOUSE is allowed', async () => {
      const testApp = await createTestRoute(['WAREHOUSE']);
      const res = await request(testApp).get('/test').set('Authorization', `Bearer ${warehouseToken}`);
      expect(res.status).toBe(200);
    });

    it('should allow ACCOUNTS role when ACCOUNTS is allowed', async () => {
      const testApp = await createTestRoute(['ACCOUNTS']);
      const res = await request(testApp).get('/test').set('Authorization', `Bearer ${accountsToken}`);
      expect(res.status).toBe(200);
    });

    it('should allow multiple roles when specified', async () => {
      const testApp = await createTestRoute(['ADMIN', 'SALES']);
      const adminRes = await request(testApp).get('/test').set('Authorization', `Bearer ${adminToken}`);
      const salesRes = await request(testApp).get('/test').set('Authorization', `Bearer ${salesToken}`);
      expect(adminRes.status).toBe(200);
      expect(salesRes.status).toBe(200);
    });

    it('should reject unauthenticated request', async () => {
      const testApp = await createTestRoute(['ADMIN']);
      const res = await request(testApp).get('/test');
      expect(res.status).toBe(401);
    });
  });

  describe('Password Security', () => {
    it('should never return password hash in login response', async () => {
      const res = await request(app).post('/api/v1/auth/login').send(validCredentials);

      expect(res.body.data.user).not.toHaveProperty('passwordHash');
      expect(res.body.data.user).not.toHaveProperty('password');
    });

    it('should never return password hash in me response', async () => {
      const res = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.body.data).not.toHaveProperty('passwordHash');
      expect(res.body.data).not.toHaveProperty('password');
    });
  });
});