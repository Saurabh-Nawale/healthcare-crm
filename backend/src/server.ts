import 'reflect-metadata';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import authRoutes from './modules/auth/routes';
import patientRoutes from './modules/patients/routes';
import communicationRoutes from './modules/communications/routes';
import appointmentRoutes from './modules/appointments/routes';
import billingRoutes from './modules/billing/routes';
import { apiRateLimit } from './middleware/rateLimit';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { logger } from './config/logger';

dotenv.config();

const app = express();
const port = Number(process.env.PORT || 4000);

app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN ? [process.env.CORS_ORIGIN] : true, credentials: true }));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));
app.use(apiRateLimit);

app.get('/health', (_req, res) => {
  res.json({ success: true, data: { status: 'ok' } });
});

app.use('/api/auth', authRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/communications', communicationRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/billing', billingRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(port, () => {
  logger.info(`Healthcare CRM API listening on port ${port}`);
});
