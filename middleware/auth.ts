import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';

export interface AuthRequest extends Request {
    user?: { userId: number };
}

function authenticateToken(req: AuthRequest, res: Response, next: NextFunction) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: '토큰이 없어요' });
    }

    jwt.verify(token, 'my_secret_key', (err, decoded) => {
        if (err) {
            return res.status(403).json({ message: '토큰이 유효하지 않아요' });
        }
        req.user = decoded as { userId: number };
        next();
    });
}

export default authenticateToken;