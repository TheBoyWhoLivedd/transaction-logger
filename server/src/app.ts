import createError from 'http-errors';
import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import http from 'http';
import { PrismaClient } from '@prisma/client';

dotenv.config({ path: path.join(__dirname, '../.env') });
import { handleError } from './helpers/error';
import Logger from './utils/logger';

// Prevent crashes from unhandled promise rejections (e.g. flutterwave-node-v3 telemetry)
process.on('unhandledRejection', (reason) => {
  Logger.error('Unhandled promise rejection', { reason: reason instanceof Error ? reason.message : String(reason) });
});

process.on('uncaughtException', (error) => {
  Logger.error('Uncaught exception', { error: error.message, stack: error.stack });
});
import httpLogger from './middlewares/httpLogger';
import rootRouter from './routes/root';
import testRouter from './routes/testRoutes';
import cors from 'cors';
import { corsOptions } from './config/corsOptions';
import transactionRouter from './routes/transactionRoutes';
import categoryRouter from './routes/categoryRoutes';
import aiRouter from './routes/aiRoutes';
import userRouter from './routes/userRoutes';
import webhookRouter from './routes/webhookRoutes';
import budgetRouter from './routes/budgetRoutes';
import subscriptionRouter from './routes/subscriptionRoutes';
import contactRouter from './routes/contactRoutes';
// import { errorHandler } from './middlewares/errorHandler';

export const prisma = new PrismaClient();
const app: express.Application = express();

app.use(httpLogger);

app.use(cors(corsOptions));
// Register the webhook route before applying JSON body parser, so it gets the raw body
app.use('/api', webhookRouter);
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

app.use('/', rootRouter);
app.use('/transactions', transactionRouter);
app.use('/categories', categoryRouter);
app.use('/ai', aiRouter);
app.use('/test', testRouter);
app.use('/users', userRouter);
app.use('/budgets', budgetRouter);
app.use('/subscriptions', subscriptionRouter);
app.use('/contact', contactRouter);
// catch 404 and forward to error handler
app.use((_req, _res, next) => {
  next(createError(404));
});

// error handler
const errorHandler: express.ErrorRequestHandler = (err, _req, res) => {
  handleError(err, res);
};
app.use(errorHandler);

// Add error handler as the last middleware
app.use(errorHandler);

const port = process.env.PORT || '8000';
app.set('port', port);

const server = http.createServer(app);

function onError(error: { syscall: string; code: string }) {
  if (error.syscall !== 'listen') {
    throw error;
  }

  // handle specific listen errors with friendly messages
  switch (error.code) {
    case 'EACCES':
      process.exit(1);
      break;
    case 'EADDRINUSE':
      process.exit(1);
      break;
    default:
      throw error;
  }
}

function onListening() {
  const addr = server.address();
  const bind = typeof addr === 'string' ? `pipe ${addr}` : `port ${addr?.port}`;
  console.info(`Server is listening on ${bind}`);
}

server.listen(port);
server.on('error', onError);
server.on('listening', onListening);
