// src/app.ts
import express from 'express';
import cors from 'cors';
import './config/env';
import './config/db';
import apiRouter from './routes';

const app = express();

app.use(cors());
app.use(express.json());

// все наши rest-роуты живут под префиксом /api
app.use('/api', apiRouter);

export default app;
