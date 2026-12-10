import cors from 'cors';
import express from 'express';
import assetGroupRoutes from './routes/assetGroupRoutes.js';
import assetRoutes from './routes/assetRoutes.js';
import authRoutes from './routes/authRoutes.js';
import brandRoutes from './routes/brandRoutes.js';
import buildingRoutes from './routes/buildingRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import classroomRoutes from './routes/classroomRoutes.js';
import profMessageRoutes from './routes/profMessageRoutes.js';
import reportRoutes from './routes/reportRoutes.js';
import userRoutes from './routes/userRoutes.js';
import { createHttpError, errorHandler } from './middleware/errorMiddleware.js';

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(',') : '*',
  }),
);
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.use('/api/auth', authRoutes);
app.use('/api/assets', assetRoutes);
app.use('/api/asset-groups', assetGroupRoutes);
app.use('/api/brands', brandRoutes);
app.use('/api/buildings', buildingRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/classrooms', classroomRoutes);
app.use('/api/prof-messages', profMessageRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/users', userRoutes);

app.use((_req, _res, next) => {
  next(createHttpError(404, 'API endpoint not found'));
});

app.use(errorHandler);

export default app;
