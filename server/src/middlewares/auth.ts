import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface JwtPayloadCustom {
  userId: string;
  telegramId?: number;
  role?: string;
  iat?: number;
  exp?: number;
}

export function authMiddleware(req: Request & { user?: JwtPayloadCustom }, res: Response, next: NextFunction) {
  try {
    const auth = req.header('Authorization') || req.header('authorization');
    if (!auth || !auth.startsWith('Bearer ')) return res.status(401).json({ message: 'Missing Authorization' });
    const token = auth.slice(7).trim();
    const secret = process.env.JWT_SECRET;
    if (!secret) return res.status(500).json({ message: 'Server missing JWT_SECRET' });
    const decoded = jwt.verify(token, secret) as JwtPayloadCustom;
    req.user = decoded;
    return next();
  } catch (err: any) {
    console.error('authMiddleware error', err);
    return res.status(401).json({ message: 'Invalid token' });
  }
}

export function requireRole(...roles: string[]) {
  return (req: Request & { user?: JwtPayloadCustom }, res: Response, next: NextFunction) => {
    const u = req.user;
    if (!u || !u.role) return res.status(403).json({ message: 'No role' });
    if (!roles.includes(u.role)) return res.status(403).json({ message: 'Forbidden' });
    return next();
  };
}
