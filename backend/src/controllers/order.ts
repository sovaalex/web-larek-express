import { Request, Response, NextFunction } from 'express';
import { Joi } from 'celebrate';
import { faker } from '@faker-js/faker';
import product from '../models/product';
import BadRequestError from '../errors/bad-request-error';
import ServerError from '../errors/server-error';

export const orderSchema = Joi.object({
  items: Joi.array().items(Joi.string().required()).label('items'),
  total: Joi.number().required().positive().label('total'),
  payment: Joi.string().valid('card', 'online').required().label('payment'),
  email: Joi.string().email().required().label('email'),
  phone: Joi.string().required().label('phone'),
  address: Joi.string().required().label('address'),
});

export const createOrder = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { items, total } = req.body;
    const products = await Promise.all(items.map((id: string) => product.findById(id)));
    const invalidProduct = products.find((prod) => !prod || prod.price == null);
    if (invalidProduct) {
      return next(new BadRequestError('Товар не найден или не продается'));
    }
    const sum = products.reduce((acc, prod) => acc + Number(prod.price), 0);
    if (sum !== total) {
      return next(
        new BadRequestError(
          'Order data error: Общая стоимость не совпадает сумме стоимости товаров',
        ),
      );
    }
    const orderId = faker.string.uuid();
    return res.status(201).send({ id: orderId, total });
  } catch (error) {
    return next(new ServerError(`Server error: ${JSON.stringify(error)}`));
  }
};
