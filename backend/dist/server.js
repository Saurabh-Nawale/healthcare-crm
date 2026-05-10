"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("reflect-metadata");
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const morgan_1 = __importDefault(require("morgan"));
const dotenv_1 = __importDefault(require("dotenv"));
const routes_1 = __importDefault(require("./modules/auth/routes"));
const routes_2 = __importDefault(require("./modules/patients/routes"));
const routes_3 = __importDefault(require("./modules/communications/routes"));
const routes_4 = __importDefault(require("./modules/appointments/routes"));
const routes_5 = __importDefault(require("./modules/billing/routes"));
const rateLimit_1 = require("./middleware/rateLimit");
const errorHandler_1 = require("./middleware/errorHandler");
const logger_1 = require("./config/logger");
dotenv_1.default.config();
const app = (0, express_1.default)();
const port = Number(process.env.PORT || 4000);
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)({ origin: process.env.CORS_ORIGIN ? [process.env.CORS_ORIGIN] : true, credentials: true }));
app.use(express_1.default.json({ limit: '2mb' }));
app.use(express_1.default.urlencoded({ extended: true }));
app.use((0, morgan_1.default)('dev'));
app.use(rateLimit_1.apiRateLimit);
app.get('/health', (_req, res) => {
    res.json({ success: true, data: { status: 'ok' } });
});
app.use('/api/auth', routes_1.default);
app.use('/api/patients', routes_2.default);
app.use('/api/communications', routes_3.default);
app.use('/api/appointments', routes_4.default);
app.use('/api/billing', routes_5.default);
app.use(errorHandler_1.notFoundHandler);
app.use(errorHandler_1.errorHandler);
app.listen(port, () => {
    logger_1.logger.info(`Healthcare CRM API listening on port ${port}`);
});
//# sourceMappingURL=server.js.map