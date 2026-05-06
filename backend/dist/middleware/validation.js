"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateRequest = void 0;
const zod_1 = require("zod");
const errorHandler_1 = require("./errorHandler");
const validateRequest = (schema) => {
    return (req, _res, next) => {
        const objectSchema = zod_1.z.object({
            body: 'body' in schema ? schema.body ?? zod_1.z.any() : schema,
            query: 'query' in schema ? schema.query ?? zod_1.z.any() : zod_1.z.any(),
            params: 'params' in schema ? schema.params ?? zod_1.z.any() : zod_1.z.any(),
        });
        const result = objectSchema.safeParse({
            body: req.body,
            query: req.query,
            params: req.params,
        });
        if (!result.success) {
            next(new errorHandler_1.AppError(400, result.error.issues.map((issue) => issue.message).join(', ')));
            return;
        }
        next();
    };
};
exports.validateRequest = validateRequest;
//# sourceMappingURL=validation.js.map