const authenticateToken = require('../middleware/auth');
const express = require('express');
const router = express.Router();
const prisma = require('../prisma');

router.get('/', async (req, res) => {
    try {
        const posts = await prisma.posts.findMany({
            orderBy: { id: 'desc' }
        });
        res.json(posts);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: '서버에 문제가 생겼어요' });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const post = await prisma.posts.findUnique({
            where: { id: Number(id) }
        })
        res.json(post);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: '서버에 문제가 생겼어요' });
    }
});

router.post('/', authenticateToken, async (req, res) => {
    try {
        const { title, content } = req.body;
        const userId = req.user.userId;
        const post = await prisma.posts.create({
            data: { title, content, user_id: userId }
        });
        res.status(201).json(post);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: '서버에 문제가 생겼어요' });
    }
});

router.put('/:id', authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;
        const { title, content } = req.body;

        const post = await prisma.posts.findUnique({
            where: { id: Number(id) }
        });

        if (!post) {
            return res.status(404).json({ message: '게시글을 찾을 수 없어요' });
        }

        if (post.user_id !== req.user.userId) {
            return res.status(403).json({ message: '본인 글만 수정할 수 있어요' });
        }

        const updated = await prisma.posts.update({
            where: { id: Number(id) },
            data: { title, content }
        });
        res.json(updated);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: '서버에 문제가 생겼어요' });
    }
});

router.delete('/:id', authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;

        const post = await prisma.posts.findUnique({
            where: { id: Number(id) }
        });

        if (!post) {
            return res.status(404).json({ message: '게시글을 찾을 수 없어요' });
        }

        if (post.user_id !== req.user.userId) {
            return res.status(403).json({ message: '본인 글만 삭제할 수 있어요' });
        }

        await prisma.posts.delete({
            where: { id: Number(id) }
        });
        res.json({ message: '삭제됐어요' });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: '서버에 문제가 생겼어요' });
    }
});

router.get('/:id/tags', async (req, res) => {
    try {
        const { id } = req.params;
        const postsTags = await prisma.posts_tags.findMany({
            where: { post_id: Number(id) },
            include: { tags: true }
        });
        const tags = postsTags.map(pt => pt.tags);
        res.json(tags);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: '서버에 문제가 생겼어요' });
    }
});

router.post('/:id/tags', authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;
        const { tag_id } = req.body;

        const post = await prisma.posts.findUnique({
            where: { id: Number(id) }
        });

        if (!post) {
            return res.status(404).json({ message: '게시물을 찾을 수 없어요' });
        }

        if (post.user_id !== req.user.userId) {
            return res.status(403).json({ message: '본인 글에만 태그를 추가할 수 있어요' });
        }

        const linked = await prisma.posts_tags.create({
            data: { post_id: Number(id), tag_id }
        });
        res.status(201).json(linked);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: '서버에 문제가 생겼어요' });
    }
});

router.delete('/:id/tags/:tagId', authenticateToken, async (req, res) => {
    try {
        const { id, tagId } = req.params;
        
        const post = await prisma.posts.findUnique({
            where: { id: Number(id) }
        });

        if (!post) {
            return res.status(404).json({ message: '게시물을 찾을 수 없어요' });
        }

        if (post.user_id !== req.user.userId) {
            return res.status(403).json({ message: '본인 글의 태그만 삭제할 수 있어요' });
        }

        await prisma.posts_tags.delete({
            where: {
                post_id_tag_id: {
                    post_id: Number(id),
                    tag_id: Number(tagId)
                }
            }
        });
        res.json({ message: '삭제했어요' });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: '서버에 문제가 생겼어요' });
    }
});

module.exports = router;