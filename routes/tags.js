const authenticateToken = require('../middleware/auth');
const express = require('express');
const router = express.Router();
const prisma = require('../prisma');

router.get('/', async (req, res) => {
    try {
        const tags = await prisma.tags.findMany({
            orderBy: { id: 'desc' }
        });
        res.json(tags);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: '서버에 문제가 생겼어요' });
    }
});

router.post('/', authenticateToken, async (req, res) => {
    try {
        const { name } = req.body;
        const tag = await prisma.tags.create({
            data: { name }
        });
        res.status(201).json(tag);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: '서버에 문제가 생겼어요' });
    }
});

module.exports = router;