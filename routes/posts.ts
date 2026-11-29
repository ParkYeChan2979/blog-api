import express, { Request, Response } from 'express';
import authenticateToken, { AuthRequest } from '../middleware/auth';
import prisma from '../prisma';

const router = express.Router();

router.get('/', async (req: Request, res: Response) => {
    try {
        const posts = await prisma.posts.findMany({
            orderBy: { id: 'desc' }
        });
        res.json(posts);
    } catch (err: any) {
        console.error(err.message);
        res.status(500).json({ message: '서버에 문제가 생겼어요' });
    }
});

router.get('/:id', async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const post = await prisma.posts.findUnique({
            where: { id: Number(id) }
        })
        res.json(post);
    } catch (err: any) {
        console.error(err.message);
        res.status(500).json({ message: '서버에 문제가 생겼어요' });
    }
});

interface CreatePostBody {
    title: string;
    content: string;
}

router.post('/', authenticateToken, async (req: AuthRequest, res: Response) => {
    try {
        const { title, content }: CreatePostBody = req.body;
        const userId = req.user!.userId;
        const post = await prisma.posts.create({
            data: { title, content, user_id: userId }
        });
        res.status(201).json(post);
    } catch (err: any) {
        console.error(err.message);
        res.status(500).json({ message: '서버에 문제가 생겼어요' });
    }
});

router.put('/:id', authenticateToken, async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const { title, content }: CreatePostBody = req.body;

        const post = await prisma.posts.findUnique({
            where: { id: Number(id) }
        });

        if (!post) {
            return res.status(404).json({ message: '게시글을 찾을 수 없어요' });
        }

        if (post.user_id !== req.user!.userId) {
            return res.status(403).json({ message: '본인 글만 수정할 수 있어요' });
        }

        const updated = await prisma.posts.update({
            where: { id: Number(id) },
            data: { title, content }
        });
        res.json(updated);
    } catch (err: any) {
        console.error(err.message);
        res.status(500).json({ message: '서버에 문제가 생겼어요' });
    }
});

router.delete('/:id', authenticateToken, async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;

        const post = await prisma.posts.findUnique({
            where: { id: Number(id) }
        });

        if (!post) {
            return res.status(404).json({ message: '게시글을 찾을 수 없어요' });
        }

        if (post.user_id !== req.user!.userId) {
            return res.status(403).json({ message: '본인 글만 삭제할 수 있어요' });
        }

        await prisma.posts.delete({
            where: { id: Number(id) }
        });
        res.json({ message: '삭제됐어요' });
    } catch (err: any) {
        console.error(err.message);
        res.status(500).json({ message: '서버에 문제가 생겼어요' });
    }
});

router.get('/:id/tags', async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const postsTags = await prisma.posts_tags.findMany({
            where: { post_id: Number(id) },
            include: { tags: true }
        });
        const tags = postsTags.map(pt => pt.tags);
        res.json(tags);
    } catch (err: any) {
        console.error(err.message);
        res.status(500).json({ message: '서버에 문제가 생겼어요' });
    }
});

interface AddTagBody {
    tag_id: number;
}

router.post('/:id/tags', authenticateToken, async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const { tag_id }: AddTagBody = req.body;

        const post = await prisma.posts.findUnique({
            where: { id: Number(id) }
        });

        if (!post) {
            return res.status(404).json({ message: '게시물을 찾을 수 없어요' });
        }

        if (post.user_id !== req.user!.userId) {
            return res.status(403).json({ message: '본인 글에만 태그를 추가할 수 있어요' });
        }

        const linked = await prisma.posts_tags.create({
            data: { post_id: Number(id), tag_id }
        });
        res.status(201).json(linked);
    } catch (err: any) {
        console.error(err.message);
        res.status(500).json({ message: '서버에 문제가 생겼어요' });
    }
});

router.delete('/:id/tags/:tagId', authenticateToken, async (req: AuthRequest, res: Response) => {
    try {
        const { id, tagId } = req.params;
        
        const post = await prisma.posts.findUnique({
            where: { id: Number(id) }
        });

        if (!post) {
            return res.status(404).json({ message: '게시물을 찾을 수 없어요' });
        }

        if (post.user_id !== req.user!.userId) {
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
    } catch (err: any) {
        console.error(err.message);
        res.status(500).json({ message: '서버에 문제가 생겼어요' });
    }
});

export default router;