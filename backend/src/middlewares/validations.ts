import {
  Request, Response, NextFunction, RequestHandler,
} from 'express';
import { Joi } from 'celebrate';
import NotFoundError from '../errors/not-found-error';

export const userSchema = Joi.object({
  name: Joi.string().min(2).max(30).optional()
    .default('Ё-мое'),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
});

const notFound: RequestHandler = (
  _req: Request,
  _res: Response,
  next: NextFunction,
) => next(new NotFoundError('Запрос не найден'));

export default notFound;
