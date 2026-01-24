import {
  Request, Response, NextFunction, ErrorRequestHandler,
} from 'express';
import BadRequestError from '../errors/bad-request-error';
import ConflictError from '../errors/confilct-error';
import authError from '../errors/auth-error';

const errorHandler: ErrorRequestHandler = (
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction,
) => {
  if (err instanceof BadRequestError) {
    return res.status(400).send({ message: err.message });
  }
  if (err instanceof ConflictError) {
    return res.status(409).send({ message: err.message });
  }
  if (err instanceof authError) {
    return res.status(401).send({ message: err.message });
  }

  if (err.message && err.message.includes('E11000')) {
    return res.status(409).send({ message: 'Данные уже существуют' });
  }

  const statusCode = err.statusCode || 500;
  const message = statusCode === 500 ? 'Ошибка сервера' : err.message;

  return res.status(statusCode).send({ message });
};

export default errorHandler;
