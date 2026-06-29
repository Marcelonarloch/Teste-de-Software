import { vi } from 'vitest';
import { sequelize } from '../src/config/database.js'; 

// Mocks globais úteis para todos os testes.
global.mockreq = (body = {}) => ({
    body,
    session: {},  // 
    flash: vi.fn(),
    get: vi.fn()
});

global.mockres = () => {
    const res = {};
    res.status = vi.fn().mockReturnValue(res);
    res.json = vi.fn().mockReturnValue(res);
    res.redirect = vi.fn().mockReturnValue(res);
    res.render = vi.fn().mockReturnValue(res);
    return res;
};

beforeAll(async () => {
    await sequelize.sync({ force: true });
});

afterAll(async () => {
    await sequelize.close();
});