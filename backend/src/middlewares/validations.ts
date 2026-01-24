import {
  Request, Response, NextFunction, RequestHandler,
} from 'express';
import NotFoundError from '../errors/not-found-error';

const notFound: RequestHandler = (
  _req: Request,
  _res: Response,
  next: NextFunction,
) => next(new NotFoundError('Запрашиваемый товар не найден'));

export default notFound;
