import request from 'supertest';
import app from '../app';
import prisma from '../prisma';

const owner = { username: 'jesttestowner', password: 'test1234' };
const stranger = { username: 'jestteststranger', password: 'test1234' };

let ownerToken: string;
let strangerToken: string;
let postId: number;

beforeAll(async () => {
    await prisma.posts.deleteMany({ where: { title: 'Jest 테스트 게시글' } });
    await prisma.users.deleteMany({
        where: { username: { in: [owner.username, stranger.username] } }
    });

    await request(app).post('/signup').send(owner);
    await request(app).post('/signup').send(stranger);

    const ownerLogin = await request(app).post('/login').send(owner);
    ownerToken = ownerLogin.body.token;

    const strangerLogin = await request(app).post('/login').send(stranger);
    strangerToken = strangerLogin.body.token;
});

afterAll(async () => {
    await prisma.posts.deleteMany({ where: { title: 'Jest 테스트 게시글' } });
    await prisma.users.deleteMany({
        where: { username: { in: [owner.username, stranger.username] } }
    });
    await prisma.$disconnect();
});

describe('POST /posts', () => {
    test('토큰 없이 요청하면 401이 된다', async () => {
        const res = await request(app)
            .post('/posts')
            .send({ title: 'Jest 테스트 게시글', content: '내용' });

        expect(res.status).toBe(401);
    });

    test('토큰이 있으면 201과 함께 작성한 글이 온다', async () => {
        const res = await request(app)
            .post('/posts')
            .set('Authorization', `Bearer ${ownerToken}`)
            .send({ title: 'Jest 테스트 게시글', content: '내용' });

        expect(res.status).toBe(201);
        expect(res.body.title).toBe('Jest 테스트 게시글');

        postId = res.body.id;
    });
});

describe('PUT /posts/:id', () => {
    test('글쓴이가 아닌 사람이 수정하면 403이 온다', async () => {
        const res = await request(app)
            .put(`/posts/${postId}`)
            .set('Authorization', `Bearer ${strangerToken}`)
            .send({ title: '수정시도', content: '수정시도내용' });

        expect(res.status).toBe(403);
    });
});