import { Request, Response, NextFunction } from "express";
import product, { IProduct } from "../models/product";
import Joi from "joi";
import ServerError from "../errors/server-error";
import BadRequestError from "../errors/bad-request-error";
import ConflictError from "../errors/confilct-error";

export const productSchema = Joi.object<IProduct>({
  title: Joi.string().min(2).max(30).required().label("title"),
  image: Joi.object({
    fileName: Joi.string().required().label("fileName"),
    originalName: Joi.string().required().label("originalName"),
  })
    .required()
    .label("image"),
  category: Joi.string().required().label("category"),
  description: Joi.string().allow("").label("description"),
  price: Joi.number().optional().label("price"),
});

export const getAllProducts = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  return product
    .find({})
    .then((products) => res.send({ items: products, total: products.length }))
    .catch(() => next(new ServerError("Ошибка сервера")));
};

export const addProduct = (req: Request, res: Response, next: NextFunction) => {
  return product
    .create(req.body)
    .then((product) => res.send({ data: product }))
    .catch((error) => {
      if (error instanceof Error && error.message.includes("E11000")) {
        return next(new ConflictError(`Подробности: ${error.message}`));
      }
      if (error.name === "ValidationError") {
        return next(new BadRequestError(`Validation error: ${error.message}`));
      }
      return next(new ServerError("Ошибка сервера"));
    });
};

export const updateProduct = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const allowedFields = ["title", "description", "category", "price", "image"];
  const updateData: any = {};

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      updateData[field] = req.body[field];
    }
  });

  if (Object.keys(updateData).length === 0) {
    return next(new BadRequestError("Нет данных для обновления"));
  }

  return product
    .findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    })
    .then((updatedProduct) => {
      if (!updatedProduct) {
        return next(new BadRequestError("Продукт не найден"));
      }
      res.status(200).send({ data: updatedProduct });
    })
    .catch((err) => {
      next(new ServerError("Ошибка сервера"));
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
        next(new BadRequestError("Товар с переданным _id не найден"));
        return;
      }
      res.status(200).send({ data: deletedProduct });
    })
    .catch((err) => {
      next(new ServerError("Ошибка сервера"));
    });
};
