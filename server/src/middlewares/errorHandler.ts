import { Request, Response, NextFunction } from 'express';
import { AppError, handleError, isTrustedError } from '../helpers/error';
import Logger from '../utils/logger';

export const errorHandler = (err: Error, req: Request, res: Response, _next: NextFunction) => {
  Logger.error('Error caught by global handler:', {
    error: err,
    path: req.path,
    method: req.method,
    body: req.body,
    query: req.query,
    params: req.params,
  });

  if (isTrustedError(err)) {
    handleError(err, res);
  } else {
    handleError(new AppError(500, 'Internal server error', false), res);
  }
};
