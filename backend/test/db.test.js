const { Employee } = require('../models');
const { sequelize } = require('../config/db');
const request = require('supertest');
const app = require('../app');

// Test verileri
const testEmployee = {
    name: 'Test',
    surname: 'Employee',
    department: 'Test Department',
    position: 'Test Position',
    email: 'test@example.com',
    phone: '1234567890',
    hire_date: new Date()
};

describe('Employee Management Tests', () => {
    beforeAll(async () => {
        // Test veritabanını temizle
        await sequelize.sync({ force: true });
    });

    afterAll(async () => {
        await sequelize.close();
    });

    // Test veritabanı bağlantısı
    it('should connect to database', async () => {
        await sequelize.authenticate();
        expect(true).toBe(true);
    });

    // Employee oluşturma testi
    it('should create a new employee', async () => {
        const response = await request(app)
            .post('/api/employees')
            .send(testEmployee);

        expect(response.status).toBe(201);
        expect(response.body).toHaveProperty('id');
    });

    // Tüm employees listesi testi
    it('should get all employees', async () => {
        const response = await request(app)
            .get('/api/employees');

        expect(response.status).toBe(200);
        expect(Array.isArray(response.body)).toBe(true);
    });

    // Single employee testi
    it('should get a single employee', async () => {
        const employee = await Employee.create(testEmployee);
        
        const response = await request(app)
            .get(`/api/employees/${employee.id}`);

        expect(response.status).toBe(200);
        expect(response.body.id).toBe(employee.id);
    });
});
