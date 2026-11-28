const request = require('supertest');
const app = require('../app');
const prisma = require('../prisma');

const testUser = { username: 'jesttestuser', password: 'test1234' };

beforeAll(async () => {
    await prisma.users.deleteMany({ where: { username: testUser.username } });
});

afterAll(async () => {
    await prisma.users.deleteMany({ where: { username: testUser.username } });
    await prisma.$disconnect();
});

describe('POST /signup', () => {
    test('새 계정을 만들면 201과 username을 응답한다', async () => {
        const res = await request(app)
            .post('/signup')
            .send(testUser);

        expect(res.status).toBe(201);
        expect(res.body.username).toBe(testUser.username);
        expect(res.body.password_hash).toBeUndefined();
    });
});

describe('POST /login', () => {
    test('올바른 아이디/비밀번호면 토큰을 받는다', async () => {
        const res = await request(app)
            .post('/login')
            .send(testUser);

        expect(res.status).toBe(200);
        expect(res.body.token).toBeDefined();
    });

    test('틀린 비밀번호면 401을 응답한다', async () => {
        const res = await request(app)
            .post('/login')
            .send({ username: testUser.username, password: '틀린비번' });

        expect(res.status).toBe(401);
    });
});