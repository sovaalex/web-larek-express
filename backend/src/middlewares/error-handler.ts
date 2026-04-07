import {
  Request, Response, NextFunction, ErrorRequestHandler,
} from 'express';

const errorHandler: ErrorRequestHandler = (
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction,
) => {
  const statusCode = err.statusCode || 500;
  const message = statusCode === 500 ? 'Ошибка сервера' : err.message;

  return res.status(statusCode).send({ message });
};

export default errorHandler;
