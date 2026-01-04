"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authMiddleware = authMiddleware;
exports.requireRole = requireRole;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
function authMiddleware(req, res, next) {
    try {
        const auth = req.header('Authorization') || req.header('authorization');
        if (!auth || !auth.startsWith('Bearer '))
            return res.status(401).json({ message: 'Missing Authorization' });
        const token = auth.slice(7).trim();
        const secret = process.env.JWT_SECRET;
        if (!secret)
            return res.status(500).json({ message: 'Server missing JWT_SECRET' });
        const decoded = jsonwebtoken_1.default.verify(token, secret);
        req.user = decoded;
        return next();
    }
    catch (err) {
        console.error('authMiddleware error', err);
        return res.status(401).json({ message: 'Invalid token' });
    }
}
function requireRole(...roles) {
    return (req, res, next) => {
        const u = req.user;
        if (!u || !u.role)
            return res.status(403).json({ message: 'No role' });
        if (!roles.includes(u.role))
            return res.status(403).json({ message: 'Forbidden' });
        return next();
    };
}
