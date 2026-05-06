"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authorize = exports.authenticate = exports.generateToken = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const errorHandler_1 = require("./errorHandler");
const getJwtSecret = () => process.env.JWT_SECRET || 'dev-only-secret-change-me';
const generateToken = (payload) => {
    return jsonwebtoken_1.default.sign(payload, getJwtSecret(), { expiresIn: '8h' });
};
exports.generateToken = generateToken;
const authenticate = (req, _res, next) => {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
        next(new errorHandler_1.AppError(401, 'Authentication required'));
        return;
    }
    try {
        const token = header.slice(7);
        req.user = jsonwebtoken_1.default.verify(token, getJwtSecret());
        next();
    }
    catch {
        next(new errorHandler_1.AppError(401, 'Invalid or expired token'));
    }
};
exports.authenticate = authenticate;
const authorize = (...allowedRoles) => {
    return (req, _res, next) => {
        if (!req.user) {
            next(new errorHandler_1.AppError(401, 'Authentication required'));
            return;
        }
        if (!allowedRoles.includes(req.user.role)) {
            next(new errorHandler_1.AppError(403, 'Insufficient permissions'));
            return;
        }
        next();
    };
};
exports.authorize = authorize;
//# sourceMappingURL=auth.js.map