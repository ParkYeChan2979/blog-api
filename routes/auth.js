const express = require('express');
const router = express.Router();
const prisma = require('../prisma');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

router.post('/signup', async (req, res) => {
    try {
        const { username, password } = req.body;
        const passwordHash = await bcrypt.hash(password, 10);
        const user = await prisma.users.create({
            data: { username, password_hash: passwordHash },
            select: { id: true, username: true }
        });
        res.status(201).json(user);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: '서버에 문제가 생겼어요' });
    }
});

router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        const user = await prisma.users.findUnique({
            where: { username }
        });
        
        if (!user) {
            return res.status(401).json({ message: '아이디 또는 비밀번호가 틀렸어요' });
        }
        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return res.status(401).json({ message: '아이디 또는 비밀번호가 틀렸어요' });
        }
        const token = jwt.sign({ userId: user.id }, 'my_secret_key', { expiresIn: '1h'});
        res.json({ token });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: '서버에 문제가 생겼어요' });
    }
});

module.exports = router;