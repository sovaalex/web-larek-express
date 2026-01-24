import { Request, Response, NextFunction } from 'express';
import { Joi } from 'celebrate';
import product, { IProduct } from '../models/product';
import ServerError from '../errors/server-error';
import BadRequestError from '../errors/bad-request-error';
import ConflictError from '../errors/confilct-error';

export const productSchema = Joi.object<IProduct>({
  title: Joi.string().min(2).max(30).required()
    .label('title'),
  image: Joi.object({
    fileName: Joi.string().required().label('fileName'),
    originalName: Joi.string().required().label('originalName'),
  })
    .required()
    .label('image'),
  category: Joi.string().required().label('category'),
  description: Joi.string().allow('').label('description'),
  price: Joi.number().optional().label('price'),
});

export const getAllProducts = (
  _req: Request,
  res: Response,
  next: NextFunction,
) => product
  .find({})
  .then((products) => res.status(200).send({ items: products, total: products.length }))
  .catch(() => next(new ServerError('Ошибка сервера')));

export const addProduct = (req: Request, res: Response, next: NextFunction) => product
  .create(req.body)
  .then((prod) => res.status(201).send({ data: prod }))
  .catch((error) => {
    if (error instanceof Error && error.message.includes('E11000')) {
      return next(new ConflictError(`Подробности: ${error.message}`));
    }
    if (error.name === 'ValidationError') {
      return next(new BadRequestError(`Validation error: ${error.message}`));
    }
    return next(new ServerError('Ошибка сервера'));
  });

export const updateProduct = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const allowedFields = ['title', 'description', 'category', 'price', 'image'];
  const updateData: any = {};

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      updateData[field] = req.body[field];
    }
  });

  if (Object.keys(updateData).length === 0) {
    return next(new BadRequestError('Нет данных для обновления'));
  }

  return product
    .findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    })
    .then((updatedProduct) => {
      if (!updatedProduct) {
        return next(new BadRequestError('Продукт не найден'));
      }
      return res.status(200).send({ data: updatedProduct });
    })
    .catch((_err) => {
      next(new ServerError('Ошибка сервера'));
    });
};

export const deleteProduct = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  product
    .findByIdAndDelete(req.params.id)
    .then((deletedProduct) => {
      if (!deletedProduct) {
        next(new BadRequestError('Товар с переданным _id не найден'));
        return;
      }
      res.status(200).send({ data: deletedProduct });
    })
    .catch((_err) => {
      next(new ServerError('Ошибка сервера'));
    });
};
