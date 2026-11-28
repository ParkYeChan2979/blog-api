const authenticateToken = require('../middleware/auth');
const express = require('express');
const router = express.Router();
const prisma = require('../prisma');

router.get('/', async (req, res) => {
    try {
        const comments = await prisma.comments.findMany({
            orderBy: { id: 'desc' }
        });
        res.json(comments);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message:'서버에 문제가 생겼어요' });
    }
});

router.get('/:postId', async (req, res) => {
    try {
        const { postId } = req.params;
        const comments = await prisma.comments.findMany({
            where: { post_id: Number(postId) }
        });
        res.json(comments);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: '서버에 문제가 생겼어요'});
    }
});

router.post('/', authenticateToken, async (req, res) => {
    try {
        const { post_id, content } = req. body;
        const userId = req.user.userId;
        const comment = await prisma.comments.create({
            data: { post_id, content, user_id: userId }
        });
        res.status(201).json(comment);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: '서버에 문제가 생겼어요' });
    }
});

router.put('/:id', authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;
        const { content } = req.body;
        
        const comment = await prisma.comments.findUnique({
            where: { id: Number(id) }
        });

        if (!comment) {
            return res.status(404).json({ message: '댓글을 찾을 수 없어요' });
        }

        if (comment.user_id !== req.user.userId) {
            return res.status(403).json({ message: '본인 글만 수정할 수 있어요' });
        }

        const updated = await prisma.comments.update({
            where: { id: Number(id) },
            data: { content }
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

        const comment = await prisma.comments.findUnique({
            where: { id: Number(id) }
        });

        if (!comment) {
            return res.status(404).json({ message: '댓글을 찾을 수 없어요' });
        }

        if (comment.user_id !== req.user.userId) {
            return res.status(403).json({ message: '본인 글만 삭제할 수 있어요' });
        }

        await prisma.comments.delete({
            where: { id: Number(id) }
        });
        res.json({ message: '삭제됐어요' });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: '서버에 문제가 생겼어요' });
    }
});

module.exports = router;