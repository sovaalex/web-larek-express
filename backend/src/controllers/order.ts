import { Request, Response, NextFunction } from "express";
import Joi from "joi";
import { faker } from "@faker-js/faker";
import product from "../models/product";
import BadRequestError from "../errors/bad-request-error";
import ServerError from "../errors/server-error";

export const orderSchema = Joi.object({
  items: Joi.array().items(Joi.string().required()).label("items"),
  total: Joi.number().required().positive().label("total"),
  payment: Joi.string().valid("card", "online").required().label("payment"),
  email: Joi.string().email().required().label("email"),
  phone: Joi.string().required().label("phone"),
  address: Joi.string().required().label("address"),
});

export const createOrder = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { items, total } = req.body;
    let sum = 0;
    for (const id of items) {
      const prod = await product.findById(id);
      if (!prod || prod.price == null) {
        return next(new BadRequestError("Товар не найден или не продается"));
      }
      sum += Number(prod.price);
    }
    if (sum !== total) {
      return next(
        new BadRequestError(
          "Order data error: Общая стоимость не совпадает сумме стоимости товаров",
        ),
      );
    }
    const orderId = faker.string.uuid();
    res.status(201).send({ id: orderId, total: total });
  } catch (error) {
    return next(new ServerError(`Server error: ${JSON.stringify(error)}`));
  }
};
