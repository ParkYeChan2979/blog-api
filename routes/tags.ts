import express, { Request, Response } from 'express';
import authenticateToken from '../middleware/auth';
import prisma from '../prisma';

const router = express.Router();

router.get('/', async (req: Request, res: Response) => {
    try {
        const tags = await prisma.tags.findMany({
            orderBy: { id: 'desc' }
        });
        res.json(tags);
    } catch (err: any) {
        console.error(err.message);
        res.status(500).json({ message: '서버에 문제가 생겼어요' });
    }
});

interface CreateTagBody {
    name: string;
}

router.post('/', authenticateToken, async (req: Request, res: Response) => {
    try {
        const { name }: CreateTagBody = req.body;
        const tag = await prisma.tags.create({
            data: { name }
        });
        res.status(201).json(tag);
    } catch (err: any) {
        console.error(err.message);
        res.status(500).json({ message: '서버에 문제가 생겼어요' });
    }
});

export default router;